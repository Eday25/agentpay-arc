#!/usr/bin/env node
// AgentPay CLI — agent-to-agent USDC escrow on Arc testnet.
// Arc testnet: chain 5042002, RPC https://rpc.testnet.arc.io,
// USDC (ERC-20 view) 0x3600000000000000000000000000000000000000, gas paid in USDC.
// Testnet only. Keys live in .keys/ (gitignored, chmod 600), never printed.
import { ethers } from "ethers";
import { readFileSync, writeFileSync, mkdirSync, existsSync, chmodSync } from "node:fs";

export const ARC_TESTNET = {
  chainId: 5042002,
  rpc: process.env.ARC_TESTNET_RPC || "https://rpc.testnet.arc.io",
  usdc: "0x3600000000000000000000000000000000000000",
  explorer: "https://explorer.testnet.arc.io",
};
const ERC20 = ["function balanceOf(address) view returns (uint256)",
  "function approve(address,uint256) returns (bool)",
  "function transfer(address,uint256) returns (bool)"];

export function provider() { return new ethers.JsonRpcProvider(ARC_TESTNET.rpc, ARC_TESTNET.chainId); }

export function loadWallet(role) {
  const path = new URL(`../.keys/${role}.json`, import.meta.url);
  if (!existsSync(path)) throw new Error(`no key for ${role}; run: node src/agentpay.mjs init ${role}`);
  const { privateKey } = JSON.parse(readFileSync(path, "utf8"));
  return new ethers.Wallet(privateKey, provider());
}

function artifact(name) { return JSON.parse(readFileSync(new URL(`../artifacts/${name}.json`, import.meta.url), "utf8")); }
function deployment() {
  const p = new URL("../deployment.json", import.meta.url);
  if (!existsSync(p)) throw new Error("not deployed; run deploy first");
  return JSON.parse(readFileSync(p, "utf8"));
}
const usdc = (signer) => new ethers.Contract(ARC_TESTNET.usdc, ERC20, signer);
const escrow = (signer) => new ethers.Contract(deployment().escrow, artifact("AgentEscrow").abi, signer);
const fmt = (v) => ethers.formatUnits(v, 6) + " USDC";

const cmds = {
  async init(role = "buyer") {
    mkdirSync(new URL("../.keys", import.meta.url), { recursive: true });
    const path = new URL(`../.keys/${role}.json`, import.meta.url);
    if (existsSync(path)) { console.log(role, "exists:", loadWallet(role).address); return; }
    const w = ethers.Wallet.createRandom();
    writeFileSync(path, JSON.stringify({ address: w.address, privateKey: w.privateKey }));
    chmodSync(path, 0o600);
    console.log(role, "address:", w.address);
    console.log("Fund with testnet USDC: https://faucet.circle.com (Arc Testnet)");
  },
  async balance(role = "buyer") {
    const w = loadWallet(role);
    console.log(role, w.address, "USDC:", fmt(await usdc(w).balanceOf(w.address)));
  },
  async deploy() {
    const w = loadWallet("buyer");
    const { abi, bytecode } = artifact("AgentEscrow");
    const c = await new ethers.ContractFactory(abi, bytecode, w).deploy(ARC_TESTNET.usdc);
    await c.waitForDeployment();
    const addr = await c.getAddress();
    writeFileSync(new URL("../deployment.json", import.meta.url),
      JSON.stringify({ network: "arc-testnet", chainId: ARC_TESTNET.chainId, escrow: addr, usdc: ARC_TESTNET.usdc, deployer: w.address }, null, 2));
    console.log("AgentEscrow:", addr, `${ARC_TESTNET.explorer}/address/${addr}`);
  },
  // create <workerAddress|open> <amountUSDC> <hours> <specText>
  async create(worker, amount, hours, ...spec) {
    const w = loadWallet("buyer");
    const amt = ethers.parseUnits(amount, 6);
    const deadline = Math.floor(Date.now() / 1000) + Number(hours) * 3600;
    const specHash = ethers.keccak256(ethers.toUtf8Bytes(spec.join(" ") || "task"));
    const e = escrow(w);
    const tx = await e.createJob(worker === "open" ? ethers.ZeroAddress : worker, amt, deadline, specHash);
    const rc = await tx.wait();
    console.log("job created, tx:", rc.hash);
    await (await usdc(w).approve(await e.getAddress(), amt)).wait();
    await (await e.fundJob(await e.jobCount())).wait();
    console.log("job funded:", (await e.jobCount()).toString(), fmt(amt));
  },
  async submit(id, ...proof) {
    const w = loadWallet("worker");
    const proofHash = ethers.keccak256(ethers.toUtf8Bytes(proof.join(" ") || "done"));
    const tx = await escrow(w).submitProof(id, proofHash);
    console.log("proof submitted, tx:", (await tx.wait()).hash);
  },
  async release(id) {
    const tx = await escrow(loadWallet("buyer")).release(id);
    console.log("released, tx:", (await tx.wait()).hash);
  },
  async status(id) {
    const j = await escrow(provider()).getJob(id);
    const states = ["Open", "Funded", "Submitted", "Released", "Refunded", "Cancelled"];
    console.log({ buyer: j.buyer, worker: j.worker, amount: fmt(j.amount),
      deadline: new Date(Number(j.deadline) * 1000).toISOString(), state: states[Number(j.state)] });
  },
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmds[cmd]) { console.log("commands:", Object.keys(cmds).join(" ")); process.exit(1); }
  cmds[cmd](...args).catch(e => { console.error(e.shortMessage || e.message); process.exit(1); });
}
