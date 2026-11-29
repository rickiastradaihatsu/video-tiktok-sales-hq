import React from "react";
import { Composition } from "remotion";
import { Edu, calcMeta, EduProps } from "./Edu";
const sample: EduProps = {
  topic: "PERAWATAN",
  hookLines: ["Mobil Daihatsu kamu", "cepat rewel?", "Jangan-jangan ini", "penyebabnya!"],
  hookAccent: 1,
  intro: "5 kebiasaan kecil biar mobil tetap awet & irit",
  points: [
    { icon: "wrench", title: "Servis berkala tepat waktu", desc: "Ikuti jadwal di buku servis, jangan tunggu ada keluhan." },
    { icon: "oil", title: "Cek oli tiap 2 minggu", desc: "Lihat dipstick saat mesin dingin & mobil di tempat datar." },
    { icon: "tire", title: "Tekanan ban sesuai stiker", desc: "Angkanya ada di pilar pintu pengemudi. Cek saat ban dingin." },
    { icon: "battery", title: "Perhatikan tanda aki lemah", desc: "Starter berat atau lampu redup? Segera periksa." },
    { icon: "ac", title: "Bersihkan filter AC", desc: "AC lebih dingin, udara kabin lebih sehat." },
  ],
  cta: "Mau konsultasi atau test drive?",
  ctaSub: "Chat Ricki · Daihatsu Medan",
  handle: "@daihatsumedan_ricki",
};
export const Root: React.FC = () => (
  <Composition id="Edu" component={Edu} fps={30} width={1080} height={1920} durationInFrames={900} defaultProps={sample} calculateMetadata={calcMeta} />
);
