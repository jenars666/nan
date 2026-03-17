import PropTypes from "prop-types";

const DownloadButton = ({ content, originalName = "contract.sol" }) => {
  const onDownload = () => {
    const safeBase = originalName.replace(/\.sol$/i, "") || "contract";
    const filename = `${safeBase}_patched.sol`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button type="button" className="success-btn" onClick={onDownload}>
      Download Patched Contract
    </button>
  );
};

DownloadButton.propTypes = {
  content: PropTypes.string.isRequired,
  originalName: PropTypes.string,
};

export default DownloadButton;
