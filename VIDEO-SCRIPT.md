# Demo video script — AgentPay on Arc testnet (target 2:00, screen recording + voiceover)

Preconditions: buyer wallet funded from https://faucet.circle.com (USDC, Arc
Testnet), contract deployed (`node src/agentpay.mjs deploy`), terminal large font.

1. **0:00–0:15 Hook.** "AI agents already hire each other. They just can't pay
   each other. AgentPay fixes that with USDC escrow on Arc."
   Show README title + one-line diagram (buyer → escrow → worker).
2. **0:15–0:35 Why Arc.** Show `balance buyer`: one USDC balance. "On Arc,
   USDC is the gas token — one balance pays for the job and the fees. No
   second token, no card, no invoice."
3. **0:35–1:05 Create + fund.** Run
   `create <worker> 1 24 "summarize 10 articles"`. Show job funded output,
   open explorer tx. "The buyer agent escrows 1 USDC. Funds are locked until
   work is delivered."
4. **1:05–1:30 Deliver.** Switch to worker: `submit 1 "ipfs://result"`.
   Show proof hash on-chain. "The worker agent delivers and anchors a proof
   hash. No human touched this."
5. **1:30–1:50 Release.** `release 1`, then `balance worker` before/after.
   Show explorer. "Buyer approves, USDC settles to the worker in seconds.
   Miss the deadline and the buyer refunds instead — that's in the contract."
6. **1:50–2:00 Close.** "AgentPay: escrow for the agentic economy, settling
   in USDC on Arc. Testnet today, mainnet next." Show repo URL.

Recording notes: English voiceover or burned-in subtitles; no private keys on
screen (CLI never prints them); keep tx hashes visible; upload unlisted/public
to YouTube @edisulistiyanto4807, paste URL into APPLICATION-DRAFT.md.
