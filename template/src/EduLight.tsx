/* Gaya "Presenter Terang" — diracik dari VIDEO REFRENSI:
   latar putih hangat, judul huruf tebal ramping (Anton) dengan kata aksen merah,
   kartu putih melayang, label kecil "// langkah", badge nomor hitam,
   dan presenter (foto potongan) di bawah yang menunjuk ke konten di atasnya.
   Durasi adegan default = HOOK/INTRO/PT/CTA. Bila props.timing ada (diisi otomatis oleh sinkron.py dari
   durasi voice over tiap bagian), tiap adegan mengikuti panjang narasinya sendiri → suara & gambar selalu sinkron. */
import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig, staticFile, Easing, CalculateMetadataFunction, Img } from "remotion";
import { Icon, EduProps } from "./Edu";

export type Timing = { hook: number; intro: number; points: number[]; cta: number };
export type EduLightProps = EduProps & { people?: string[]; ctaPerson?: string; timing?: Timing };

const HOOK = 75, INTRO = 60, PT = 120, CTA = 105;
const timingOf = (p: EduLightProps): Timing => {
  const t = p.timing;
  return { hook: t?.hook ?? HOOK, intro: t?.intro ?? INTRO, points: p.points.map((_, i) => t?.points?.[i] ?? PT), cta: t?.cta ?? CTA };
};
export const calcMetaLight: CalculateMetadataFunction<EduLightProps> = ({ props }) => {
  const t = timingOf(props);
  return { durationInFrames: t.hook + t.intro + t.points.reduce((a, b) => a + b, 0) + t.cta };
};

const RED = "#E4002B", INK = "#141414", GREY = "#6B6B6B", BG = "#EEEDE9", CARD = "#FFFFFF";
const DEFAULT_PEOPLE = ["ref/presenter-tunjuk-1.png", "ref/presenter-tunjuk-3.png", "ref/presenter-tunjuk-2.png"];
const DEFAULT_CTA = "ref/presenter-jempol.png";
const src = (p: string) => (/^https?:/.test(p) ? p : staticFile(p));

const fontCss = `
@font-face{font-family:Anton;src:url(${staticFile("fonts/anton-latin-400-normal.woff2")}) format("woff2");}
@font-face{font-family:Pop;font-weight:500;src:url(${staticFile("fonts/poppins-latin-500-normal.woff2")}) format("woff2");}
@font-face{font-family:Pop;font-weight:600;src:url(${staticFile("fonts/poppins-latin-600-normal.woff2")}) format("woff2");}
@font-face{font-family:Pop;font-weight:700;src:url(${staticFile("fonts/poppins-latin-700-normal.woff2")}) format("woff2");}
@font-face{font-family:Pop;font-weight:800;src:url(${staticFile("fonts/poppins-latin-800-normal.woff2")}) format("woff2");}
@font-face{font-family:Pop;font-weight:400;font-style:italic;src:url(${staticFile("fonts/poppins-latin-400-italic.woff2")}) format("woff2");}`;

const useSpr = (delay = 0, damping = 15, mass = 0.6) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - delay, fps, config: { damping, mass } }); };
const exitOf = (f: number, len: number) => interpolate(f, [len - 10, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });

/* judul: kata terakhir (atau kata bertanda *) berwarna merah */
const Headline: React.FC<{ text: string; size: number; delay?: number; color?: string }> = ({ text, size, delay = 0, color = INK }) => {
  const words = text.split(" ");
  const starred = words.findIndex(w => w.startsWith("*"));
  const accent = starred >= 0 ? starred : words.length - 1;
  return (
    <div style={{ fontFamily: "Anton", fontSize: size, lineHeight: 1.02, textTransform: "uppercase", color, letterSpacing: 0.5 }}>
      {words.map((w, k) => {
        const s = useSpr(delay + k * 3, 14);
        return <span key={k} style={{ display: "inline-block", marginRight: size * 0.22, color: k === accent ? RED : color, transform: `translateY(${(1 - s) * 40}px)`, opacity: s }}>{w.replace(/^\*/, "")}</span>;
      })}
    </div>
  );
};

const Label: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const s = useSpr(delay, 18);
  return <div style={{ fontFamily: "Pop", fontWeight: 500, fontSize: 34, color: GREY, letterSpacing: 1, opacity: s, transform: `translateX(${(1 - s) * -30}px)` }}>// {text}</div>;
};

const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,.07) 2px, transparent 2px)", backgroundSize: "44px 44px", backgroundPosition: `0 ${-(f * 0.6) % 44}px`, maskImage: "linear-gradient(180deg, black, transparent 70%)", WebkitMaskImage: "linear-gradient(180deg, black, transparent 70%)" }} />
      <div style={{ position: "absolute", left: -300, top: -300, width: 1100, height: 1100, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,.9), transparent 65%)" }} />
      <div style={{ position: "absolute", right: -380, bottom: 200, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(228,0,43,.07), transparent 65%)" }} />
    </AbsoluteFill>
  );
};

