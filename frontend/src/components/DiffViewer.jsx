import { useMemo, useState } from "react";
import PropTypes from "prop-types";
import DownloadButton from "./DownloadButton";

const DiffViewer = ({ originalCode, patchedCode, filename, validationPassed, riskBefore, riskAfter, shareText }) => {
  const [copied, setCopied] = useState("");

  const { rows, changedCount } = useMemo(() => {
    const left = originalCode.split("\n");
    const right = patchedCode.split("\n");
    const max = Math.max(left.length, right.length);
    let changed = 0;
    const lineRows = [];

    for (let i = 0; i < max; i += 1) {
      const l = left[i] ?? "";
      const r = right[i] ?? "";
      const isChanged = l !== r;
      if (isChanged) changed += 1;
      lineRows.push({ l, r, isChanged });
    }

    return { rows: lineRows, changedCount: changed };
  }, [originalCode, patchedCode]);

  const copyToClipboard = async (text, label) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 1200);
  };

  return (
    <section className="card patch-section fade-in">
      <div className="patch-top-row">
        <h2>Patched Output</h2>
        <span className={`validation-badge ${validationPassed ? "ok" : "warn"}`}>
          {validationPassed ? "VERIFIED SAFE" : "REVIEW NEEDED"}
        </span>
      </div>

      <div className="risk-delta">
        Risk score reduced from {riskBefore} to {riskAfter}
      </div>

      <div className="diff-header-meta">{changedCount} lines changed</div>

      <div className="diff-grid">
        <div>
          <div className="panel-head red">
            Original Code (Vulnerable)
            <button type="button" className="text-btn" onClick={() => copyToClipboard(originalCode, "original")}>Copy</button>
          </div>
          <div className="code-panel">
            {rows.map((row, idx) => (
              <div key={`l-${idx}`} className={row.isChanged ? "line changed-left" : "line"}>
                {row.l || " "}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="panel-head green">
            Patched Code (Secure)
            <button type="button" className="text-btn" onClick={() => copyToClipboard(patchedCode, "patched")}>Copy</button>
          </div>
          <div className="code-panel">
            {rows.map((row, idx) => (
              <div key={`r-${idx}`} className={row.isChanged ? "line changed-right" : "line"}>
                {row.r || " "}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="copy-status">{copied ? `Copied ${copied} code` : " "}</div>

      <div className="share-card">
        <h3>Explain to My Boss</h3>
        <p>{shareText}</p>
      </div>

      <div className="download-row">
        <DownloadButton content={patchedCode} originalName={filename} />
      </div>
    </section>
  );
};

DiffViewer.propTypes = {
  originalCode: PropTypes.string.isRequired,
  patchedCode: PropTypes.string.isRequired,
  filename: PropTypes.string.isRequired,
  validationPassed: PropTypes.bool.isRequired,
  riskBefore: PropTypes.number.isRequired,
  riskAfter: PropTypes.number.isRequired,
  shareText: PropTypes.string.isRequired,
};

export default DiffViewer;
