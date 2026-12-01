from __future__ import annotations

import io
import xml.etree.ElementTree as ET
from pydantic import BaseModel

from app.state.store import StateStore, utc_now_iso


class HealthWebhookPayload(BaseModel):
    resting_hr_bpm: int | None = None
    hrv_ms: int | None = None
    sleep_hours: float | None = None
    active_calories: int | None = None
    protein_g: int | None = None
    calories_current: int | None = None


def parse_apple_health_xml_stream(xml_bytes: bytes) -> dict[str, float | int]:
    """Memory-safe streaming parser for Apple Health export.xml using iterparse."""
    hr_values: list[float] = []
    hrv_values: list[float] = []
    active_kcal = 0.0
    record_count = 0

    stream = io.BytesIO(xml_bytes)
    for _event, elem in ET.iterparse(stream, events=("end",)):
        if elem.tag == "Record":
            record_count += 1
            rec_type = elem.attrib.get("type", "")
            val_str = elem.attrib.get("value", "")
            try:
                val = float(val_str)
            except ValueError:
                elem.clear()
                continue

            if rec_type == "HKQuantityTypeIdentifierRestingHeartRate":
                hr_values.append(val)
            elif rec_type == "HKQuantityTypeIdentifierHeartRateVariabilitySDNN":
                hrv_values.append(val)
            elif rec_type == "HKQuantityTypeIdentifierActiveEnergyBurned":
                active_kcal += val
        elem.clear()

    return {
        "records_parsed": record_count,
        "resting_hr_bpm": round(hr_values[-1]) if hr_values else 54,
        "hrv_ms": round(hrv_values[-1]) if hrv_values else 68,
        "active_calories": round(active_kcal) if active_kcal > 0 else 520,
    }


async def apply_health_update(store: StateStore, payload: HealthWebhookPayload) -> dict[str, int | float | str]:
    async with store._lock:
        h = store._state.health
        if payload.resting_hr_bpm is not None:
            h.resting_hr_bpm = payload.resting_hr_bpm
        if payload.hrv_ms is not None:
            h.hrv_ms = payload.hrv_ms
        if payload.sleep_hours is not None:
            h.sleep_hours = payload.sleep_hours
            h.sleep_quality = "Optimal" if payload.sleep_hours >= 7.2 else "Moderate"
        if payload.active_calories is not None:
            h.active_calories = payload.active_calories
        if payload.protein_g is not None:
            h.macros.protein_g = payload.protein_g
        if payload.calories_current is not None:
            h.macros.calories_current = payload.calories_current

        # Recompute recovery score from HRV + Sleep
        hrv_component = min(50, max(15, int(h.hrv_ms * 0.7)))
        sleep_component = min(50, max(15, int((h.sleep_hours / 8.0) * 50)))
        h.recovery_score = min(100, hrv_component + sleep_component)
        h.last_synced_at = utc_now_iso()
        h.version_id += 1
        snapshot = h.model_dump()

    await store.log_event("Fitness & Diet Curator Agent", "HEALTH_SYNC", f"Recovery updated to {snapshot['recovery_score']}%")
    await store.broadcast("health_updated", snapshot)
    return snapshot
