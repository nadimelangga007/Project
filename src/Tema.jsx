import React from "react";
import { Cast } from "./Char";
import { StickCast, Wob } from "./Stick";
import { THEMES, BGS, Defs } from "./Explain";

const FxDefs = () => (
  <defs>
    <filter id="glowS" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="0.45" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="pshS" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="0.7" stdDeviation="0.55" floodColor="#000000" floodOpacity="0.4" />
    </filter>
  </defs>
);

export const TemaBg = ({ gaya, frame }) => {
  const key = THEMES[gaya] ? gaya : "glow";
  const Bg = BGS[key];
  return (
    <g>
      <svg x="0" y="0" width="72" height="128" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <Defs />
        <Bg frame={frame} />
      </svg>
      <FxDefs />
      <Wob frame={frame} />
    </g>
  );
};

export const TemaCast = ({ gaya, time, place, ...rest }) => {
  const key = THEMES[gaya] ? gaya : "glow";
  const P = THEMES[key];
  const chip = rest.frame < 70 && (
    <g>
      <rect x="3" y="4" width="38" height="7" rx="2" fill={P.card} />
      <text x="5.2" y="8.9" fontFamily={P.font} fontSize="3.4" fill={P.cardText}>
        {(time + " - " + place).toUpperCase()}
      </text>
    </g>
  );
  if (key === "maths") {
    return (
      <g>
        <StickCast {...rest} time="siang" variant="stick" />
        {chip}
      </g>
    );
  }
  const neon = key === "synthwave" ? "#ff2bd6" : key === "glow" ? "#4fd1ff" : undefined;
  const filter = neon ? "url(#glowS)" : key === "papercut" ? "url(#pshS)" : undefined;
  return (
    <g>
      <g filter={filter}>
        <Cast {...rest} ink={neon} />
      </g>
      {chip}
    </g>
  );
};