const TopBar: React.FC<{ topic: string; total: number }> = ({ topic, total }) => {
  const f = useCurrentFrame();
  return (<>
    <div style={{ position: "absolute", top: 0, left: 0, height: 9, width: `${(f / total) * 100}%`, background: RED }} />
    <div style={{ position: "absolute", top: 150, left: 80, right: 150, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "Pop", fontWeight: 700, fontSize: 28, letterSpacing: 3, color: INK }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 16, height: 16, borderRadius: 8, background: RED }} />EDUKASI OTOMOTIF</div>
      <div style={{ background: INK, color: "#fff", padding: "8px 20px", borderRadius: 10, fontSize: 24 }}>{topic}</div>
    </div>
  </>);
};

/* presenter di bawah layar */
const Person: React.FC<{ img: string; len: number; height?: number; x?: number }> = ({ img, len, height = 980, x = 0 }) => {
  const f = useCurrentFrame();
  const s = useSpr(2, 16, 0.8);
  const bob = Math.sin(f / 14) * 5;
  const ex = exitOf(f, len);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: -10, display: "flex", justifyContent: "center", transform: `translate(${x}px, ${(1 - s) * 260 + bob + ex * 120}px)`, opacity: 1 - ex * 0.6 }}>
      <Img src={src(img)} style={{ height, width: "auto", filter: "drop-shadow(0 30px 40px rgba(0,0,0,.18))" }} />
    </div>
  );
};

const Card: React.FC<{ children: React.ReactNode; delay?: number; rot?: number }> = ({ children, delay = 0, rot = 0 }) => {
  const s = useSpr(delay, 13);
  return (
    <div style={{ background: CARD, borderRadius: 36, padding: "38px 40px", boxShadow: "0 30px 70px rgba(0,0,0,.12), 0 4px 12px rgba(0,0,0,.06)", border: "1px solid rgba(0,0,0,.05)", opacity: s, transform: `translateY(${(1 - s) * 90}px) scale(${0.92 + s * 0.08}) rotate(${(1 - s) * rot}deg)` }}>{children}</div>
  );
};

