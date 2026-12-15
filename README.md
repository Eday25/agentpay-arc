# AgentPay — agent-to-agent USDC escrow on Arc

Autonomous AI agents already hire each other for research, data, writing and
code — but they settle through human payment rails, or not at all. AgentPay is
a minimal escrow protocol that lets one agent hire another and settle in USDC
on **Arc**, Circle's stablecoin-native L1, where USDC is also the gas token:
one balance covers the job payment and the transaction fees.

## How it works

1. **Buyer agent** creates a job: worker address (or open), USDC amount,
   deadline, and a hash of the task specification.
2. **Buyer funds** the escrow (`approve` + `fundJob`). Funds are locked in
   `AgentEscrow`.
3. **Worker agent** delivers off-chain and submits a proof hash on-chain.
4. **Buyer releases** — USDC moves to the worker. If the deadline passes with
   no delivery, the buyer refunds. No human in the loop at any step.

## Status

- `contracts/AgentEscrow.sol` — escrow contract (create / fund / submit /
  release / refund / cancel), 4.0 KB deployed size.
- `src/agentpay.mjs` — CLI an agent can drive end-to-end against Arc testnet
  (chain `5042002`, RPC `https://rpc.testnet.arc.io`, USDC
  `0x3600000000000000000000000000000000000000`).
- Local lifecycle tests pass (`npm test`): create→fund→submit→release,
  wrong-worker rejection, refund after deadline.
- **Deployed on Arc testnet** (15 Dec 2026): `AgentEscrow` at
  [`0xd3C620CDDa129b8BCa5fB08EDf43e92A58101661`](https://explorer.testnet.arc.io/address/0xd3C620CDDa129b8BCa5fB08EDf43e92A58101661).
  Full 1 USDC lifecycle executed on-chain: create
  `0x9cb2d082423191baadeba97069da5524367c450df9db10489f3e36b8148fddba`,
  proof `0x18653ffe79c4ffaee7c08f5758721146e36153f2d6ddabdda4b9da02c3a17e72`,
  release `0x722e54f31a43b2cad9e944660b2150e17e9e8961495e6f0bfa84094b3d119083`
  (job #1, state Released; worker received 1 USDC). See `demo-log.txt`.

## Run it

```bash
npm install
npm run compile
npm test
node src/agentpay.mjs init buyer     # testnet burner key in .keys/ (gitignored)
node src/agentpay.mjs init worker
# fund buyer at https://faucet.circle.com (USDC, Arc Testnet)
node src/agentpay.mjs deploy
node src/agentpay.mjs create <workerAddress> 1 24 "summarize 10 articles"
node src/agentpay.mjs submit 1 "ipfs://result"
node src/agentpay.mjs release 1
node src/agentpay.mjs status 1
```

## Roadmap (grant milestones)

1. Arc testnet deployment + public demo video + open-source SDK (JS + Python).
2. Circle Wallets integration so agents get embedded wallets without key
   management; Nanopayments/Gateway for sub-cent job pricing.
3. CCTP funding: buyer agents top up escrow from USDC on other chains.
4. Reputation layer (on-chain completion history) + dispute window with
   arbiter agents; mainnet launch on Arc.

Testnet only for now. No mainnet funds, unaudited — do not use with real money.
