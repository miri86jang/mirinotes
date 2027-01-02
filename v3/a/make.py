"""🎧 회사 모드 소리 파일 만들기 (v3/a/<번호표>.mp3 + index.js)
TENSE·LISTEN 문장이나 이야기 첫 문장을 고쳤을 때 다시 돌린다. 이미 있는 파일은 그대로 두고 새 글만 만들고, 안 쓰는 파일은 지운다.
  1) v3 페이지에서 V2.v3w.voices() 결과를 list.json으로 저장
  2) pip install sherpa-onnx kokoro-onnx soundfile / ffmpeg
  3) python3 make.py list.json <모델 폴더>
     모델 폴더 = st/ (k2-fsa/sherpa-onnx 릴리스 tts-models의 sherpa-onnx-supertonic-3-tts-int8-2026-05-11)
               + kokoro-v1.0.onnx, voices-v1.0.bin (thewh1teagle/kokoro-onnx 릴리스 model-files-v1.0)
한국어 = Supertonic 3 (0번 목소리), 영어 = Kokoro af_sarah (v3/q 질문 음성과 같은 목소리)"""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf

here = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(sys.argv[1])); M = sys.argv[2].rstrip("/") + "/"
SAY = {"Airbnb": "Air B and B", "Goseong": "Go-sung"}   # 영어 목소리가 잘못 읽는 말 → 소리 나는 대로
ko = en = None

def korean(t):
    global ko
    import sherpa_onnx as s
    if ko is None:
        q = M + "st/"; c = s.OfflineTtsSupertonicModelConfig(q + "duration_predictor.int8.onnx", q + "text_encoder.int8.onnx", q + "vector_estimator.int8.onnx", q + "vocoder.int8.onnx", q + "tts.json", q + "unicode_indexer.bin", q + "voice.bin")
        ko = s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=c, num_threads=2)))
    g = s.GenerationConfig(); g.sid = 0; g.num_steps = 10; g.speed = 1.1; g.extra = {"lang": "ko"}
    a = ko.generate(t, g); return np.array(a.samples, dtype=np.float32), a.sample_rate

def english(t):
    global en
    from kokoro_onnx import Kokoro
    if en is None: en = Kokoro(M + "kokoro-v1.0.onnx", M + "voices-v1.0.bin")
    for k, x in SAY.items(): t = t.replace(k, x)
    return en.create(t, voice="af_sarah", speed=1.0, lang="en-us")

def trim(a, sr):   # 앞뒤 무음은 0.08초만 남김 (쉬는 시간은 페이지가 따로 넣음)
    k = np.where(np.abs(a) > 0.01 * max(1e-6, np.abs(a).max()))[0]; p = int(sr * 0.08); return a[max(0, k[0] - p):k[-1] + p]

def loud(f):   # 지금 크기(LUFS) → 카드의 Gemini 음성과 비슷한 -16에 맞춤 (loudnorm은 짧은 문장에서 작게 나옴)
    r = subprocess.run(["ffmpeg", "-i", f, "-af", "apad=pad_dur=1,ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([x for x in r.splitlines() if " I: " in x][-1].split()[1])

for h, v in L.items():
    out = f"{here}/{h}.mp3"
    if os.path.exists(out): continue
    a, sr = (korean if v["lang"] == "k" else english)(v["text"]); a = trim(np.asarray(a), sr)
    with tempfile.NamedTemporaryFile(suffix=".wav") as w:
        sf.write(w.name, a, sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w.name, "-af", f"volume={-16 - loud(w.name):.2f}dB,alimiter=limit=0.89:level=disabled", "-ar", "24000", "-ac", "1", "-b:a", "48k", out], check=True)
for f in os.listdir(here):
    if f.endswith(".mp3") and f[:-4] not in L: os.remove(f"{here}/{f}")
open(f"{here}/index.js", "w").write("/* 🎧 회사 모드 소리 파일 번호표 (make.py가 만듦). 번호표 = k(한국어)·e(영어) + 글의 해시 → 글을 고치면 이 파일은 안 쓰임 */\nwindow.V3LA = " + json.dumps({h: 1 for h in L}, separators=(",", ":")) + ";\n")
print(len(L), "개")