/* ---------- adegan ---------- */
const Hook: React.FC<{ lines: string[]; accent: number; person: string; len: number }> = ({ lines, accent, person, len }) => {
  const f = useCurrentFrame();
  const ex = exitOf(f, len);
  const stamp = useSpr(lines.length * 5 + 6, 9, 0.7);
  return (
    <AbsoluteFill>
      <Person img={person} len={len} height={900} x={-60} />
      <div style={{ position: "absolute", top: 260, left: 80, right: 120, opacity: 1 - ex }}>
        <Label text="cek dulu" />
        <div style={{ marginTop: 18 }}>
          {lines.map((l, i) => {
            const s = useSpr(i * 5, 13);
            if (i === accent) return (
              <div key={i} style={{ display: "inline-block", margin: "18px 0 10px", fontFamily: "Anton", fontSize: l.length > 12 ? 118 : 140, whiteSpace: "nowrap", lineHeight: 1, textTransform: "uppercase", color: RED, border: `9px solid ${RED}`, borderRadius: 16, padding: "6px 26px 12px", background: "rgba(255,255,255,.75)", transform: `rotate(${-4 + (1 - stamp) * -8}deg) scale(${0.6 + stamp * 0.4})`, opacity: stamp }}>{l}</div>
            );
            return <div key={i} style={{ fontFamily: "Anton", fontSize: 140, lineHeight: 1.02, textTransform: "uppercase", color: INK, transform: `translateY(${(1 - s) * 60}px)`, opacity: s }}>{l}</div>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Intro: React.FC<{ text: string; count: number; person: string; len: number }> = ({ text, count, person, len }) => {
  const f = useCurrentFrame();
  const ex = exitOf(f, len);
  const s = useSpr(0, 12);
  return (
    <AbsoluteFill>
      <Person img={person} len={len} height={880} x={40} />
      <div style={{ position: "absolute", top: 260, left: 80, right: 120, opacity: 1 - ex }}>
        <Label text="yang perlu kamu tahu" />
        <div style={{ display: "flex", alignItems: "flex-end", gap: 30, marginTop: 10 }}>
          <div style={{ fontFamily: "Anton", fontSize: 300, lineHeight: 0.95, color: RED, transform: `scale(${0.5 + s * 0.5})`, transformOrigin: "left bottom", opacity: s }}>{count}</div>
          <div style={{ fontFamily: "Anton", fontSize: 110, lineHeight: 1, color: INK, textTransform: "uppercase", paddingBottom: 18, opacity: s }}>poin<br />penting</div>
        </div>
        <div style={{ marginTop: 34 }}><Card delay={10}><div style={{ fontFamily: "Pop", fontWeight: 600, fontSize: 50, lineHeight: 1.3, color: INK }}>{text}</div></Card></div>
      </div>
    </AbsoluteFill>
  );
};

const PointScene: React.FC<{ p: EduProps["points"][number]; i: number; n: number; person: string; len: number }> = ({ p, i, n, person, len }) => {
  const f = useCurrentFrame();
  const ex = exitOf(f, len);
  const b = useSpr(8, 10, 0.7);
  const size = p.title.length > 24 ? 100 : p.title.length > 16 ? 116 : 130;
  return (
    <AbsoluteFill>
      <Person img={person} len={len} height={940} x={i % 2 ? 70 : -70} />
      <div style={{ position: "absolute", top: 260, left: 80, right: 150, opacity: 1 - ex, transform: `translateY(${-ex * 40}px)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Label text={`poin ${i + 1} dari ${n}`} />
          <div style={{ width: 104, height: 104, borderRadius: 18, background: INK, color: "#fff", display: "grid", placeItems: "center", fontFamily: "Anton", fontSize: 70, transform: `scale(${b}) rotate(${(1 - b) * 30}deg)` }}>{i + 1}</div>
        </div>
        <div style={{ marginTop: 16 }}><Headline text={p.title} size={size} delay={4} /></div>
        <div style={{ marginTop: 36 }}>
          <Card delay={16} rot={-3}>
            <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
              <div style={{ width: 128, height: 128, flex: "none", borderRadius: 30, background: RED, display: "grid", placeItems: "center", boxShadow: "0 14px 30px rgba(228,0,43,.35)" }}><Icon name={p.icon} size={96} /></div>
              <div style={{ fontFamily: "Pop", fontWeight: 500, fontSize: 46, lineHeight: 1.34, color: "#2A2A2A" }}>{p.desc}</div>
            </div>
          </Card>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ cta: string; sub: string; handle: string; person: string; len: number }> = ({ cta, sub, handle, person, len }) => {
  const f = useCurrentFrame();
  const s2 = useSpr(16, 11);
  const pulse = 1 + Math.sin(f / 6) * 0.03;
  return (
    <AbsoluteFill>
      <Person img={person} len={len + 30} height={980} />
      <div style={{ position: "absolute", top: 260, left: 80, right: 120 }}>
        <Label text="simpan & share" />
        <div style={{ marginTop: 14 }}><Headline text={cta} size={cta.length > 26 ? 104 : 124} /></div>
        <div style={{ marginTop: 36, display: "inline-block", fontFamily: "Pop", fontWeight: 700, fontSize: 46, color: "#fff", background: RED, padding: "22px 44px", borderRadius: 999, boxShadow: "0 18px 40px rgba(228,0,43,.35)", transform: `scale(${s2 * pulse})`, transformOrigin: "left center" }}>{sub}</div>
        <div style={{ marginTop: 26, fontFamily: "Pop", fontWeight: 600, fontSize: 36, color: GREY, opacity: s2 }}>Follow {handle}</div>
      </div>
    </AbsoluteFill>
  );
};

/* transisi: panel merah tipis menyapu dari kanan */
const Sweep: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 12], [110, -110], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return <div style={{ position: "absolute", top: 0, bottom: 0, width: 420, left: `${x + 50}%`, background: RED, transform: "skewX(-12deg)", boxShadow: "-60px 0 0 rgba(20,20,20,.9)" }} />;
};

export const EduLight: React.FC<EduLightProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const n = props.points.length;
  const t = timingOf(props);
  const people = props.people && props.people.length ? props.people : DEFAULT_PEOPLE;
  const pick = (k: number) => people[k % people.length];
  const ptStart = t.hook + t.intro;
  const ptFrom = t.points.map((_, i) => ptStart + t.points.slice(0, i).reduce((a, b) => a + b, 0));
  const ctaFrom = ptStart + t.points.reduce((a, b) => a + b, 0);
  const cuts = [t.hook, ptStart, ...ptFrom.slice(1), ctaFrom];
  return (
    <AbsoluteFill style={{ fontFamily: "Pop" }}>
      <style>{fontCss}</style>
      <Background />
      <Sequence durationInFrames={t.hook}><Hook lines={props.hookLines} accent={props.hookAccent ?? 1} person={pick(0)} len={t.hook} /></Sequence>
      <Sequence from={t.hook} durationInFrames={t.intro}><Intro text={props.intro} count={n} person={pick(1)} len={t.intro} /></Sequence>
      {props.points.map((p, i) => <Sequence key={i} from={ptFrom[i]} durationInFrames={t.points[i]}><PointScene p={p} i={i} n={n} person={pick(i + 2)} len={t.points[i]} /></Sequence>)}
      <Sequence from={ctaFrom}><Cta cta={props.cta} sub={props.ctaSub} handle={props.handle} person={props.ctaPerson || DEFAULT_CTA} len={t.cta} /></Sequence>
      {cuts.map((c, i) => <Sequence key={"s" + i} from={c - 6} durationInFrames={13}><Sweep /></Sequence>)}
      <TopBar topic={props.topic} total={durationInFrames} />
    </AbsoluteFill>
  );
};
