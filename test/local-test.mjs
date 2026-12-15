// Full lifecycle test on a local EVM (ganache) with MockUSDC.
// Run: npm run compile && npm test
import Ganache from "ganache";
import { ethers } from "ethers";
import { readFileSync } from "node:fs";
import assert from "node:assert";

const server = Ganache.server({ logging: { quiet: true } });
await server.listen(0);
const port = server.address().port;
const provider = new ethers.JsonRpcProvider(`http://127.0.0.1:${port}`);
const [buyer, worker] = await Promise.all([provider.getSigner(0), provider.getSigner(1)]);
const art = (n) => JSON.parse(readFileSync(new URL(`../artifacts/${n}.json`, import.meta.url), "utf8"));

const usdc = await new ethers.ContractFactory(art("MockUSDC").abi, art("MockUSDC").bytecode, buyer).deploy();
await usdc.waitForDeployment();
const escrow = await new ethers.ContractFactory(art("AgentEscrow").abi, art("AgentEscrow").bytecode, buyer)
  .deploy(await usdc.getAddress());
await escrow.waitForDeployment();

const amt = ethers.parseUnits("5", 6);
await (await usdc.mint(await buyer.getAddress(), ethers.parseUnits("100", 6))).wait();
const deadline = Math.floor(Date.now() / 1000) + 3600;
const spec = ethers.keccak256(ethers.toUtf8Bytes("summarize 10 articles"));
await (await escrow.createJob(await worker.getAddress(), amt, deadline, spec)).wait();
assert.equal(await escrow.jobCount(), 1n);
await (await usdc.approve(await escrow.getAddress(), amt)).wait();
await (await escrow.fundJob(1)).wait();
assert.equal(await usdc.balanceOf(await escrow.getAddress()), amt);

// wrong worker cannot submit
await assert.rejects(escrow.submitProof(1, ethers.keccak256(ethers.toUtf8Bytes("x"))));
const proof = ethers.keccak256(ethers.toUtf8Bytes("ipfs://result"));
await (await escrow.connect(worker).submitProof(1, proof)).wait();
const before = await usdc.balanceOf(await worker.getAddress());
await (await escrow.release(1)).wait();
assert.equal(await usdc.balanceOf(await worker.getAddress()), before + amt);
assert.equal(Number((await escrow.getJob(1)).state), 3); // Released

// refund path: fund job 2, warp past deadline, refund
await (await escrow.createJob(ethers.ZeroAddress, amt, deadline, spec)).wait();
await (await usdc.approve(await escrow.getAddress(), amt)).wait();
await (await escrow.fundJob(2)).wait();
await provider.send("evm_increaseTime", [7200]);
await provider.send("evm_mine", []);
const bBefore = await usdc.balanceOf(await buyer.getAddress());
await (await escrow.refund(2)).wait();
assert.equal(await usdc.balanceOf(await buyer.getAddress()), bBefore + amt);
assert.equal(Number((await escrow.getJob(2)).state), 4); // Refunded

console.log("ALL TESTS PASS: create→fund→submit→release, wrong-worker rejected, refund after deadline");
await server.close();
process.exit(0);
