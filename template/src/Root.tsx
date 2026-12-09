import React from "react";
import { Composition } from "remotion";
import { Edu, calcMeta, EduProps } from "./Edu";
import { Daifest, dMeta, DProps } from "./Daifest";
import { EduLight, calcMetaLight } from "./EduLight";
const sample: EduProps = { topic: "PERAWATAN", hookLines: ["Mobil Daihatsu kamu", "cepat rewel?"], hookAccent: 1, intro: "Tips", points: [{ icon: "wrench", title: "Servis berkala", desc: "Ikuti jadwal servis." }], cta: "Konsultasi?", ctaSub: "Chat Ricki · Daihatsu Medan", handle: "@daihatsumedan_ricki" };
const d: DProps = { style: 1, audio: "a1.mp3", dur: 10, scenes: [{ at: 0, lines: ["DAIFEST"] }] };
export const Root: React.FC = () => (<>
  <Composition id="Edu" component={Edu} fps={30} width={1080} height={1920} durationInFrames={900} defaultProps={sample} calculateMetadata={calcMeta} />
  <Composition id="EduLight" component={EduLight} fps={30} width={1080} height={1920} durationInFrames={900} defaultProps={sample} calculateMetadata={calcMetaLight} />
  <Composition id="Daifest" component={Daifest} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={d} calculateMetadata={dMeta} />
</>);
