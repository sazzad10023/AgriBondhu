# AgriBondhu 🌾 — Rice Leaf Disease Detection

Upload a rice leaf photo and an EfficientNetB3 model detects one of 8 classes:
Bacterial Leaf Blight, Blast, Brown spot, Healthy, Leaf smut, Rice Hispa, Rice Tungro, Sheath blight.

**Model:** EfficientNetB3, input 300×300 RGB (raw 0–255), test accuracy **91.1%**, macro F1 **92.4%**.
Served as FP16 TFLite (22MB) for fast CPU inference.

## Architecture (MERN + ML service)
- `apps/web` — Next.js frontend (Vercel)
- `apps/api` — Express + Mongoose API: upload handling, prediction proxy, history in MongoDB (Render)
- `ml` — FastAPI + TFLite inference service (Render)

## Run locally
```bash
# 1) ML service
cd ml && pip install -r requirements.txt && uvicorn main:app --port 8000
# 2) API
cd apps/api && npm install && npm start          # :5000
# 3) Web
cd apps/web && npm install && npm run dev       # :3000
```

## Deploy
1. **ML:** Render → New Web Service → this repo, root `ml` (or Blueprint with `ml/render.yaml`)
2. **API:** Render → New Web Service → root `apps/api`, env `ML_SERVICE_URL=<ml url>`, optional `MONGODB_URI`
3. **Web:** Vercel → import repo, root `apps/web`, env `NEXT_PUBLIC_API_URL=<api url>`
