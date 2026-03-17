import { useState } from "react";
import PropTypes from "prop-types";

const AttackSimulator = () => {
  const [attackRunning, setAttackRunning] = useState(false);
  const [attackMode, setAttackMode] = useState("vulnerable");
  const [contractBalance, setContractBalance] = useState(100);
  const [attackerBalance, setAttackerBalance] = useState(0);
  const [attackMessage, setAttackMessage] = useState("Click simulate to visualize exploit behavior.");

  const runAttackSimulation = (mode) => {
    setAttackMode(mode);
    setContractBalance(100);
    setAttackerBalance(0);
    setAttackRunning(true);

    let steps = 0;
    const timer = setInterval(() => {
      steps += 1;
      if (mode === "vulnerable") {
        setContractBalance((prev) => Math.max(prev - 20, 0));
        setAttackerBalance((prev) => prev + 20);
        setAttackMessage("Reentrancy loop keeps executing before state update.");
        if (steps >= 5) {
          clearInterval(timer);
          setAttackRunning(false);
          setAttackMessage("Contract drained to 0 ETH in seconds.");
        }
      } else {
        if (steps === 1) {
          setContractBalance(90);
          setAttackerBalance(10);
          setAttackMessage("First withdrawal executes, balance updated before transfer.");
        }
        if (steps >= 2) {
          clearInterval(timer);
          setAttackRunning(false);
          setAttackMessage("BLOCKED: Balance updated before transfer - reentrancy blocked.");
        }
      }
    }, 500);
  };

  return (
    <div>
      <h2>Live Attack Simulation Visualizer</h2>
      <div className="sim-controls">
        <button
          type="button"
          className="danger-btn"
          onClick={() => runAttackSimulation("vulnerable")}
          disabled={attackRunning}
        >
          Simulate Attack (Vulnerable)
        </button>
        <button
          type="button"
          className="success-btn"
          onClick={() => runAttackSimulation("patched")}
          disabled={attackRunning}
        >
          Simulate Patched
        </button>
      </div>
      <div className="sim-board">
        <div className="wallet-box">
          <h3>Contract Balance</h3>
          <p>{contractBalance} ETH</p>
        </div>
        <div className="wallet-box">
          <h3>Attacker Wallet</h3>
          <p>{attackerBalance} ETH</p>
        </div>
      </div>
      <p className={`sim-message ${attackMode === "patched" ? "safe" : "danger"}`}>{attackMessage}</p>
    </div>
  );
};

export default AttackSimulator;
