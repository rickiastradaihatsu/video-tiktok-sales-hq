import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig, staticFile, Easing, CalculateMetadataFunction, Img } from "remotion";

export type Point = { icon: string; title: string; desc: string; img?: string };
export type EduProps = { topic: string; hookLines: string[]; hookAccent?: number; intro: string; points: Point[]; cta: string; ctaSub: string; handle: string; hookImg?: string; ctaImg?: string };

/* foto: path relatif ke folder public/, mis. "ref/ban.jpg" */
const src = (p: string) => (/^https?:/.test(p) ? p : staticFile(p));
/* foto penuh layar dengan efek Ken Burns + gradasi gelap agar teks tetap terbaca */
const PhotoBg: React.FC<{ img: string; dur: number; dim?: number; blur?: number }> = ({ img, dur, dim = 0.55, blur = 0 }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur], [1.08, 1.2]);
  const x = interpolate(f, [0, dur], [-20, 20]);
  return (<AbsoluteFill style={{ overflow: "hidden" }}>
    <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z}) translateX(${x}px)`, filter: blur ? `blur(${blur}px)` : undefined }} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(7,9,13,${dim * 0.6}) 0%, rgba(7,9,13,${dim * 0.35}) 35%, rgba(7,9,13,${Math.min(dim + 0.35, 0.95)}) 72%, rgba(7,9,13,.96) 100%)` }} />
  </AbsoluteFill>);
};

const FPS = 30, HOOK = 75, INTRO = 60, PT = 120, CTA = 105;
export const calcMeta: CalculateMetadataFunction<EduProps> = ({ props }) => ({ durationInFrames: HOOK + INTRO + props.points.length * PT + CTA });

const RED = "#E4002B", RED2 = "#FF3B5C", INK = "#07090D", WHITE = "#FFFFFF";
const fontCss = `
@font-face{font-family:IDB;src:url(${staticFile("InterDisplay-Black.otf")});}
@font-face{font-family:IDX;src:url(${staticFile("InterDisplay-ExtraBold.otf")});}
@font-face{font-family:IDM;src:url(${staticFile("InterDisplay-Medium.otf")});}`;

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const useSpr = (delay = 0, damping = 14) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: f - delay, fps, config: { damping, mass: 0.6 } }); };

