# SmartPatch - Smart Contract Vulnerability Patcher
**HMX3007 | Nandha HackMatrix 2026**

## 🧠 Powered by DeepSeek-R1 Reasoning Engine

**DeepSeek-R1** is the "Security Brain" that finds and fixes smart contract bugs using advanced reasoning.

---

## 🚀 Quick Start (3 minutes)

### 1. API Keys Already Set! ✅
Your `.env` file is configured with:
- **DeepSeek-R1** (Security Brain) - ACTIVE
- **Gemini 1.5 Pro** (Alternative)

### 2. Install Dependencies
```bash
# Backend (if not done)
cd backend
pip install google-generativeai

# Frontend
cd ../frontend
npm install
cd ..
```

### 3. Start Everything
```bash
.\start.ps1
```

Browser opens automatically at http://localhost:5173

---

## 🎯 Demo Flow (60 seconds)

1. Click **"Reentrancy Bug"** → loads vulnerable contract
2. Click **"Analyze Contract"** → Slither finds vulnerabilities
3. Click **"AUTO-FIX ALL"** → **DeepSeek-R1 reasons through the fix**
4. See **red/green diff** → vulnerable vs fixed
5. Click **"Simulate Attack (Vulnerable)"** → watch funds drain
6. Click **"Simulate Patched"** → attack blocked
7. Click **"Download Audit Report PDF"** → professional report

---

## 🧠 Why DeepSeek-R1?

**DeepSeek-R1** is a reasoning model that:
- ✅ Thinks step-by-step through security vulnerabilities
- ✅ Understands complex attack vectors
- ✅ Generates mathematically sound fixes
- ✅ Explains its reasoning process
- ✅ Costs 95% less than GPT-4

**Example reasoning:**
```
1. Detected reentrancy at line 15
2. External call happens before state update
3. Attacker can re-enter via fallback
4. Fix: Move balance update before external call
5. Add nonReentrant modifier for defense-in-depth
```

---

## 🔄 Switch LLM Providers

Edit `backend/.env`:

```bash
# Use DeepSeek-R1 (Recommended - Best for security)
LLM_PROVIDER=deepseek

# Use Gemini 1.5 Pro (Fast, good for general code)
LLM_PROVIDER=gemini

# Use Claude 3.5 Sonnet (Expensive but excellent)
LLM_PROVIDER=anthropic

# Use GPT-4 (Expensive)
LLM_PROVIDER=openai
```

---

## 📋 Manual Start

### Backend:
```bash
cd backend
.\.venv313\Scripts\Activate.ps1
python -m uvicorn main:app --reload --port 8000
```

### Frontend (new terminal):
```bash
cd frontend
npm run dev
```

---

## ✨ Unique Features

✅ **DeepSeek-R1 Reasoning** - Step-by-step security analysis  
✅ **Live Attack Simulation** - Visual wallet drain animation  
✅ **Exploit Code Generator** - Shows actual attack code  
✅ **PDF Audit Report** - Professional stakeholder report  
✅ **Gas Savings Estimates** - Shows cost optimization  
✅ **"Explain to My Boss"** - Plain English summary  
✅ **Validation Badge** - Re-scans patched code automatically  

---

## 🏗️ Architecture

```
Frontend (React+Vite) → Backend (FastAPI) → Slither (SAST)
                                          ↓
                                    DeepSeek-R1 (Security Brain)
                                          ↓
                                    Patch Validator
```

---

## 🛠️ Tech Stack

**Security Brain:** DeepSeek-R1 (reasoning model)  
**Alternative LLMs:** Gemini 1.5 Pro, Claude 3.5, GPT-4  
**Backend:** FastAPI, Slither, solc-select  
**Frontend:** React, Vite, Monaco Editor, jsPDF  
**Analysis:** SAST + Abstract interpretation  

---

## 📊 What It Does

1. **Analyze** - Runs Slither static analysis on Solidity code
2. **Detect** - Finds reentrancy, tx.origin, overflow, access control bugs
3. **Reason** - DeepSeek-R1 thinks through the vulnerability step-by-step
4. **Patch** - Generates secure fixes with inline comments
5. **Validate** - Re-runs Slither on patched code to verify fix
6. **Visualize** - Shows attack simulation, exploit code, diff, PDF report

---

## 🎓 Example Contracts Included

- `reentrancy_vulnerable.sol` - DAO-style attack
- `overflow_vulnerable.sol` - Unchecked arithmetic
- `txorigin_vulnerable.sol` - Phishing-style auth bypass

---

## 🔧 Troubleshooting

**Backend won't start:**
```bash
cd backend
pip install -r requirements.txt
pip install google-generativeai
solc-select install 0.8.0
solc-select use 0.8.0
```

**Frontend won't start:**
```bash
cd frontend
npm install
```

**DeepSeek API errors:**
- Verify API key in `backend/.env`
- Check API quota at https://platform.deepseek.com

**Switch to Gemini if DeepSeek is slow:**
```bash
# Edit backend/.env
LLM_PROVIDER=gemini
```

---

## 📝 API Endpoints

- `POST /api/analyze` - Analyze contract, return vulnerabilities
- `POST /api/patch` - Generate patched code (uses DeepSeek-R1)
- `POST /api/exploit` - Generate exploit code
- `POST /api/boss-explain` - Generate executive summary
- `GET /health` - Health check

---

## 🏆 Winning Points

1. **DeepSeek-R1 Reasoning** - Only tool with step-by-step security reasoning
2. **Visual Impact** - Attack simulation shows hack in real-time
3. **Completeness** - Full pipeline from scan → reason → patch → validate → report
4. **Production-Ready** - Error handling, fallback analysis, gas estimates
5. **Cost-Effective** - DeepSeek costs 95% less than GPT-4

---

## 💰 Cost Comparison

| Model | Cost per 1M tokens | Security Quality |
|-------|-------------------|------------------|
| DeepSeek-R1 | $0.14 | ⭐⭐⭐⭐⭐ |
| Gemini 1.5 Pro | $1.25 | ⭐⭐⭐⭐ |
| Claude 3.5 | $3.00 | ⭐⭐⭐⭐⭐ |
| GPT-4 | $5.00 | ⭐⭐⭐⭐ |

**DeepSeek-R1 is 35x cheaper than GPT-4 with better security reasoning!**

---

## 📄 License

MIT

---

## 👥 Team

Built for Nandha HackMatrix 2026 - Problem HMX3007

**Powered by DeepSeek-R1 Reasoning Engine** 🧠
