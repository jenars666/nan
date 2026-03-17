import { jsPDF } from "jspdf";

export const generateAuditPDF = ({
  filename,
  riskScore,
  vulnerabilities,
  validationPassed,
  riskBefore,
  riskAfter,
  explanation,
}) => {
  const doc = new jsPDF();
  const pageW = doc.internal.pageSize.getWidth();

  doc.setFillColor(13, 17, 23);
  doc.rect(0, 0, pageW, 42, "F");
  doc.setTextColor(88, 166, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("SmartPatch Security Audit Report", 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(139, 148, 158);
  doc.text("HMX3007 | Nandha HackMatrix 2026", 14, 28);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 36);

  doc.setTextColor(230, 237, 243);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  let y = 54;
  doc.text(`Contract File: ${filename}`, 14, y); y += 8;
  doc.text(`Risk Score: ${riskScore}/100`, 14, y); y += 8;
  doc.text(`Total Vulnerabilities: ${vulnerabilities.length}`, 14, y); y += 8;
  doc.text(`Validation: ${validationPassed ? "VERIFIED SAFE" : "REVIEW NEEDED"}`, 14, y); y += 8;
  doc.text(`Risk Reduction: ${riskBefore} → ${riskAfter}`, 14, y); y += 14;

  doc.setDrawColor(48, 54, 61);
  doc.line(14, y, pageW - 14, y); y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(88, 166, 255);
  doc.text("Detected Vulnerabilities", 14, y); y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  vulnerabilities.slice(0, 10).forEach((vuln, i) => {
    if (y > 260) { doc.addPage(); y = 20; }
    const sevColor =
      vuln.severity === "CRITICAL" ? [248, 81, 73]
      : vuln.severity === "HIGH" ? [242, 140, 84]
      : vuln.severity === "MEDIUM" ? [210, 153, 34]
      : [88, 166, 255];
    doc.setTextColor(...sevColor);
    doc.setFont("helvetica", "bold");
    doc.text(`${i + 1}. [${vuln.severity}] ${vuln.type}`, 14, y); y += 6;
    doc.setTextColor(230, 237, 243);
    doc.setFont("helvetica", "normal");
    doc.text(`   Line: ${vuln.line_number || "N/A"} | Gas saved: ~${vuln.gas_saved || 0} gas`, 14, y); y += 6;
    const descLines = doc.splitTextToSize(`   ${vuln.description}`, pageW - 28);
    doc.text(descLines, 14, y); y += descLines.length * 5 + 4;
  });

  if (explanation) {
    if (y > 240) { doc.addPage(); y = 20; }
    y += 4;
    doc.line(14, y, pageW - 14, y); y += 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(88, 166, 255);
    doc.text("Patch Summary", 14, y); y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(230, 237, 243);
    const expLines = doc.splitTextToSize(explanation, pageW - 28);
    doc.text(expLines, 14, y);
  }

  const pages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFontSize(9);
    doc.setTextColor(139, 148, 158);
    doc.text("SmartPatch — Automated Smart Contract Security", 14, 290);
    doc.text(`Page ${p}/${pages}`, pageW - 30, 290);
  }

  doc.save(`${filename.replace(/\.sol$/i, "")}_audit_report.pdf`);
};
