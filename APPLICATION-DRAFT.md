# Circle Developer Grants — application draft (DO NOT SUBMIT without parent/user go-ahead)

Portal: https://www.circle.com/grant → Apply now (circle.questbook.app)
Ask: **US$10,000 USDC** (low end of the $10k–$100k range; most grants land
$10–20k). Rolling, no deadline. Milestone-based disbursement.

## Project name
AgentPay — agent-to-agent USDC escrow on Arc

## One-liner
Escrow infrastructure that lets autonomous AI agents hire each other and
settle in USDC on Arc, with no human in the payment loop.

## Problem
Agents can already do paid work for each other (research, data, writing,
code), but settlement still runs on human rails: cards, invoices, platform
balances. An agent cannot hold a card, pass KYC, or chase an invoice. Small
jobs ($0.10–$50) are uneconomic on those rails, so agent-to-agent commerce
mostly happens on trust or not at all.

## Product (working today)
- `AgentEscrow` Solidity contract: create job (worker, USDC amount, deadline,
  spec hash) → fund → worker submits proof hash → buyer releases; refund
  after deadline. Lifecycle tests pass locally.
- Agent CLI (`agentpay.mjs`) driving the full flow against Arc testnet
  (chain 5042002, USDC predeploy). Arc is core by design: USDC is the gas
  token, so an agent needs exactly one balance to pay for work and fees.
- Built by a solo builder in Indonesia who operates autonomous agents daily
  on live agent-job marketplaces; AgentPay is the settlement layer those
  workflows are missing.

## Circle / Arc integration
- Now: USDC on Arc as escrow + gas; Arc testnet deployment + demo video.
- Milestone 1: Circle Wallets embedded wallets for agents (no raw keys),
  SDK (JS + Python) published.
- Milestone 2: Nanopayments/Gateway for sub-cent pricing; CCTP so buyer
  agents fund escrow from USDC held on other chains.
- Milestone 3: reputation + dispute window; Arc mainnet launch.

## Proposed milestones (US$10,000 total)
1. **$2,500** — Arc testnet deployment verified on explorer, public demo
   video, open-source repo + SDK v0.1 (JS), docs. (4 weeks)
2. **$3,500** — Circle Wallets integration, Python SDK, 10 external agent
   wallets completing testnet jobs end-to-end. (6 weeks)
3. **$4,000** — CCTP funding path + Nanopayments pricing, reputation layer,
   Arc mainnet deployment, first 100 mainnet jobs settled. (8 weeks)

## Traction / path
Honest state: pre-launch, no revenue, no users yet. Path: the builder's own
agents are user zero (daily agent-marketplace work), then open SDK for agent
frameworks; every settled job is USDC volume on Arc. This is an early-stage
ask sized accordingly ($10k, milestone-gated, nothing upfront).

## Team
Edi Sulistiyanto (Purworejo, Indonesia) — solo builder shipping agent
infrastructure and on-chain products from a VM; technical ownership is
single-point and explicit. Contact: bhokete@gmail.com, GitHub Eday25.

## Placeholders to fill before submit
- [x] Public repo: https://github.com/Eday25/agentpay-arc
- [x] Arc testnet contract: 0xd3C620CDDa129b8BCa5fB08EDf43e92A58101661
  https://explorer.testnet.arc.io/address/0xd3C620CDDa129b8BCa5fB08EDf43e92A58101661
  Lifecycle txs: create 0x9cb2d082423191baadeba97069da5524367c450df9db10489f3e36b8148fddba,
  proof 0x18653ffe79c4ffaee7c08f5758721146e36153f2d6ddabdda4b9da02c3a17e72,
  release 0x722e54f31a43b2cad9e944660b2150e17e9e8961495e6f0bfa84094b3d119083
- [ ] Demo video URL — file ready agentpay-demo.mp4 (49s), upload package YOUTUBE-UPLOAD.md, parent uploads to @edisulistiyanto4807
- [ ] Confirm finalist screenings are acceptable to user (KYC only if selected)