/* ---------- background ---------- */
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const blob = (x: number, y: number, r: number, c: string, sp: number, ph: number) => (
    <div style={{ position: "absolute", left: x + Math.sin(f / sp + ph) * 120, top: y + Math.cos(f / (sp * 1.3) + ph) * 140, width: r, height: r, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, transparent 65%)`, filter: "blur(30px)" }} />
  );
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {blob(-300, -200, 1100, "rgba(228,0,43,.55)", 40, 0)}
      {blob(400, 1100, 1200, "rgba(120,0,30,.55)", 55, 2)}
      {blob(500, 300, 700, "rgba(255,80,110,.18)", 33, 4)}
      {/* perspective road grid */}
      <div style={{ position: "absolute", left: -540, right: -540, bottom: -200, height: 900, transform: "perspective(700px) rotateX(62deg)", backgroundImage: "linear-gradient(rgba(255,255,255,.09) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.09) 2px, transparent 2px)", backgroundSize: "120px 120px", backgroundPosition: `0 ${(f * 6) % 120}px`, maskImage: "linear-gradient(to top, black 10%, transparent 90%)", WebkitMaskImage: "linear-gradient(to top, black 10%, transparent 90%)" }} />
      {/* headlight streaks */}
      {[0, 1, 2].map(i => { const p = ((f + i * 70) % 210) / 210; return <div key={i} style={{ position: "absolute", top: 380 + i * 520, left: interpolate(p, [0, 1], [-900, 1400]), width: 700, height: 6, borderRadius: 6, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent)", transform: "rotate(-8deg)", opacity: 0.7 }} />; })}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.65) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ---------- icons (original simple line icons) ---------- */
export const Icon: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 220, color = WHITE }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [0, 30], [1, 0], { extrapolateRight: "clamp", easing: ease });
  const common = { fill: "none", stroke: color, strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: draw };
  const paths: Record<string, React.ReactNode> = {
    wrench: <path {...common} d="M70 150 L140 80 A40 40 0 1 1 170 50 L150 70 L160 90 L180 80 A40 40 0 0 1 150 130 Z M70 150 L50 170 A14 14 0 0 1 30 150 L50 130" />,
    oil: <><path {...common} d="M40 140 L40 90 L150 90 L180 70 L195 85 L170 110 L170 140 Z" /><path {...common} d="M60 90 L60 70 L90 70 L90 90" /><path {...common} d="M195 110 Q205 130 195 140 Q185 130 195 110" /></>,
    tire: <><circle {...common} cx="110" cy="110" r="80" /><circle {...common} cx="110" cy="110" r="38" /><path {...common} d="M110 30 L110 72 M110 148 L110 190 M30 110 L72 110 M148 110 L190 110" /></>,
    battery: <><rect {...common} x="35" y="65" width="150" height="100" rx="12" /><path {...common} d="M65 65 L65 48 L90 48 L90 65 M130 65 L130 48 L155 48 L155 65 M70 115 L95 115 M82 103 L82 127 M125 115 L150 115" /></>,
    ac: <><path {...common} d="M110 30 L110 190 M40 70 L180 150 M180 70 L40 150" /><path {...common} d="M95 45 L110 60 L125 45 M95 175 L110 160 L125 175" /></>,
    shield: <path {...common} d="M110 25 L180 55 L180 110 Q180 165 110 195 Q40 165 40 110 L40 55 Z M80 110 L102 132 L145 88" />,
    fuel: <><rect {...common} x="45" y="40" width="90" height="150" rx="10" /><path {...common} d="M65 70 L115 70 L115 100 L65 100 Z M135 80 L165 100 L165 160 A12 12 0 0 1 145 160 L145 130 L135 130" /></>,
    money: <><rect {...common} x="25" y="60" width="170" height="100" rx="12" /><circle {...common} cx="110" cy="110" r="26" /><path {...common} d="M50 85 L50 85 M170 135 L170 135" /></>,
    car: <><path {...common} d="M25 140 L25 110 L55 105 L80 70 L150 70 L180 105 L200 112 L200 140 Z" /><circle {...common} cx="65" cy="145" r="20" /><circle {...common} cx="160" cy="145" r="20" /></>,
    gauge: <><path {...common} d="M30 150 A80 80 0 1 1 190 150" /><path {...common} d="M110 150 L150 85" /><circle {...common} cx="110" cy="150" r="10" /></>,
    key: <><circle {...common} cx="70" cy="110" r="38" /><path {...common} d="M108 110 L195 110 L195 135 M165 110 L165 130" /></>,
    check: <path {...common} d="M40 115 L90 165 L185 60" />,
  };
  return <svg width={size} height={size} viewBox="0 0 220 220">{paths[name] || paths.check}</svg>;
};

/* ---------- pieces ---------- */
const TopBar: React.FC<{ topic: string; total: number }> = ({ topic, total }) => {
  const f = useCurrentFrame();
  return (<>
    <div style={{ position: "absolute", top: 70, left: 70, right: 70, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "IDX", fontSize: 30, letterSpacing: 4, color: "rgba(255,255,255,.85)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}><div style={{ width: 18, height: 18, borderRadius: 9, background: RED, boxShadow: `0 0 ${18 + Math.sin(f / 5) * 10}px ${RED}` }} />EDUKASI OTOMOTIF</div>
      <div style={{ background: "rgba(255,255,255,.1)", border: "2px solid rgba(255,255,255,.2)", padding: "8px 20px", borderRadius: 999 }}>{topic}</div>
    </div>
    <div style={{ position: "absolute", top: 0, left: 0, height: 10, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${RED}, ${RED2})`, boxShadow: `0 0 20px ${RED}` }} />
  </>);
};

const Wipe: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 14], [-130, 130], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return <div style={{ position: "absolute", top: -400, bottom: -400, width: 700, left: `${x}%`, background: `linear-gradient(90deg, transparent, ${RED} 30%, ${RED2} 70%, transparent)`, transform: "skewX(-18deg)", opacity: 0.9 }} />;
};

