import PropTypes from "prop-types";

const RiskScore = ({ score, summary }) => {
  const normalized = Math.max(0, Math.min(score, 100));
  const stroke = 10;
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (normalized / 100) * circumference;

  let color = "#3fb950";
  if (normalized > 70) color = "#f85149";
  else if (normalized >= 40) color = "#d29922";

  return (
    <div className="risk-score-card">
      <svg width="180" height="180" viewBox="0 0 180 180" className="risk-gauge">
        <circle cx="90" cy="90" r={radius} stroke="#30363d" strokeWidth={stroke} fill="none" />
        <circle
          cx="90"
          cy="90"
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 90 90)"
        />
        <text x="90" y="98" textAnchor="middle" fill="#e6edf3" fontSize="34" fontWeight="700">
          {normalized}
        </text>
      </svg>
      <h3>Risk Score</h3>
      <p>{summary}</p>
    </div>
  );
};

RiskScore.propTypes = {
  score: PropTypes.number.isRequired,
  summary: PropTypes.string.isRequired,
};

export default RiskScore;
