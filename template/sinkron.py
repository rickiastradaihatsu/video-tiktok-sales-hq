# Voice over SINKRON per adegan.
# Pemakaian (dari root repo): python3 template/sinkron.py /tmp/job<N>.json
#   audio_url boleh URL atau path file lokal (mis. hasil workflow "Voice over Dimas": videos/<tgl>/vo/v<N>_<key>.mp4).
#   python3 template/sinkron.py --blank videos/_sil/blank20.mp4  → buat video kosong 20 dtk (sekali saja).
#
# Isi job:
# {"props": {...props EduLight tanpa timing...},
#  "segments": [{"key":"hook","text":"...","audio_url":"..."}, {"key":"intro",...},
#               {"key":"p1",...}, {"key":"p2",...}, {"key":"p3",...}, {"key":"p4",...}, {"key":"cta",...}],
#  "out": "videos/<YYYY-MM-DD>/v<N>.mp4", "seed": 123}
#
# Cara kerja: tiap bagian narasi punya audio sendiri → diunduh, sunyi di ujung dipotong,
# ditranskrip (faster-whisper) untuk membuang kata yang bukan naskah di depan/belakang,
# lalu panjang tiap adegan video DIATUR dari panjang narasinya. Narasi diletakkan tepat di awal
# adegannya, jadi suara & gambar selalu sinkron. Laporan ditulis ke <out tanpa .mp4>.json.
import json, math, os, re, subprocess, sys, urllib.request, difflib
import numpy as np
from scipy.io import wavfile

FPS = 30
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
MIN = {"hook": 60, "intro": 45, "p": 90, "cta": 90}   # frame minimum tiap adegan
LEAD = {"hook": 0.15}                                 # jeda sebelum narasi mulai (detik)
LEAD_DEF = 0.22
GAP = 0.30                                            # jeda setelah narasi sebelum adegan berganti
GAP_CTA = 1.0

