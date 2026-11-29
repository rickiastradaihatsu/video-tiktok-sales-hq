import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, CalculateMetadataFunction } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";

export type Scene = { at: number; lines: string[]; img?: string; big?: number };
export type DProps = { style: 1 | 2 | 3; audio: string; dur: number; scenes: Scene[]; note?: string };
export const dMeta: CalculateMetadataFunction<DProps> = ({ props }) => ({ durationInFrames: Math.ceil(props.dur * 30) });

const fontCss = `@font-face{font-family:IDB;src:url(${staticFile("InterDisplay-Black.otf")});}
@font-face{font-family:IDX;src:url(${staticFile("InterDisplay-ExtraBold.otf")});}
@font-face{font-family:IDM;src:url(${staticFile("InterDisplay-Medium.otf")});}`;
const RED = "#E4002B";
const spr = (f: number, fps: number, d = 0, damping = 13) => spring({ frame: f - d, fps, config: { damping, mass: 0.6 } });

const useLevel = (audio: string) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const data = useAudioData(staticFile(audio));
  if (!data) return { lvl: 0, bars: new Array(32).fill(0) };
  const bars = visualizeAudio({ fps, frame: f, audioData: data, numberOfSamples: 32 });
  const lvl = Math.min(1, bars.slice(0, 8).reduce((a, b) => a + b, 0) * 2.2);
  return { lvl, bars };
};

