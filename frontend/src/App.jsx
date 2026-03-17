import { useMemo, useState } from "react";
import CodeEditor from "./components/CodeEditor";
import VulnerabilityList from "./components/VulnerabilityList";
import RiskScore from "./components/RiskScore";
import DiffViewer from "./components/DiffViewer";
import AttackSimulator from "./components/AttackSimulator";
import ExploitViewer from "./components/ExploitViewer";
import { analyzeContract, generatePatch } from "./api/client";
import { generateAuditPDF } from "./utils/pdfGenerator";

const REENTRANCY_EXAMPLE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ShippingEscrowVault {
    mapping(address => uint256) public balances;

    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) external {
        require(balances[msg.sender] >= amount, "Insufficient balance");
        (bool sent,) = msg.sender.call{value: amount}("");
        require(sent, "Transfer failed");
        balances[msg.sender] -= amount;
    }
}`;

const OVERFLOW_EXAMPLE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CargoToken {
    mapping(address => uint256) public balances;

    constructor() {
        balances[msg.sender] = 1000;
    }

    function transfer(address to, uint256 amount) external {
        unchecked {
            balances[msg.sender] = balances[msg.sender] - amount;
            balances[to] = balances[to] + amount;
        }
    }
}`;

const TXORIGIN_EXAMPLE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract FleetTreasuryWallet {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    function transferOwnership(address newOwner) external {
        require(tx.origin == owner, "Not authorized");
        owner = newOwner;
    }
}`;

function App() {
  const [code, setCode] = useState(REENTRANCY_EXAMPLE);
  const [filename, setFilename] = useState("reentrancy_vulnerable.sol");
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [riskScore, setRiskScore] = useState(0);
  const [stats, setStats] = useState("No analysis yet.");
  const [rawOutput, setRawOutput] = useState("");
  const [patchedCode, setPatchedCode] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPatching, setIsPatching] = useState(false);
  const [error, setError] = useState("");
  const [explanation, setExplanation] = useState("");
  const [changes, setChanges] = useState([]);
  const [validationPassed, setValidationPassed] = useState(false);
  const [riskBefore, setRiskBefore] = useState(0);
  const [riskAfter, setRiskAfter] = useState(0);
  const [shareText, setShareText] = useState("");

  const examples = useMemo(
    () => ({ reentrancy: REENTRANCY_EXAMPLE, overflow: OVERFLOW_EXAMPLE, txorigin: TXORIGIN_EXAMPLE }),
    []
  );

  const loadExample = (exampleCode) => {
    setCode(exampleCode);
    setVulnerabilities([]);
    setPatchedCode("");
    setError("");
    if (exampleCode === REENTRANCY_EXAMPLE) setFilename("reentrancy_vulnerable.sol");
    if (exampleCode === OVERFLOW_EXAMPLE) setFilename("overflow_vulnerable.sol");
    if (exampleCode === TXORIGIN_EXAMPLE) setFilename("txorigin_vulnerable.sol");
  };

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError("Please paste Solidity code or load an example");
      return;
    }

    setError("");
    setIsAnalyzing(true);
    try {
      const result = await analyzeContract(code, filename);
      setVulnerabilities(result.vulnerabilities || []);
      setRiskScore(result.risk_score || 0);
      setRawOutput(result.raw_output || "");
      setStats(result.stats || "Analysis complete.");
      setPatchedCode("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePatch = async () => {
    setError("");
    setIsPatching(true);
    try {
      const result = await generatePatch(code, vulnerabilities);
      setPatchedCode(result.patched_code || "");
      setExplanation(result.explanation || "");
      setChanges(result.changes || []);
      setValidationPassed(!!result.validation_passed);
      setRiskBefore(result.risk_before || riskScore);
      setRiskAfter(result.risk_after || 0);
      setShareText(result.share_text || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsPatching(false);
    }
  };

  const exportPdf = () => {
    generateAuditPDF({
      filename,
      riskScore,
      vulnerabilities,
      validationPassed,
      riskBefore,
      riskAfter,
      explanation,
    });
  };

  const summaryText = `${vulnerabilities.length} findings across static analysis.`;

  return (
    <div className="app-shell">
      <nav className="navbar">
        <h1>SmartPatch</h1>
        <span className="badge">HMX3007 | Nandha HackMatrix 2026</span>
      </nav>

      <main className="main-wrap">
        <CodeEditor
          code={code}
          setCode={setCode}
          onAnalyze={handleAnalyze}
          isAnalyzing={isAnalyzing}
          examples={examples}
          loadExample={loadExample}
        />

        {error && (
          <div className="error-banner">
            {error}
            <button type="button" className="ghost-btn" onClick={handleAnalyze}>
              Retry
            </button>
          </div>
        )}

        {vulnerabilities.length > 0 && (
          <section className="analysis-layout">
            <VulnerabilityList
              vulnerabilities={vulnerabilities}
              riskScore={riskScore}
              onGeneratePatch={handlePatch}
              isPatching={isPatching}
              stats={stats}
            />
            <RiskScore score={riskScore} summary={summaryText} />
          </section>
        )}

        {patchedCode && (
          <>
            <DiffViewer
              originalCode={code}
              patchedCode={patchedCode}
              filename={filename}
              validationPassed={validationPassed}
              riskBefore={riskBefore}
              riskAfter={riskAfter}
              shareText={shareText}
            />

            <section className="card wow-grid fade-in">
              <AttackSimulator />
              <ExploitViewer vulnerabilities={vulnerabilities} />
            </section>

            <section className="card fade-in">
              <h2>Audit Report PDF</h2>
              <p>Generate a concise, shareable security audit report for stakeholders.</p>
              <button type="button" className="primary-btn" onClick={exportPdf}>
                Download Audit Report PDF
              </button>
              <p className="small-note">{explanation}</p>
              {changes.length > 0 && (
                <ul className="changes-list">
                  {changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              )}
              {rawOutput && <p className="small-note">Raw scanner output captured for audit traceability.</p>}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