const Hook: React.FC<{ lines: string[]; accent: number; img?: string }> = ({ lines, accent, img }) => {
  const f = useCurrentFrame();
  const shake = f > 20 && f < 30 ? Math.sin(f * 3) * 8 : 0;
  return (<>
    {img && <PhotoBg img={img} dur={HOOK} dim={0.6} />}
    <AbsoluteFill style={{ justifyContent: img ? "flex-end" : "center", padding: img ? "0 80px 420px" : "0 80px", transform: `translateX(${shake}px)` }}>
      {lines.map((l, i) => {
        const s = useSpr(i * 7, 11);
        const isA = i === accent;
        return (
          <div key={i} style={{ overflow: "hidden", marginBottom: 6 }}>
            <div style={{ fontFamily: "IDB", fontSize: isA ? 150 : 108, lineHeight: 1.02, letterSpacing: -3, color: WHITE, transform: `translateY(${(1 - s) * 120}%) rotate(${(1 - s) * 4}deg)`, display: "inline-block", ...(isA ? { background: RED, padding: "0 24px", borderRadius: 18, boxShadow: `0 20px 60px rgba(228,0,43,.55)` } : {}) }}>{l}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  </>);
};

const Intro: React.FC<{ text: string; count: number }> = ({ text, count }) => {
  const s = useSpr(0, 12), s2 = useSpr(10, 12);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 90, textAlign: "center" }}>
      <div style={{ fontFamily: "IDB", fontSize: 420, lineHeight: 0.9, color: "transparent", WebkitTextStroke: `8px ${RED}`, transform: `scale(${0.6 + s * 0.4})`, opacity: s }}>{count}</div>
      <div style={{ fontFamily: "IDX", fontSize: 78, lineHeight: 1.1, color: WHITE, marginTop: 30, opacity: s2, transform: `translateY(${(1 - s2) * 60}px)` }}>{text}</div>
    </AbsoluteFill>
  );
};

const PointScene: React.FC<{ p: Point; i: number; n: number }> = ({ p, i, n }) => {
  const f = useCurrentFrame();
  const s1 = useSpr(4, 13), s2 = useSpr(14, 14), s3 = useSpr(26, 16);
  const exit = interpolate(f, [PT - 12, PT], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dots = (<div style={{ position: "absolute", bottom: 170, left: 80, display: "flex", gap: 14 }}>
    {Array.from({ length: n }).map((_, k) => <div key={k} style={{ width: k === i ? 90 : 30, height: 14, borderRadius: 7, background: k <= i ? RED : "rgba(255,255,255,.25)" }} />)}
  </div>);
  if (p.img) {
    const z = interpolate(f, [0, PT], [1.04, 1.16]);
    return (
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `translateY(${-exit * 80}px)` }}>
        <div style={{ position: "absolute", top: 170, left: 60, right: 60, height: 820, borderRadius: 48, overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,.6)", border: "3px solid rgba(255,255,255,.14)", opacity: s1, transform: `translateY(${(1 - s1) * 120}px) scale(${0.94 + s1 * 0.06})` }}>
          <Img src={src(p.img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 55%, rgba(7,9,13,.75) 100%)" }} />
          <div style={{ position: "absolute", left: 40, bottom: 34, fontFamily: "IDB", fontSize: 130, lineHeight: 1, color: "rgba(255,255,255,.9)" }}>{String(i + 1).padStart(2, "0")}</div>
        </div>
        <div style={{ position: "absolute", top: 900, right: 100, width: 190, height: 190, borderRadius: 44, background: `linear-gradient(145deg, ${RED}, #8a0019)`, display: "grid", placeItems: "center", boxShadow: "0 24px 60px rgba(228,0,43,.55)", opacity: s2, transform: `scale(${s2}) rotate(${(1 - s2) * -25}deg)` }}><Icon name={p.icon} size={140} /></div>
        <div style={{ position: "absolute", top: 1110, left: 80, right: 80 }}>
          <div style={{ fontFamily: "IDB", fontSize: 92, lineHeight: 1.05, letterSpacing: -2, color: WHITE, opacity: s2, transform: `translateY(${(1 - s2) * 70}px)` }}>{p.title}</div>
          <div style={{ marginTop: 30, display: "flex", gap: 24, opacity: s3, transform: `translateY(${(1 - s3) * 50}px)` }}>
            <div style={{ width: 10, borderRadius: 5, background: RED, height: interpolate(s3, [0, 1], [0, 1]) * 100 + "%" }} />
            <div style={{ fontFamily: "IDM", fontSize: 50, lineHeight: 1.32, color: "rgba(255,255,255,.88)" }}>{p.desc}</div>
          </div>
        </div>
        {dots}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ padding: "0 80px", justifyContent: "center", opacity: 1 - exit, transform: `translateY(${-exit * 80}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 40, opacity: s1, transform: `translateX(${(1 - s1) * -200}px)` }}>
        <div style={{ width: 300, height: 300, borderRadius: 60, background: `linear-gradient(145deg, ${RED}, #8a0019)`, display: "grid", placeItems: "center", boxShadow: "0 30px 80px rgba(228,0,43,.45)", transform: `rotate(${(1 - s1) * -20}deg)` }}><Icon name={p.icon} /></div>
        <div style={{ fontFamily: "IDB", fontSize: 230, lineHeight: 1, color: "rgba(255,255,255,.12)" }}>{String(i + 1).padStart(2, "0")}</div>
      </div>
      <div style={{ fontFamily: "IDB", fontSize: 104, lineHeight: 1.05, letterSpacing: -2, color: WHITE, marginTop: 60, opacity: s2, transform: `translateY(${(1 - s2) * 80}px)` }}>{p.title}</div>
      <div style={{ marginTop: 40, display: "flex", gap: 26, opacity: s3, transform: `translateY(${(1 - s3) * 60}px)` }}>
        <div style={{ width: 12, borderRadius: 6, background: RED, height: interpolate(s3, [0, 1], [0, 1]) * 100 + "%" }} />
        <div style={{ fontFamily: "IDM", fontSize: 54, lineHeight: 1.35, color: "rgba(255,255,255,.85)" }}>{p.desc}</div>
      </div>
      {dots}
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ cta: string; sub: string; handle: string; img?: string }> = ({ cta, sub, handle, img }) => {
  const f = useCurrentFrame();
  const s = useSpr(0, 12), s2 = useSpr(14, 12), s3 = useSpr(26, 10);
  const pulse = 1 + Math.sin(f / 6) * 0.04;
  return (<>
    {img && <PhotoBg img={img} dur={CTA} dim={0.75} blur={6} />}
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80, textAlign: "center" }}>
      <div style={{ transform: `scale(${s})` }}><Icon name="car" size={300} /></div>
      <div style={{ fontFamily: "IDB", fontSize: 100, lineHeight: 1.05, color: WHITE, marginTop: 20, opacity: s2, transform: `translateY(${(1 - s2) * 60}px)` }}>{cta}</div>
      <div style={{ fontFamily: "IDX", fontSize: 58, color: WHITE, marginTop: 50, background: RED, padding: "26px 56px", borderRadius: 999, transform: `scale(${s3 * pulse})`, boxShadow: `0 20px 70px rgba(228,0,43,.6)` }}>{sub}</div>
      <div style={{ fontFamily: "IDX", fontSize: 46, color: "rgba(255,255,255,.8)", marginTop: 50, opacity: s3 }}>Follow {handle} untuk tips harian</div>
    </AbsoluteFill>
  </>);
};

export const Edu: React.FC<EduProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const n = props.points.length;
  const ptStart = HOOK + INTRO;
  const cuts = [HOOK, ptStart, ...props.points.map((_, i) => ptStart + (i + 1) * PT)];
  return (
    <AbsoluteFill style={{ fontFamily: "IDX" }}>
      <style>{fontCss}</style>
      <Background />
      <Sequence durationInFrames={HOOK}><Hook lines={props.hookLines} accent={props.hookAccent ?? 1} img={props.hookImg} /></Sequence>
      <Sequence from={HOOK} durationInFrames={INTRO}><Intro text={props.intro} count={n} /></Sequence>
      {props.points.map((p, i) => <Sequence key={i} from={ptStart + i * PT} durationInFrames={PT}><PointScene p={p} i={i} n={n} /></Sequence>)}
      <Sequence from={ptStart + n * PT}><Cta cta={props.cta} sub={props.ctaSub} handle={props.handle} img={props.ctaImg} /></Sequence>
      {cuts.map((c, i) => <Sequence key={"w" + i} from={c - 7} durationInFrames={16}><Wipe /></Sequence>)}
      <TopBar topic={props.topic} total={durationInFrames} />
    </AbsoluteFill>
  );
};
