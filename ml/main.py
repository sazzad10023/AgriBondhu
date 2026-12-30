import io, json, os
from pathlib import Path
import numpy as np
from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from ai_edge_litert.interpreter import Interpreter

BASE = Path(__file__).parent
CLASSES = json.loads((BASE / "model" / "class_names.json").read_text())
INFO = json.loads((BASE / "model" / "model_info.json").read_text())
_model = BASE / "model" / "agribondhu_EfficientNetB3_fp16.tflite"
if not _model.exists():  # reassemble split parts (GitHub connector file-size limit)
    import base64 as _b64
    _model.write_bytes(_b64.b64decode("".join(p.read_text() for p in sorted((BASE / "model").glob("modelpart-*.b64")))))
interp = Interpreter(model_path=str(_model))
interp.allocate_tensors()
IN = interp.get_input_details()[0]["index"]
OUT = interp.get_output_details()[0]["index"]

app = FastAPI(title="AgriBondhu ML Service")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health():
    return {"status": "ok", "model": INFO["best_model"], "classes": CLASSES,
            "test_accuracy": INFO["test_accuracy"]}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    data = await file.read()
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(413, "Image too large (max 10MB)")
    try:
        img = Image.open(io.BytesIO(data)).convert("RGB").resize((300, 300), Image.BILINEAR)
    except Exception:
        raise HTTPException(400, "Invalid image file")
    x = np.asarray(img, dtype=np.float32)[None, ...]  # raw 0-255, normalisation inside model
    interp.set_tensor(IN, x)
    interp.invoke()
    probs = interp.get_tensor(OUT)[0]
    order = np.argsort(probs)[::-1]
    results = [{"label": CLASSES[i], "confidence": round(float(probs[i]) * 100, 2)} for i in order]
    return {"prediction": results[0], "top3": results[:3], "all": results}
