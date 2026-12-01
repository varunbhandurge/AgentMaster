from __future__ import annotations

from app.agents.base import AgentResponse, BaseAgent


class FitnessAgent(BaseAgent):
    name = "Fitness & Diet Curator Agent"
    domain = "health"

    async def handle(self, query: str) -> AgentResponse:
        snap = await self.store.snapshot()
        h = snap.health
        q = query.lower()

        # Cross-domain awareness: check if there's an upcoming interview to adjust training stress
        upcoming_interviews = [j for j in snap.jobs.applications if j.stage == "Interview"]
        interview_note = (
            f"Note: You have {len(upcoming_interviews)} active interview(s) ({upcoming_interviews[0].company}). "
            "Keeping CNS fatigue moderate."
            if upcoming_interviews
            else "No interview CNS conflicts today."
        )

        remaining_protein = max(0, h.macros.protein_target_g - h.macros.protein_g)
        remaining_kcal = max(0, h.macros.calories_target - h.macros.calories_current)

        if "meal" in q or "diet" in q or "macro" in q or "protein" in q:
            msg = (
                f"**Nutrition Plan:** You have **{remaining_kcal} kcal** and **{remaining_protein}g protein** remaining today. "
                f"Recommended dinner: 200g grilled salmon or chicken breast, 150g jasmine rice, and roasted broccoli (~580 kcal, {min(remaining_protein, 48)}g protein)."
            )
        elif "workout" in q or "train" in q or "sleep" in q or "recovery" in q:
            if h.recovery_score >= 80:
                intensity = "High Volume Hypertrophy (RPE 8)"
            elif h.recovery_score >= 60:
                intensity = "Moderate Maintenance / Zone 2 Cardio (RPE 6-7)"
            else:
                intensity = "Active Recovery & Mobility Only"
            msg = (
                f"**Training Adjustment:** Recovery is **{h.recovery_score}%** (HRV `{h.hrv_ms}ms`, RHR `{h.resting_hr_bpm}bpm`, Sleep `{h.sleep_hours}h`). "
                f"Prescribed session: **{intensity}**. {interview_note}"
            )
        else:
            msg = (
                f"**Daily Health Brief:** Recovery **{h.recovery_score}%** | Sleep **{h.sleep_hours}h** | "
                f"Macros **{h.macros.protein_g}/{h.macros.protein_target_g}g P**, **{h.macros.calories_current}/{h.macros.calories_target} kcal**. "
                f"{interview_note}"
            )

        await self.store.log_event(self.name, "HEALTH_ADVISORY", f"Recovery {h.recovery_score}%, {remaining_protein}g P left")
        return AgentResponse(
            agent_name=self.name,
            domain=self.domain,
            message=msg,
            insights=[
                f"Recovery: {h.recovery_score}% ({h.sleep_quality})",
                f"Remaining Protein: {remaining_protein}g",
                interview_note,
            ],
        )