/* ================= STYLE 1: PROMO BLAST ================= */
const Blast: React.FC<{ s: Scene; i: number; lvl: number }> = ({ s, i, lvl }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", padding: 70 }}>
      {s.img && <Img src={staticFile(s.img)} style={{ position: "absolute", bottom: 250, maxWidth: 900, maxHeight: 640, objectFit: "contain", transform: `translateX(${(1 - spr(f, fps, 6, 15)) * 900}px) scale(${1 + lvl * 0.03})`, filter: "drop-shadow(0 40px 50px rgba(0,0,0,.5))" }} />}
      <div style={{ marginTop: s.img ? -760 : 0 }}>
        {s.lines.map((l, k) => {
          const sp = spr(f, fps, k * 6, 9);
          const hero = k === (s.big ?? 1);
          return <div key={k} style={{ fontFamily: "IDB", fontSize: hero ? (s.img ? 150 : 190) : (s.img ? 80 : 96), lineHeight: 1, whiteSpace: "nowrap", letterSpacing: hero ? -4 : -1, color: hero ? "#fff" : "#FFE3E8", textTransform: "uppercase", transform: `scale(${sp}) rotate(${(1 - sp) * (k % 2 ? 8 : -8)}deg)`, textShadow: hero ? "0 12px 0 #8a0019, 0 30px 60px rgba(0,0,0,.4)" : "0 6px 0 rgba(0,0,0,.25)", margin: "10px 0" }}>{l}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};
const BlastBg: React.FC<{ lvl: number }> = ({ lvl }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #ff2d55 0%, ${RED} 45%, #7a0016 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: "50%", top: "40%", width: 3000, height: 3000, marginLeft: -1500, marginTop: -1500, background: "repeating-conic-gradient(rgba(255,255,255,.10) 0 8deg, transparent 8deg 20deg)", transform: `rotate(${f * 0.6}deg) scale(${1 + lvl * 0.08})` }} />
      {[...Array(14)].map((_, k) => { const y = ((f * (6 + k % 4) + k * 160) % 2300) - 200; return <div key={k} style={{ position: "absolute", left: (k * 137) % 1080, top: y, width: 22, height: 22, background: k % 3 ? "#fff" : "#FFD400", transform: `rotate(${f * 4 + k * 30}deg)`, opacity: .55 }} />; })}
      <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 ${120 + lvl * 160}px rgba(0,0,0,.45)` }} />
    </AbsoluteFill>
  );
};

/* ================= STYLE 2: CLEAN PREMIUM ================= */
const Premium: React.FC<{ s: Scene; i: number }> = ({ s, i }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = spr(f, fps, 0, 20), b = spr(f, fps, 10, 20);
  const isCta = s.img === "logo.png";
  return (
    <AbsoluteFill style={{ padding: "0 90px", justifyContent: "center" }}>
      {s.img && !isCta && <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: a, transform: `translateY(${(1 - a) * 60}px)` }}>
        <div style={{ background: "#fff", borderRadius: 40, padding: 30, boxShadow: "0 40px 90px rgba(20,30,50,.18)", width: 900 }}><Img src={staticFile(s.img)} style={{ width: "100%", height: 520, objectFit: "contain" }} /></div></div>}
      {isCta && <div style={{ display: "flex", justifyContent: "center", marginBottom: 70, opacity: a }}><div style={{ background: "#fff", padding: "34px 50px", borderRadius: 30, boxShadow: "0 30px 70px rgba(20,30,50,.15)" }}><Img src={staticFile("logo.png")} style={{ width: 620 }} /></div></div>}
      <div style={{ marginTop: s.img && !isCta ? 820 : 0, textAlign: isCta ? "center" : "left" }}>
        <div style={{ width: interpolate(a, [0, 1], [0, 140]), height: 10, background: RED, borderRadius: 5, marginBottom: 34, marginLeft: isCta ? "auto" : 0, marginRight: isCta ? "auto" : 0 }} />
        {s.lines.map((l, k) => { const sp = spr(f, fps, 6 + k * 7, 22); return (
          <div key={k} style={{ overflow: "hidden" }}><div style={{ fontFamily: k === 0 ? "IDB" : "IDX", fontSize: k === 0 ? 104 : 70, lineHeight: 1.12, color: k === 0 ? "#0E1726" : (k === 1 ? RED : "#435066"), letterSpacing: k === 0 ? -2 : -0.5, transform: `translateY(${(1 - sp) * 110}%)`, marginBottom: 8 }}>{l}</div></div>); })}
      </div>
      <div style={{ position: "absolute", bottom: 150, left: 90, right: 90, height: 6, background: "#E3E8EF", borderRadius: 3 }}><div style={{ width: `${b * 100}%`, height: "100%", background: RED, borderRadius: 3 }} /></div>
    </AbsoluteFill>
  );
};
const PremiumBg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(170deg,#F7F9FC 0%,#EEF2F7 60%,#FBE9EC 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -300, top: -250, width: 900, height: 900, borderRadius: "50%", border: "2px solid rgba(228,0,43,.15)", transform: `rotate(${f / 3}deg)` }} />
      <div style={{ position: "absolute", left: -380, bottom: -380, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(228,0,43,.10), transparent 70%)", transform: `translateY(${Math.sin(f / 40) * 40}px)` }} />
      <div style={{ position: "absolute", top: 80, left: 90, fontFamily: "IDX", fontSize: 30, letterSpacing: 6, color: "#8A96A8" }}>DAIFEST · DAIHATSU FESTIVAL</div>
    </AbsoluteFill>
  );
};

/* ================= STYLE 3: KINETIC SUBTITLE ================= */
const Kinetic: React.FC<{ s: Scene; i: number; len: number }> = ({ s, i, len }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const words = s.lines.join(" ").split(" ");
  const per = Math.max(4, Math.min(9, Math.floor((len * 0.6) / words.length)));
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 80px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 26px", alignItems: "baseline" }}>
        {words.map((w, k) => {
          const sp = spr(f, fps, k * per, 11);
          const on = f >= k * per;
          const hl = /[0-9]/.test(w) || w === w.toUpperCase() && w.length > 2;
          const fs = w.length > 9 ? 100 : 118;
          return <span key={k} style={{ fontFamily: "IDB", fontSize: fs, whiteSpace: "nowrap", lineHeight: 1.05, letterSpacing: -2, color: hl ? "#111" : "#fff", background: hl ? "#FFD400" : "transparent", padding: hl ? "0 16px" : 0, borderRadius: 14, opacity: on ? 1 : 0, transform: `translateY(${(1 - sp) * 40}px) scale(${0.8 + sp * 0.2})`, display: "inline-block" }}>{w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};
const KineticBg: React.FC<{ bars: number[] }> = ({ bars }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0B0B0F", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,.08) 2px, transparent 2px)", backgroundSize: "44px 44px", backgroundPosition: `0 ${f}px` }} />
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 230, height: 260, display: "flex", alignItems: "flex-end", gap: 10 }}>
        {bars.map((b, k) => <div key={k} style={{ flex: 1, height: `${Math.min(100, 6 + b * 380)}%`, background: k % 2 ? "#FFD400" : RED, borderRadius: 8, opacity: .9 }} />)}
      </div>
      <div style={{ position: "absolute", top: 90, left: 80, right: 80, display: "flex", justifyContent: "space-between", fontFamily: "IDX", fontSize: 32, color: "#fff", letterSpacing: 3 }}>
        <span><span style={{ color: RED }}>●</span> DAIFEST 2026</span><span style={{ opacity: .7 }}>@daihatsumedan_ricki</span></div>
    </AbsoluteFill>
  );
};

/* ================= ROOT ================= */
export const Daifest: React.FC<DProps> = (p) => {
  const { fps, durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  const { lvl, bars } = useLevel(p.audio);
  const starts = p.scenes.map(s => Math.round(s.at * fps));
  return (
    <AbsoluteFill style={{ fontFamily: "IDX" }}>
      <style>{fontCss}</style>
      {p.style === 1 && <BlastBg lvl={lvl} />}
      {p.style === 2 && <PremiumBg />}
      {p.style === 3 && <KineticBg bars={bars} />}
      {p.scenes.map((s, i) => {
        const from = starts[i], to = i + 1 < starts.length ? starts[i + 1] : durationInFrames;
        return <Sequence key={i} from={from} durationInFrames={to - from}>
          {p.style === 1 ? <Blast s={s} i={i} lvl={lvl} /> : p.style === 2 ? <Premium s={s} i={i} /> : <Kinetic s={s} i={i} len={to - from} />}
        </Sequence>;
      })}
      {p.style === 1 && <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: "IDX", fontSize: 34, letterSpacing: 8, color: "#fff" }}>ASTRA DAIHATSU MEDAN SM RAJA</div>}
      {p.note && <div style={{ position: "absolute", bottom: 70, left: 60, right: 60, textAlign: "center", fontFamily: "IDM", fontSize: 26, color: p.style === 2 ? "#8A96A8" : "rgba(255,255,255,.7)" }}>{p.note}</div>}
      <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${(f / durationInFrames) * 100}%`, background: p.style === 3 ? "#FFD400" : (p.style === 2 ? RED : "#fff") }} />
      <Audio src={staticFile(p.audio)} />
    </AbsoluteFill>
  );
};
