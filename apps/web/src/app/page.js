"use client";
import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const CLASSES = ["Bacterial Leaf Blight","Blast","Brown spot","Healthy","Leaf smut","Rice Hispa","Rice Tungro","Sheath blight"];
const TIPS = {
  "Bacterial Leaf Blight": "Remove infected leaves, avoid excess nitrogen fertilizer, ensure proper drainage, and consider copper-based bactericide. Use resistant varieties next season.",
  "Blast": "Avoid excess nitrogen, keep field water level steady, remove infected plants, and apply tricyclazole-based fungicide as advised by local agriculture office.",
  "Brown spot": "Improve soil nutrition (especially potassium and silicon), use clean certified seeds, and apply recommended fungicide if infection spreads.",
  "Healthy": "Your rice leaf looks healthy. Keep monitoring weekly and maintain balanced fertilizer and water management.",
  "Leaf smut": "Remove and destroy infected leaves, avoid excess nitrogen, and use clean seeds. Fungicide seed treatment helps next season.",
  "Rice Hispa": "Clip and destroy damaged leaf tips, avoid excess nitrogen, and consult local agriculture office for recommended insecticide if infestation is severe.",
  "Rice Tungro": "Remove infected plants immediately to stop virus spread, control green leafhopper vectors, and plant resistant varieties next season.",
  "Sheath blight": "Reduce plant density, avoid excess nitrogen, drain field periodically, and apply recommended fungicide (e.g. validamycin) if needed.",
};

export default function Home() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function pick(e) {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f); setResult(null); setError("");
    setPreview(URL.createObjectURL(f));
  }

  async function predict() {
    if (!file) return;
    setLoading(true); setError(""); setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await fetch(`${API}/api/predict`, { method: "POST", body: form });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || data.detail || "Prediction failed");
      setResult(data);
    } catch (e) {
      setError(e.message + " (Free server may take 30-50s to wake up — try again.)");
    } finally { setLoading(false); }
  }

  return (
    <main className="wrap">
      <section className="hero">
        <span className="badge">🌾 EfficientNetB3 · 91.1% test accuracy</span>
        <h1>AgriBondhu</h1>
        <p>Upload a rice leaf photo — AI will detect the disease and suggest what to do.</p>
        <div className="classes">{CLASSES.map(c => <span key={c}>{c}</span>)}</div>
      </section>

      <section className="card">
        <label className="drop">
          <input type="file" accept="image/*" hidden onChange={pick} />
          {preview ? <img className="preview" src={preview} alt="Rice leaf preview" />
                   : <div><div style={{fontSize:44}}>🍃</div><b>Click to upload rice leaf photo</b><div>JPG / PNG, max 10MB</div></div>}
        </label>
        <button onClick={predict} disabled={!file || loading}>
          {loading ? "Analyzing leaf..." : "Detect Disease"}
        </button>
        {error && <div className="err">{error}</div>}
      </section>

      {result && (
        <section className="card result">
          <div>Prediction</div>
          <h2>{result.prediction.label}</h2>
          <div className="conf">{result.prediction.confidence}% confident</div>
          <div style={{marginTop:24}}>
            {result.top3.map(t => (
              <div className="bar-row" key={t.label}>
                <span>{t.label}</span>
                <div className="bar"><i style={{width: `${t.confidence}%`}} /></div>
                <b>{t.confidence}%</b>
              </div>
            ))}
          </div>
          <div className="tip"><b>💡 Recommendation:</b> {TIPS[result.prediction.label]}</div>
        </section>
      )}
      <footer>AgriBondhu — AI for Bangladeshi farmers · Model: EfficientNetB3 (TFLite) · MERN + FastAPI</footer>
    </main>
  );
}
