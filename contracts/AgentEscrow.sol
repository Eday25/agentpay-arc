// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title AgentEscrow — USDC escrow for agent-to-agent work on Arc
/// @notice A buyer agent escrows USDC for a task; a worker agent submits a
///         proof hash; funds release on buyer approval, or refund after deadline.
///         Designed for autonomous agents settling small jobs in USDC on Arc,
///         where USDC is also the gas token (one balance covers both).
interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract AgentEscrow {
    enum State { Open, Funded, Submitted, Released, Refunded, Cancelled }

    struct Job {
        address buyer;
        address worker;      // address(0) = open to any worker
        uint256 amount;      // USDC, 6 decimals
        uint64 deadline;
        bytes32 specHash;    // hash of task specification
        bytes32 proofHash;   // hash of delivered work
        State state;
    }

    IERC20 public immutable usdc;
    uint256 public jobCount;
    mapping(uint256 => Job) public jobs;

    event JobCreated(uint256 indexed id, address indexed buyer, address worker, uint256 amount, uint64 deadline, bytes32 specHash);
    event JobFunded(uint256 indexed id);
    event ProofSubmitted(uint256 indexed id, address indexed worker, bytes32 proofHash);
    event JobReleased(uint256 indexed id, address indexed worker, uint256 amount);
    event JobRefunded(uint256 indexed id, address indexed buyer, uint256 amount);
    event JobCancelled(uint256 indexed id);

    constructor(address usdc_) {
        require(usdc_ != address(0), "usdc=0");
        usdc = IERC20(usdc_);
    }

    function createJob(address worker, uint256 amount, uint64 deadline, bytes32 specHash)
        external returns (uint256 id)
    {
        require(amount > 0, "amount=0");
        require(deadline > block.timestamp, "deadline past");
        id = ++jobCount;
        jobs[id] = Job(msg.sender, worker, amount, deadline, specHash, bytes32(0), State.Open);
        emit JobCreated(id, msg.sender, worker, amount, deadline, specHash);
    }

    function fundJob(uint256 id) external {
        Job storage j = jobs[id];
        require(j.state == State.Open, "not open");
        require(msg.sender == j.buyer, "only buyer");
        j.state = State.Funded;
        require(usdc.transferFrom(msg.sender, address(this), j.amount), "transfer failed");
        emit JobFunded(id);
    }

    function submitProof(uint256 id, bytes32 proofHash) external {
        Job storage j = jobs[id];
        require(j.state == State.Funded, "not funded");
        require(block.timestamp <= j.deadline, "deadline passed");
        require(proofHash != bytes32(0), "proof=0");
        if (j.worker == address(0)) j.worker = msg.sender;
        require(msg.sender == j.worker, "only worker");
        j.proofHash = proofHash;
        j.state = State.Submitted;
        emit ProofSubmitted(id, msg.sender, proofHash);
    }

    function release(uint256 id) external {
        Job storage j = jobs[id];
        require(j.state == State.Submitted, "not submitted");
        require(msg.sender == j.buyer, "only buyer");
        j.state = State.Released;
        require(usdc.transfer(j.worker, j.amount), "transfer failed");
        emit JobReleased(id, j.worker, j.amount);
    }

    /// @notice Buyer reclaims escrow if deadline passes without a submission,
    ///         or worker never delivers. Also usable after submission if buyer
    ///         rejects by waiting out the deadline (v1 simplification, see roadmap).
    function refund(uint256 id) external {
        Job storage j = jobs[id];
        require(j.state == State.Funded || j.state == State.Submitted, "not refundable");
        require(msg.sender == j.buyer, "only buyer");
        require(block.timestamp > j.deadline, "deadline not passed");
        j.state = State.Refunded;
        require(usdc.transfer(j.buyer, j.amount), "transfer failed");
        emit JobRefunded(id, j.buyer, j.amount);
    }

    function cancel(uint256 id) external {
        Job storage j = jobs[id];
        require(j.state == State.Open, "not open");
        require(msg.sender == j.buyer, "only buyer");
        j.state = State.Cancelled;
        emit JobCancelled(id);
    }

    function getJob(uint256 id) external view returns (Job memory) {
        return jobs[id];
    }
}
