import express from "express";
import cors from "cors";
import multer from "multer";
import mongoose from "mongoose";

const app = express();
const PORT = process.env.PORT || 5000;
const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";
app.use(cors());
app.use(express.json());

let Prediction = null;
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((e) => console.error("MongoDB error:", e.message));
  Prediction = mongoose.model("Prediction", new mongoose.Schema({
    label: String, confidence: Number, top3: Array,
    createdAt: { type: Date, default: Date.now },
  }));
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.get("/health", async (_req, res) => {
  let ml = "unknown";
  try { ml = (await (await fetch(`${ML_URL}/health`)).json()).status; } catch {}
  res.json({ status: "ok", ml, database: Prediction ? "configured" : "not configured" });
});

app.post("/api/predict", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No image uploaded" });
  try {
    const form = new FormData();
    form.append("file", new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname);
    const r = await fetch(`${ML_URL}/predict`, { method: "POST", body: form });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json(data);
    if (Prediction) {
      await Prediction.create({ label: data.prediction.label, confidence: data.prediction.confidence, top3: data.top3 }).catch(() => {});
    }
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: "ML service unavailable. It may be waking up, try again in 30 seconds." });
  }
});

app.get("/api/history", async (_req, res) => {
  if (!Prediction) return res.json({ history: [], note: "Set MONGODB_URI to enable history" });
  res.json({ history: await Prediction.find().sort({ createdAt: -1 }).limit(20).lean() });
});

app.listen(PORT, () => console.log(`AgriBondhu API on :${PORT}, ML at ${ML_URL}`));
