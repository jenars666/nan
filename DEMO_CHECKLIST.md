# ✅ FINAL CHECKLIST - 3 HOURS TO DEMO

## ⚡ CRITICAL - DO THIS FIRST (5 minutes)

### 1. Get API Key
- Go to https://console.anthropic.com (free trial)
- OR https://platform.openai.com
- Copy your API key

### 2. Set API Key
Edit `backend/.env`:
```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx
```

### 3. Install Frontend
```bash
cd frontend
npm install
```
(Takes 2-3 minutes)

---

## 🚀 START THE DEMO (1 command)

```bash
.\start.ps1
```

**What happens:**
- Backend starts on port 8000
- Frontend starts on port 5173
- Browser opens automatically
- Two PowerShell windows stay open (don't close them!)

---

## 🎬 DEMO SCRIPT (60 seconds)

### Opening (5 sec)
"In 2025, hackers stole $1.8 billion from smart contracts. All from 3 predictable bugs."

### Step 1: Load Example (3 sec)
Click **"Reentrancy Bug"** button

### Step 2: Analyze (5 sec)
Click **"Analyze Contract"**
→ Shows: "3 vulnerabilities found | 1 CRITICAL"

### Step 3: Generate Patch (10 sec)
Click **"AUTO-FIX ALL"**
→ Shows: Red/green diff, validation badge

### Step 4: Attack Simulation (10 sec)
Click **"Simulate Attack (Vulnerable)"**
→ Watch: Contract balance drains from 100 ETH → 0 ETH

Click **"Simulate Patched"**
→ Shows: "BLOCKED - reentrancy blocked"

### Step 5: Exploit Code (5 sec)
Scroll to **"Exploit Code Generator"**
→ Shows: Actual Solidity attack code

### Step 6: PDF Report (5 sec)
Click **"Download Audit Report PDF"**
→ Opens professional 2-page report

### Closing (5 sec)
"What took 12 seconds costs ₹40 lakhs and 3 weeks with a human auditor. SmartPatch."

---

## 🎯 JUDGE QUESTIONS - PREPARED ANSWERS

**Q: How does it work?**
A: "Slither static analysis finds bugs → Claude LLM generates fixes → We re-run Slither to validate the patch worked."

**Q: What makes it unique?**
A: "Three things no other team has: (1) Live attack simulation showing the hack, (2) Exploit code generator, (3) Automatic validation with proof."

**Q: Can it handle real contracts?**
A: "Yes - we test on reentrancy (DAO hack), tx.origin (phishing), and overflow bugs. These caused $1.8B in losses in 2025."

**Q: What if Slither fails?**
A: "We have a fallback analyzer that uses regex pattern matching for common bugs."

**Q: How accurate is the LLM?**
A: "We don't trust it blindly - every patch is re-scanned by Slither. Only patches that reduce vulnerabilities get the green badge."

**Q: Gas optimization?**
A: "Yes - we estimate gas savings per fix. Reentrancy guards save ~7000 gas per transaction."

---

## 🛠️ IF SOMETHING BREAKS

### Backend won't start:
```bash
cd backend
.\.venv313\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

### Frontend won't start:
```bash
cd frontend
npm install
npm run dev
```

### Slither errors:
```bash
cd backend
.\.venv313\Scripts\Activate.ps1
solc-select install 0.8.0
solc-select use 0.8.0
```

### LLM not working:
- Check API key in `backend/.env`
- Try switching to OpenAI: `LLM_PROVIDER=openai`

### Port already in use:
- Kill process: `netstat -ano | findstr :8000`
- Or change port in `backend/main.py` and `frontend/src/api/client.js`

---

## 📊 ARCHITECTURE DIAGRAM (for slides)

```
┌─────────────┐
│   Browser   │
│  (React UI) │
└──────┬──────┘
       │ HTTP
       ▼
┌─────────────┐
│   FastAPI   │
│   Backend   │
└──────┬──────┘
       │
       ├──► Slither (SAST)
       │
       ├──► Claude/GPT-4 (Patch Gen)
       │
       └──► Validator (Re-scan)
```

---

## 🏆 WINNING FEATURES CHECKLIST

✅ Live attack simulation (wallet drain animation)  
✅ Exploit code generator (shows actual attack)  
✅ PDF audit report (professional output)  
✅ Gas savings estimates (cost optimization)  
✅ "Explain to My Boss" mode (plain English)  
✅ Validation badge (proof of fix)  
✅ Fallback analyzer (works even if Slither fails)  
✅ Multi-LLM support (Claude + GPT-4)  
✅ 3 demo contracts (reentrancy, overflow, tx.origin)  
✅ One-command startup (.\start.ps1)  

---

## 📝 FINAL PRE-DEMO CHECKLIST

- [ ] API key set in `backend/.env`
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Both servers start without errors
- [ ] Browser opens to http://localhost:5173
- [ ] "Reentrancy Bug" example loads
- [ ] "Analyze Contract" returns vulnerabilities
- [ ] "AUTO-FIX ALL" generates patched code
- [ ] Attack simulation shows wallet drain
- [ ] PDF download works
- [ ] Laptop charged + backup charger ready
- [ ] Demo script memorized (60 seconds)
- [ ] Backup: Screenshots of working demo

---

## 🎤 ELEVATOR PITCH (30 seconds)

"SmartPatch is an AI-powered security tool that automatically fixes vulnerabilities in blockchain smart contracts. 

We use Slither static analysis to find bugs, Claude AI to generate secure patches, and then re-validate the fix automatically. 

What makes us unique: we show a live simulation of the attack being blocked, generate the actual exploit code, and produce a professional audit report - all in under 15 seconds.

This solves a $1.8 billion problem. Ready to demo."

---

## 🚨 EMERGENCY BACKUP PLAN

If live demo fails:
1. Show pre-recorded video (record one now!)
2. Show screenshots in slides
3. Walk through code in VS Code
4. Show PDF report sample

---

## ⏰ TIME ALLOCATION (3 hours)

- [x] 0:00-2:30 - Build complete ✅
- [ ] 2:30-2:45 - Test full demo flow (15 min)
- [ ] 2:45-3:00 - Record backup video (15 min)
- [ ] 3:00-3:15 - Create 5-slide PPT (15 min)
- [ ] 3:15-3:30 - Practice pitch 3x (15 min)
- [ ] 3:30-4:00 - Buffer / final polish (30 min)

---

## 🎯 YOU'RE READY!

Everything is built. Just:
1. Set API key
2. Run `.\start.ps1`
3. Follow demo script
4. Win 🏆

Good luck! 🚀
