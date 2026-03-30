# HeartSafe AI 🫀

> Clinical-grade arrhythmia detection powered by a 1D CNN trained on 87,000+ ECG beats from the MIT-BIH dataset.

---

## Project Structure

```
Heart2/
├── mitbih_train.csv          ← Training data (already present)
├── mitbih_test.csv           ← Test data (already present)
├── model/
│   ├── train.py              ← Phase 0+1: Preprocessing + 1D CNN training
│   └── heart_model.pt        ← Saved weights (created after training)
├── backend/
│   ├── main.py               ← Phase 2: FastAPI server
│   └── requirements.txt      ← Python dependencies
└── frontend/                 ← Phase 3: React "Clinical Modernity" UI
    ├── src/
    │   ├── App.jsx
    │   ├── index.css
    │   └── components/
    │       ├── EkgHeader.jsx
    │       ├── UploadHero.jsx
    │       ├── ResultsDashboard.jsx
    │       ├── MetricCard.jsx
    │       ├── WaveformChart.jsx
    │       ├── IschemiaGauge.jsx
    │       └── ProbabilityBars.jsx
    ├── package.json
    └── vite.config.js
```

---

## ⚡ Quick Start

### Step 1 — Install Python dependencies
```bash
cd backend
pip install -r requirements.txt
```

### Step 2 — Train the model (one-time, ~30–60 min on CPU)
```bash
cd model
python train.py
```
This will create `model/heart_model.pt`. Progress is printed per epoch.

### Step 3 — Start the FastAPI backend
```bash
cd backend
uvicorn main:app --reload --port 8000
```
API will be live at **http://localhost:8000**
- `GET  /`        → health check
- `POST /predict` → upload ECG CSV/JSON

### Step 4 — Start the React frontend
```bash
cd frontend
npm install      # (already done if you followed setup)
npm run dev
```
Dashboard will be live at **http://localhost:5173**

---

## 🧪 Testing the API

Upload any single row from `mitbih_test.csv` as a CSV file.

**Create a test file:**
```python
import pandas as pd
df = pd.read_csv("mitbih_test.csv", header=None)
df.iloc[[0]].to_csv("test_beat.csv", index=False, header=False)
```

Then upload `test_beat.csv` via the dashboard drop zone or curl:
```bash
curl -X POST http://localhost:8000/predict \
     -F "file=@test_beat.csv"
```

**Example response:**
```json
{
  "diagnosis": "Normal Sinus Rhythm",
  "arrhythmia_class": "N",
  "severity": "Normal",
  "confidence": 0.9812,
  "bpm": 74,
  "qrs_interval_ms": 88.9,
  "ischemia_risk": 0.08,
  "ischemia_flag": false,
  "signal_data": [...],
  "all_probabilities": {"N":0.98,"S":0.01,"V":0.005,"F":0.003,"Q":0.002},
  "xai_weights": [...]
}
```

---

## 🧠 Model Architecture

```
Input (1 channel × 186 samples)
  ↓
Conv1D(32, k=5) + BatchNorm + ReLU + MaxPool + Dropout(0.2)   → 93 samples
  ↓
Conv1D(64, k=3) + BatchNorm + ReLU + MaxPool + Dropout(0.2)   → 46 samples
  ↓
Conv1D(128, k=3) + BatchNorm + ReLU + AdaptiveAvgPool          → 1 sample
  ↓
FC(128→64) + ReLU + Dropout(0.3) + FC(64→5) + Softmax
```

**Classes:** N (Normal) · S (Supraventricular) · V (Ventricular) · F (Fusion) · Q (Unclassifiable)

---

## 🏥 Clinical Features

| Feature | Method |
|---------|--------|
| BPM Estimation | R-peak detection via `scipy.find_peaks` |
| QRS Duration | Half-peak amplitude width measurement |
| ST Analysis | Baseline-relative deviation at points 140–165 |
| Ischemia Risk | Normalized ST deviation → 0.0–1.0 score |
| XAI Heatmap | Input × gradient saliency map |

---

## ⚠️ Disclaimer

HeartSafe AI is a **research prototype** for educational purposes only.  
It is **not** a certified medical device and must not replace professional clinical diagnosis.  
Always consult a qualified cardiologist for any cardiac concerns.

---

## 📦 Dependencies

**Python:** `fastapi` `uvicorn` `torch` `numpy` `scipy` `pandas` `scikit-learn` `imbalanced-learn` `python-multipart`

**Node:** `react` `react-dom` `framer-motion` `recharts` `axios` `vite`
