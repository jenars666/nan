import PropTypes from "prop-types";
import Editor from "@monaco-editor/react";
import { FaSearch } from "react-icons/fa";

const CodeEditor = ({ code, setCode, onAnalyze, isAnalyzing, examples, loadExample }) => {
  return (
    <section className="card input-section">
      <div className="section-header">
        <h2>Input Contract</h2>
        <p>Paste Solidity code or load a vulnerable demo.</p>
      </div>

      <Editor
        height="400px"
        defaultLanguage="sol"
        theme="vs-dark"
        value={code}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
        }}
        onChange={(value) => setCode(value || "")}
      />

      <div className="example-row">
        <button type="button" className="ghost-btn" onClick={() => loadExample(examples.reentrancy)}>
          Reentrancy Bug
        </button>
        <button type="button" className="ghost-btn" onClick={() => loadExample(examples.overflow)}>
          Integer Overflow
        </button>
        <button type="button" className="ghost-btn" onClick={() => loadExample(examples.txorigin)}>
          tx.origin Auth
        </button>
      </div>

      <button type="button" className="primary-btn analyze-btn" onClick={onAnalyze} disabled={isAnalyzing}>
        {isAnalyzing ? <span className="spinner" /> : <FaSearch />}
        {isAnalyzing ? "Analyzing..." : "Analyze Contract"}
      </button>
    </section>
  );
};

CodeEditor.propTypes = {
  code: PropTypes.string.isRequired,
  setCode: PropTypes.func.isRequired,
  onAnalyze: PropTypes.func.isRequired,
  isAnalyzing: PropTypes.bool.isRequired,
  examples: PropTypes.shape({
    reentrancy: PropTypes.string.isRequired,
    overflow: PropTypes.string.isRequired,
    txorigin: PropTypes.string.isRequired,
  }).isRequired,
  loadExample: PropTypes.func.isRequired,
};

export default CodeEditor;
