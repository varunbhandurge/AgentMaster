from __future__ import annotations

from app.agents.base import AgentResponse, BaseAgent
from app.state.store import ActionProposal


class QuantAgent(BaseAgent):
    name = "Quantitative Market Analysis Agent"
    domain = "wealth"

    async def handle(self, query: str) -> AgentResponse:
        snap = await self.store.snapshot()
        w = snap.wealth
        q = query.lower()

        bullish = [a for a in w.watchlist if a.sentiment == "BULLISH"]
        proposal: ActionProposal | None = None

        if "rebalance" in q or "buy" in q or "trade" in q or "suggest" in q:
            target = bullish[0] if bullish else w.watchlist[0]
            proposal = ActionProposal(
                agent=self.name,
                action_type="PLACE_ORDER",
                title=f"Paper Trade: Buy 5 Shares {target.symbol}",
                summary=(
                    f"FinGPT/OSINT signal: {target.sentiment} (RSI {target.rsi_14}). "
                    f"Estimated notional: ${target.price * 5:,.2f} from ${w.cash_available:,.2f} cash."
                ),
                payload={
                    "symbol": target.symbol,
                    "side": "buy",
                    "qty": 5,
                    "order_type": "limit",
                    "limit_price": target.price,
                },
            )
            await self.store.add_proposal(proposal)
            msg = (
                f"**Quant Proposal Generated ({w.mode}):** Staged a limit buy for **5x {target.symbol} @ ${target.price:.2f}**. "
                "Please review and approve in the Wealth widget or below."
            )
        else:
            top_lines = [f"- **{a.symbol}** `${a.price:.2f}` ({a.change_pct:+.2f}%) | RSI `{a.rsi_14}` — {a.signal}" for a in w.watchlist]
            msg = (
                f"**Portfolio & Market Pulse:** Net Worth **${w.portfolio_value:,.2f}** (`{w.day_pnl_pct:+.2f}%` today) | "
                f"Cash **${w.cash_available:,.2f}**\n" + "\n".join(top_lines)
            )

        await self.store.log_event(self.name, "MARKET_ANALYSIS", f"Analyzed {len(w.watchlist)} watchlist tickers")
        return AgentResponse(
            agent_name=self.name,
            domain=self.domain,
            message=msg,
            insights=[f"Portfolio: ${w.portfolio_value:,.2f}", f"Bullish Signals: {len(bullish)}"],
            proposal=proposal,
        )
