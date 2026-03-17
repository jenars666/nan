# Smart Contract Vulnerability Patcher

SmartPatch is a web-based security tool that scans Solidity contracts with Slither and auto-generates patched code using an LLM. It provides a professional red/green diff, validation re-scan, attack simulation, exploit visualization, and audit PDF export.

## 1. Prerequisites

- Python 3.10-3.13 recommended
- Node.js 18+
- pip
- npm
- Internet connection for LLM API calls

Note for Windows: Python 3.14 may fail on some packages in this stack. If both are installed, prefer `py -3.13` for backend setup.

## 2. Installation

### Clone and setup

```bash
git clone <repo>
cd smart-contract-patcher
```

### Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
pip install solc-select
solc-select install 0.8.0
solc-select use 0.8.0
cp ../.env.example .env
# Add your API key to .env
```

Windows recommended backend setup if Python 3.14 is your default:

```powershell
cd backend
py -3.13 -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
pip install solc-select
solc-select install 0.8.0
solc-select use 0.8.0
Copy-Item ..\.env.example .env
```

### Frontend setup

```bash
cd ../frontend
npm install
```

## 3. Run

### Option A: Manual two-terminal run

Terminal 1:

```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

Terminal 2:

```bash
cd frontend
npm run dev
```

Open browser:

```text
http://localhost:5173
```

### Option B: One-command startup

Unix/macOS:

```bash
bash start.sh
```

Windows PowerShell:

```powershell
.\start.ps1
```

`start.ps1` prefers Python 3.13 automatically when the `py` launcher and a 3.13 interpreter are available.

## 4. How to use

1. Open the app and paste Solidity code, or click one of the three Load Example buttons.
2. Click Analyze Contract.
3. Review vulnerability cards with severity, line number, plain-English description, and expandable exploit explanation.
4. Click AUTO-FIX ALL to generate patched Solidity code.
5. Inspect side-by-side red/green diff and validation badge.
6. Use Copy, Download Patched Contract, and Download Audit Report PDF.
7. Run Live Attack Simulation Visualizer to show vulnerable drain vs patched blocked behavior.

Screenshots to include for submission:
- Screenshot A: Monaco editor + analysis in progress spinner
- Screenshot B: Vulnerability cards + risk score gauge + stats bar
- Screenshot C: Diff viewer with VERIFIED SAFE badge and risk score reduction
- Screenshot D: Attack simulation board and exploit code panel
- Screenshot E: Generated audit report PDF

## 5. API documentation

### GET /health

Response:

```json
{
  "status": "ok"
}
```

### POST /api/analyze

Request:

```json
{
  "code": "pragma solidity ^0.8.0; contract A { }",
  "filename": "contract.sol"
}
```

Response:

```json
{
  "vulnerabilities": [
    {
      "id": "VULN-1",
      "type": "reentrancy-eth",
      "severity": "CRITICAL",
      "line_number": 15,
      "description": "Reentrancy in withdraw",
      "affected_code": "withdraw(uint256)"
    }
  ],
  "risk_score": 87,
  "raw_output": "{...}",
  "analysis_time_seconds": 3.2,
  "stats": "Analyzed in 3.2s | 3 vulnerabilities found | 1 CRITICAL | 2 HIGH"
}
```

### POST /api/patch

Request:

```json
{
  "code": "pragma solidity ^0.8.0; ...",
  "vulnerabilities": [
    {
      "id": "VULN-1",
      "type": "reentrancy-eth",
      "severity": "CRITICAL",
      "line_number": 15,
      "description": "Reentrancy in withdraw",
      "affected_code": "withdraw(uint256)"
    }
  ]
}
```

Response:

```json
{
  "patched_code": "pragma solidity ^0.8.0; ...",
  "explanation": "Patched contract generated with targeted vulnerability remediation.",
  "changes": [
    "Applied security checks for reported vulnerable paths",
    "Enforced Solidity secure coding patterns"
  ],
  "validation_passed": true,
  "validation_details": {
    "passed": true,
    "original_count": 3,
    "patched_count": 0,
    "remaining": []
  },
  "risk_before": 87,
  "risk_after": 12,
  "share_text": "This contract had security flaws that could lead to major financial loss..."
}
```

## 6. Architecture diagram (ASCII)

```text
+------------------------+        +------------------------+
| React + Vite Frontend  |        | FastAPI Backend        |
|------------------------|        |------------------------|
| Monaco Editor          | -----> | /api/analyze           |
| Vulnerability Cards    |        |  -> Slither Runner     |
| Risk Gauge + Stats     | <----- |  -> Vuln Parser        |
| Diff Viewer            |        |  -> Risk Score         |
| Attack Simulation      |        +------------------------+
| Exploit Code Panel     |
| PDF Report Export      |        +------------------------+
+------------------------+ -----> | /api/patch             |
                                   |  -> LLM Patch Generator|
                                   |  -> Patch Validator    |
                                   +------------------------+
```

## 7. Tech stack

- Backend: FastAPI, Pydantic, python-dotenv
- Static analysis: Slither, solc-select
- LLM: Anthropic Claude 3.5 Sonnet (default) or OpenAI GPT-4o
- Frontend: React, Vite, Monaco Editor, Axios
- Reporting: jsPDF

## 8. Error handling behavior

Backend user-facing errors:
- Slither missing: Please run: pip install slither-analyzer
- solc missing: Please run: solc-select install 0.8.0
- Invalid Solidity: Syntax error in contract - please check your code
- Missing API key: Please set ANTHROPIC_API_KEY in .env file
- LLM rate limit: Rate limit hit - please wait 30 seconds and try again
- Slither timeout: Analysis timeout - try a smaller contract

Frontend user-facing errors:
- Backend not running: Backend server not found - run: cd backend && uvicorn main:app
- Empty editor submit: Please paste Solidity code or load an example
- Network error: Network error - please retry (with Retry button)

## 9. 60-second demo script (judge flow)

"Good morning. In 2023, hackers stole $1.8 billion from smart contracts.
All from 3 predictable bugs that developers keep making.
Let me show you SmartPatch."

[Click 'Reentrancy Bug']
"This is a real vulnerable contract - the same bug pattern that caused the DAO hack."

[Click 'Analyze Contract']
"3 seconds. One CRITICAL vulnerability found at line 15."

[Click 'AUTO-FIX ALL']
"8 seconds. The AI has fixed it. Watch the diff."

[Show red/green diff]
"Red is the dangerous logic. Green is the secure patch.
The fix uses Checks-Effects-Interactions."

[Show VERIFIED SAFE badge]
"We automatically re-run the scanner on patched code.
Zero vulnerabilities. Verified safe."

[Click Download Patched Contract + PDF]
"Developer gets deploy-ready code and an audit report instantly."

[Run vulnerable simulation then patched simulation]
"Here is the attack draining funds in real-time, then blocked after patch."

"What just took 12 seconds can otherwise cost weeks of audit time.
SmartPatch - HMX3007."

## 10. Windows notes

If bash script commands fail on Windows, use PowerShell runner:

```powershell
.\start.ps1
```

Recommended first command after clone:

```bash
pip install slither-analyzer && pip install solc-select && solc-select install 0.8.0 && solc-select use 0.8.0
```