def sh(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

def norm(t):
    t = t.lower().replace("-", " ")
    t = re.sub(r"[^0-9a-zà-ÿ ]", " ", t)
    return [w for w in t.split() if w]

def load(url, tmp):
    raw = tmp + ".bin"
    if not re.match(r"https?://", url):
        sh("cp", url, raw); url = None
    if url:
      req = urllib.request.Request(url, headers={"User-Agent": "dimas-bot"})
      with urllib.request.urlopen(req, timeout=120) as r, open(raw, "wb") as f:
        f.write(r.read())
    wav = tmp + ".wav"
    sh("ffmpeg", "-y", "-i", raw, "-ac", "1", "-ar", str(SR), wav)
    sr, x = wavfile.read(wav)
    x = x.astype(np.float32) / (32768.0 if x.dtype == np.int16 else 1.0)
    return x, wav

def trim_silence(x, thr=0.02, pad=0.04):
    a = np.abs(x)
    win = int(0.01 * SR)
    env = np.convolve(a, np.ones(win) / win, mode="same")
    idx = np.where(env > 0.05 * env.max())[0] if env.max() > 0 else []
    if len(idx) == 0:
        return x
    s = max(0, idx[0] - int(pad * SR)); e = min(len(x), idx[-1] + int(pad * SR))
    return x[s:e]

_model = None
def whisper():
    global _model
    if _model is None:
        try:
            from faster_whisper import WhisperModel
            _model = WhisperModel(os.environ.get("WHISPER_MODEL", "small"), device="cpu", compute_type="int8")
        except Exception as e:
            print("whisper tidak tersedia:", e); _model = False
    return _model

def sim(a, b):
    return difflib.SequenceMatcher(None, " ".join(a), " ".join(b)).ratio()

def align(x, text, tmp):
    """Buang kata di depan/belakang yang bukan naskah. Hasil: (audio, transkrip, skor_kemiripan, dipotong_depan_detik)."""
    m = whisper()
    exp = norm(text)
    if not m:
        return x, None, None, 0.0
    p = tmp + "_a.wav"; wavfile.write(p, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    segs, _ = m.transcribe(p, language="id", word_timestamps=True, beam_size=5, vad_filter=False,
                           initial_prompt=text)
    words = []
    for s in segs:
        for w in (s.words or []):
            for t in norm(w.word):
                words.append((t, w.start, w.end))
    if not words:
        return x, "", 0.0, 0.0
    toks = [w[0] for w in words]
    head = exp[:2]; tail = exp[-2:]
    # awal naskah: posisi pertama yang cocok dengan 2 kata pertama naskah
    k0 = 0
    for k in range(0, min(len(toks), 15)):
        if sim(toks[k:k + len(head)], head) >= 0.75:
            k0 = k; break
    # akhir naskah: posisi terakhir yang cocok dengan 2 kata terakhir
    k1 = len(toks) - 1
    for k in range(len(toks) - 1, k0, -1):
        if sim(toks[max(k0, k - len(tail) + 1):k + 1], tail) >= 0.75:
            k1 = k; break
    cut0 = 0.0
    s_i, e_i = 0, len(x)
    if k0 > 0:
        cut0 = max(0.0, words[k0][1] - 0.06); s_i = int(cut0 * SR)
    if k1 < len(toks) - 1:
        e_i = min(len(x), int((words[k1][2] + 0.15) * SR))
    kept = toks[k0:k1 + 1]
    return x[s_i:e_i], " ".join(toks), sim(kept, exp), cut0

def main(job_path):
    job = json.load(open(job_path))
    props = job["props"]; segs = job["segments"]; out = job["out"]
    n = len(props["points"])
    keys = ["hook", "intro"] + [f"p{i+1}" for i in range(n)] + ["cta"]
    by = {s["key"]: s for s in segs}
    missing = [k for k in keys if k not in by]
    if missing:
        raise SystemExit(f"segmen hilang: {missing}")
    tmpd = "/tmp/sinkron"; os.makedirs(tmpd, exist_ok=True)
    rep = []; audio = {}; frames = {}
    for k in keys:
        s = by[k]
        x, _ = load(s["audio_url"], f"{tmpd}/{k}")
        x = trim_silence(x)
        x, tr, sc, cut0 = align(x, s["text"], f"{tmpd}/{k}")
        x = trim_silence(x)
        dur = len(x) / SR
        nw = len(norm(s["text"]))
        rate = nw / dur if dur > 0 else 0
        # cek: transkrip cocok dengan naskah, dan kecepatan bicara wajar (tanda tidak ada kata tambahan)
        ok_rate = 1.4 <= rate <= 4.5
        ok_sim = (sc is None) or (sc >= 0.70)
        ok = bool(ok_rate and ok_sim and dur > 0.3)
        lead = LEAD.get(k, LEAD_DEF)
        gap = GAP_CTA if k == "cta" else GAP
        mn = MIN["p"] if k.startswith("p") else MIN[k]
        frames[k] = max(mn, math.ceil((lead + dur + gap) * FPS))
        audio[k] = (x, lead)
        rep.append({"key": k, "naskah": s["text"], "transkrip": tr, "kemiripan": None if sc is None else round(sc, 3),
                    "dipotongDepan": round(cut0, 2), "detik": round(dur, 2), "kataPerDetik": round(rate, 2),
                    "frame": frames[k], "ok": ok})
        print(k, rep[-1])
    timing = {"hook": frames["hook"], "intro": frames["intro"], "points": [frames[f"p{i+1}"] for i in range(n)], "cta": frames["cta"]}
    props = dict(props); props["timing"] = timing; props.setdefault("comp", "EduLight")
    total = sum(frames.values()); D = total / FPS
    starts = {}; acc = 0
    for k in keys:
        starts[k] = acc; acc += frames[k]
    pj = f"{tmpd}/props.json"; json.dump(props, open(pj, "w"))
    # 1) render gambar
    raw = f"{tmpd}/raw.mp4"
    subprocess.run(["node", "render.mjs", pj, raw], cwd=HERE, check=True)
    # 2) musik orisinal dengan titik potong = pergantian adegan
    cuts = ",".join(f"{starts[k]/FPS:.3f}" for k in keys[1:])
    mus = f"{tmpd}/music.wav"
    subprocess.run(["python3", os.path.join(HERE, "gen_audio.py"), f"{D:.3f}", mus, cuts, str(job.get("seed", 7))], check=True)
    # 3) jalur narasi: tiap bagian ditaruh tepat di awal adegannya
    vo = np.zeros(int(D * SR) + SR, dtype=np.float32)
    for k in keys:
        x, lead = audio[k]
        i = int((starts[k] / FPS + lead) * SR)
        vo[i:i + len(x)] += x[: max(0, len(vo) - i)]
    pk = np.max(np.abs(vo)) or 1.0
    vo = vo / pk * 0.89
    vop = f"{tmpd}/vo.wav"; wavfile.write(vop, SR, (vo * 32767).astype(np.int16))
    # 4) gabung: musik turun otomatis saat narasi bicara
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-i", raw, "-i", mus, "-i", vop, "-filter_complex",
                    "[2:a]aformat=channel_layouts=stereo,aresample=48000,volume=1.6,asplit=2[vo][sc];"
                    "[1:a]aresample=48000,volume=0.9[mu];[mu][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];"
                    f"[duck][vo]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95,apad=whole_dur={D:.3f},atrim=0:{D:.3f}[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", out], check=True)
    cek = audit(out, keys, starts, frames, audio, by, D, tmpd)
    allok = all(r["ok"] for r in rep) and cek["ok"]
    report = {"ok": allok, "durasi": round(D, 2), "timing": timing, "segmen": rep, "cekAkhir": cek,
              "perluDiulang": [r["key"] for r in rep if not r["ok"]] + [k for k in cek.get("adeganBermasalah", []) if k not in [r["key"] for r in rep if not r["ok"]]]}
    json.dump(report, open(out[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
    json.dump(props, open(out[:-4] + "_props.json", "w"), ensure_ascii=False, indent=1)
    print("SELESAI", out, "ok" if allok else "PERLU DICEK", report["perluDiulang"])

def probe(path, stream):
    """Durasi stream (detik). Video dihitung dari jumlah frame, karena kolom duration kadang kosong."""
    ent = "stream=nb_frames,duration" if stream.startswith("v") else "stream=duration"
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", stream, "-count_frames" if stream.startswith("v") else "-hide_banner",
                        "-show_entries", ent if not stream.startswith("v") else "stream=nb_read_frames", "-of", "csv=p=0", path],
                       capture_output=True, text=True).stdout.strip().splitlines()
    try:
        v = float(r[0].split(",")[0])
        return v / FPS if stream.startswith("v") else v
    except Exception:
        return None

def audit(out, keys, starts, frames, audio, by, D, tmpd):
    """Cek akhir pada file JADI: durasi gambar = suara, tiap narasi mulai & selesai di dalam adegannya,
    (bila whisper ada) kata-kata yang terdengar di tiap adegan = naskah adegan itu,
    dan lembar cek <out>_cek.png berisi 1 frame per adegan (urut: hook, intro, p1..p4, cta) untuk dilihat."""
    masalah = []; catatan = []
    vd, ad = probe(out, "v:0"), probe(out, "a:0")
    if vd is None or ad is None:
        masalah.append("file"); catatan.append("stream video/audio tidak terbaca")
    else:
        if abs(vd - D) > 0.15: masalah.append("file"); catatan.append(f"durasi video {vd:.2f} != {D:.2f}")
        if abs(ad - vd) > 0.25: masalah.append("file"); catatan.append(f"durasi audio {ad:.2f} != video {vd:.2f}")
    posisi = []
    for k in keys:
        x, lead = audio[k]
        s0 = starts[k] / FPS; s1 = (starts[k] + frames[k]) / FPS
        mulai = s0 + lead; selesai = mulai + len(x) / SR
        okp = (s0 <= mulai <= s0 + 0.5) and (selesai <= s1 - 0.1)
        posisi.append({"key": k, "adegan": [round(s0, 2), round(s1, 2)], "narasi": [round(mulai, 2), round(selesai, 2)], "ok": okp})
        if not okp: masalah.append(k)
    # transkrip file jadi per adegan
    dengar = None
    m = whisper()
    if m:
        wav = f"{tmpd}/final16k.wav"
        sh("ffmpeg", "-y", "-i", out, "-ac", "1", "-ar", "16000", wav)
        segs, _ = m.transcribe(wav, language="id", word_timestamps=True, beam_size=5)
        words = [(t, w.start) for sg in segs for w in (sg.words or []) for t in norm(w.word)]
        dengar = []
        for k in keys:
            s0 = starts[k] / FPS; s1 = (starts[k] + frames[k]) / FPS
            got = [t for t, st in words if s0 <= st < s1]
            sc = sim(got, norm(by[k]["text"]))
            dengar.append({"key": k, "terdengar": " ".join(got), "kemiripan": round(sc, 3), "ok": sc >= 0.65})
            if sc < 0.65: masalah.append(k)
    # lembar cek: frame di tengah narasi tiap adegan
    sel = "+".join(f"eq(n\\,{int(starts[k] + min(frames[k] - 5, (audio[k][1] + len(audio[k][0]) / SR / 2) * FPS))})" for k in keys)
    sheet = out[:-4] + "_cek.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-vf", f"select='{sel}',scale=300:-1,tile={len(keys)}x1",
                    "-frames:v", "1", "-vsync", "0", sheet], check=False)
    masalah = sorted(set(masalah), key=lambda k: keys.index(k) if k in keys else -1)
    return {"ok": not masalah, "adeganBermasalah": [k for k in masalah if k in keys], "catatan": catatan,
            "posisi": posisi, "terdengarPerAdegan": dengar, "lembarCek": sheet, "videoDetik": vd, "audioDetik": ad}

def blank(path, sec=20):
    """Video hitam tanpa suara, dipakai workflow "Voice over Dimas" sebagai wadah untuk mengunduh audio tiap bagian."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sh("ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=black:s=64x64:r=30:d={sec}", "-c:v", "libx264", "-pix_fmt", "yuv420p", path)

if __name__ == "__main__":
    if sys.argv[1] == "--blank":
        blank(sys.argv[2])
    else:
        main(sys.argv[1])
