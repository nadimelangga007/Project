import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Anton";
import { Mood, Particles, skyMix } from "./Weather";

const { fontFamily } = loadFont();

const BG = {
  pagi: ["#ff9a3c", "#ffd89b"],
  siang: ["#1d8fd1", "#6dd5ed"],
  senja: ["#ff512f", "#9b2aa8"],
  malam: ["#0f0c29", "#302b63"],
};
const ACC = {
  senang: "#ffd23f",
  sedih: "#9fd8ff",
  kaget: "#fffb6e",
  marah: "#ff5a5a",
  netral: "#ffe28a",
};

export const Kinetic = ({ text, duration, time, cuaca, mood, ekspresi, nama, place }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = BG[time] ? time : "siang";
  const [c1, c2] = skyMix(BG[t], cuaca, t);
  const accent = ACC[ekspresi] || ACC.netral;
  const words = String(text).split(/\s+/).filter(Boolean);
  const n = Math.max(words.length, 1);
  const span = Math.max(duration - 24, 20);
  const size = n <= 2 ? 230 : n <= 4 ? 180 : n <= 7 ? 140 : n <= 10 ? 112 : 92;
  const shakeX = ekspresi === "marah" ? Math.sin(frame * 1.7) * 7 : 0;
  const shakeY = ekspresi === "marah" ? Math.cos(frame * 2.1) * 7 : 0;
  const pulse = ekspresi === "kaget" ? 1 + 0.08 * Math.max(0, 1 - frame / 10) : 1;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, " + c1 + ", " + c2 + ")", overflow: "hidden" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 80 + i * 340 + Math.sin((frame + i * 50) / 40) * 60,
            top: 220 + i * 560 + Math.sin((frame + i * 40) / 30) * 40,
            width: 420 + i * 90,
            height: 420 + i * 90,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.10)",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily,
          fontSize: 54,
          letterSpacing: 6,
          color: "#ffffff",
          opacity: 0.9,
        }}
      >
        {String(nama).toUpperCase()}
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 0,
          bottom: 0,
          display: "flex",
          flexWrap: "wrap",
          alignContent: "center",
          justifyContent: "center",
          transform: "translate(" + shakeX + "px, " + shakeY + "px) scale(" + pulse + ")",
        }}
      >
        {words.map((w, i) => {
          const start = Math.round((i / n) * span * 0.85);
          const s = spring({ frame: Math.max(0, frame - start), fps, config: { damping: 9, stiffness: 140, mass: 0.6 } });
          const rot = ((i * 37) % 11) - 5;
          const active = frame >= start && frame < start + 14;
          const color = active || i % 3 === 2 ? accent : "#ffffff";
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "6px 16px",
                fontFamily,
                textTransform: "uppercase",
                fontSize: size,
                lineHeight: 1.08,
                color,
                opacity: frame < start ? 0 : Math.min(1, s * 1.5),
                transform: "scale(" + s + ") rotate(" + rot * s + "deg)",
                textShadow: "0 6px 0 rgba(0,0,0,0.25)",
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 110,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily,
          fontSize: 44,
          letterSpacing: 4,
          color: "#ffffff",
          opacity: 0.7,
        }}
      >
        {(time + " - " + place).toUpperCase()}
      </div>
      <svg width="1080" height="1920" viewBox="0 0 72 128" style={{ position: "absolute", left: 0, top: 0 }}>
        <Mood mood={mood} />
        <Particles cuaca={cuaca} frame={frame} />
      </svg>
    </AbsoluteFill>
  );
};
