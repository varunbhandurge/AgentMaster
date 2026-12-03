import { connection, NextResponse } from "next/server";
import { swarmStore } from "@/lib/swarmStore";

export async function GET() {
  await connection();
  await swarmStore.ensureHydrated();
  const h = swarmStore.state.health;
  const remaining = Math.max(0, h.water_target_ml - h.water_ml);

  if (remaining === 0) {
    return NextResponse.json({ status: "ok", sent: false, reason: "Hydration target already met" });
  }

  const msg =
    `💧 *Hydration Reminder*\n` +
    `Current: ${h.water_ml}ml / ${h.water_target_ml}ml (${remaining}ml left).\n` +
    `Drink 250–500ml now to stay on track for your ${h.body_weight_kg ? `${h.body_weight_kg}kg` : ""} recovery target.`;

  const sent = await swarmStore.sendTelegram(msg);
  h.reminders.unshift({
    id: `rem-${Date.now().toString(36)}`,
    title: `Hydration Check: ${remaining}ml remaining today`,
    time_ist: new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }) + " IST",
    category: "HYDRATION",
    done: false,
  });
  h.reminders = h.reminders.slice(0, 6);
  await swarmStore.persist();

  return NextResponse.json({ status: "ok", sent, remaining_ml: remaining });
}
