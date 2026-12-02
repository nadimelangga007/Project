import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import { Mood, Particles } from "./Weather";

const font = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const FLOOR = 1480;
const INK = "#2b2230";

const SKYC = {
  pagi: ["#bfe3ff", "#ffe9c4"],
  siang: ["#8fd0ff", "#dff3ff"],
  senja: ["#ff9e6d", "#ffd9a8"],
  malam: ["#1a2150", "#43518f"],
};
const TINT = {
  pagi: ["#ffd9a0", 0.1],
  siang: ["#ffffff", 0],
  senja: ["#ff7b54", 0.2],
  malam: ["#0e1440", 0.45],
};
const SKIN = { terang: "#ffd9bd", sawo: "#e9b58b", gelap: "#b97d56" };
const SKIN_D = { terang: "#f0b99a", sawo: "#d49a70", gelap: "#9d6642" };
const BAJU = {
  biru: "#4f7fd6", merah: "#d94848", hijau: "#2fa86b", kuning: "#f2b632", ungu: "#8a5fd0",
  pink: "#ec6f9a", oranye: "#f28c38", hitam: "#3b3f4f", putih: "#f3f3f0", abu: "#9097a3",
};
const CELANA = { biru: "#2d3f7a", hitam: "#2b2d3a", cokelat: "#7a5238", abu: "#6d7380", hijau: "#2f6a4a" };
const RAMBUT = { hitam: "#23202b", cokelat: "#6b4128", pirang: "#e2b857", merah: "#b8442c", ungu: "#6a3f8f", abu: "#d9dae2", biru: "#3d5bb0" };
const DEFAULT_K = [
  { nama: "Raka", gender: "cowok", baju: "hijau", celana: "hitam", rambut: "hitam", gaya_rambut: "pendek", aksesori: "tidak", kulit: "sawo" },
  { nama: "Sari", gender: "cewek", baju: "merah", celana: "cokelat", rambut: "cokelat", gaya_rambut: "kuncir", aksesori: "tidak", kulit: "terang" },
];

/* ---------- Tokoh chibi ---------- */
const armPts = (side, ang) => {
  const a = (ang * Math.PI) / 180;
  return [[side * 98, -305], [side * 98 + side * Math.sin(a) * 150, -305 + Math.cos(a) * 150]];
};

const Limb = ({ pts, color, hand }) => {
  const d = "M" + pts.map((p) => p[0] + " " + p[1]).join(" L");
  const last = pts[pts.length - 1];
  return (
    <g>
      <path d={d} stroke={color} strokeWidth="56" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={last[0]} cy={last[1]} r="30" fill={hand} />
    </g>
  );
};

const Eyes = ({ expr, blink }) => (
  <g>
    {[-1, 1].map((s) => {
      const x = s * 52;
      const y = -455;
      if (expr === "senang") {
        return <path key={s} d={`M${x - 20} ${y + 6} Q${x} ${y - 26} ${x + 20} ${y + 6}`} stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />;
      }
      if (blink) return <path key={s} d={`M${x - 18} ${y} L${x + 18} ${y}`} stroke={INK} strokeWidth="9" strokeLinecap="round" />;
      if (expr === "kaget") {
        return (
          <g key={s}>
            <circle cx={x} cy={y} r="30" fill="#ffffff" stroke={INK} strokeWidth="6" />
            <circle cx={x} cy={y} r="11" fill={INK} />
          </g>
        );
      }
      return (
        <g key={s}>
          <ellipse cx={x} cy={y} rx="16" ry="23" fill={INK} />
          <circle cx={x + 5} cy={y - 8} r="6" fill="#ffffff" />
        </g>
      );
    })}
  </g>
);

const Mouth = ({ expr }) => {
  const R = "#8a2f3a";
  if (expr === "senang") {
    return (
      <g>
        <path d="M-38 -408 Q0 -346 38 -408 Z" fill={R} />
        <ellipse cx="0" cy="-376" rx="16" ry="9" fill="#ff8fa3" />
      </g>
    );
  }
  if (expr === "sedih") return <path d="M-28 -384 Q0 -412 28 -384" stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />;
  if (expr === "kaget") return <ellipse cx="0" cy="-385" rx="22" ry="32" fill={R} />;
  if (expr === "marah") return <path d="M-32 -382 Q0 -414 32 -382" stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />;
  return <path d="M-24 -400 Q0 -386 24 -400" stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" />;
};

const HairBack = ({ style, color }) =>
  style === "panjang" ? (
    <g>
      <path d="M-152 -480 Q-190 -330 -130 -280 L-92 -300 L-98 -480 Z" fill={color} />
      <path d="M152 -480 Q190 -330 130 -280 L92 -300 L98 -480 Z" fill={color} />
    </g>
  ) : null;

const HairFront = ({ style, color }) => {
  if (style === "botak") return null;
  if (style === "jabrik") {
    return <polygon points="-150,-470 -135,-600 -95,-545 -62,-650 -22,-565 10,-665 42,-568 82,-645 102,-548 140,-602 150,-470 110,-525 0,-545 -110,-525" fill={color} />;
  }
  return (
    <g>
      <path d="M-150 -455 C-156 -690 156 -690 150 -455 C112 -520 62 -548 0 -548 C-62 -548 -112 -520 -150 -455 Z" fill={color} />
      {style === "kuncir" && <circle cx="0" cy="-640" r="52" fill={color} />}
    </g>
  );
};

const Chibi = ({ c, pose, expr, frame, ph }) => {
  const skin = SKIN[c.kulit] || SKIN.sawo;
  const skinD = SKIN_D[c.kulit] || SKIN_D.sawo;
  const shirt = BAJU[c.baju] || BAJU.biru;
  const pants = CELANA[c.celana] || CELANA.biru;
  const style = c.gaya_rambut || "pendek";
  const hair = style === "botak" ? skin : RAMBUT[c.rambut] || RAMBUT.hitam;
  const bob = Math.sin((frame + ph) / 14) * 5;
  const blink = (frame + ph * 9) % 110 > 104;
  let L = armPts(-1, 14);
  let R = armPts(1, 14);
  if (pose === "angkat_tangan") {
    const w = Math.sin(frame / 5) * 10;
    L = armPts(-1, 150 + w);
    R = armPts(1, 150 - w);
  }
  if (pose === "tunjuk") R = armPts(1, 105);
  const hp = pose === "pegang_hp";
  if (hp) {
    L = [[-98, -305], [-112, -215], [-34, -232]];
    R = [[98, -305], [112, -215], [34, -232]];
  }
  const topi = c.aksesori === "topi" || c.aksesori === "keduanya";
  const kaca = c.aksesori === "kacamata" || c.aksesori === "keduanya";
  const brow = (s) => {
    const x = s * 52;
    const cfg = { marah: [-s * 22, 0], sedih: [s * 18, 0], kaget: [0, -24], senang: [0, -10] }[expr] || [0, 0];
    return <rect key={s} x={x - 24} y={-512 + cfg[1]} width="48" height="9" rx="4" fill={INK} transform={`rotate(${cfg[0]} ${x} ${-507 + cfg[1]})`} />;
  };
  return (
    <g>
      <HairBack style={style} color={hair} />
      <path d="M-44 -150 L-44 -24" stroke={pants} strokeWidth="58" strokeLinecap="round" />
      <path d="M44 -150 L44 -24" stroke={pants} strokeWidth="58" strokeLinecap="round" />
      <ellipse cx="-46" cy="-10" rx="48" ry="24" fill="#f4f4f2" />
      <ellipse cx="46" cy="-10" rx="48" ry="24" fill="#f4f4f2" />
      <g transform={`translate(0 ${bob})`}>
        <ellipse cx="0" cy="-338" rx="42" ry="22" fill={skinD} />
        <rect x="-94" y="-340" width="188" height="200" rx="64" fill={shirt} />
        {hp && (
          <g>
            <rect x="-44" y="-300" width="88" height="140" rx="16" fill="#2b3a55" />
            <rect x="-36" y="-290" width="72" height="116" rx="10" fill="#7fc4ff" />
          </g>
        )}
        <Limb pts={L} color={shirt} hand={skin} />
        <Limb pts={R} color={shirt} hand={skin} />
        <circle cx="-140" cy="-455" r="26" fill={skin} />
        <circle cx="140" cy="-455" r="26" fill={skin} />
        <circle cx="0" cy="-470" r="140" fill={skin} />
        <HairFront style={style} color={hair} />
        {brow(-1)}
        {brow(1)}
        {expr === "senang" && (
          <g>
            <circle cx="-96" cy="-415" r="22" fill="#ff8fa3" opacity="0.55" />
            <circle cx="96" cy="-415" r="22" fill="#ff8fa3" opacity="0.55" />
          </g>
        )}
        {expr === "marah" && (
          <g>
            <circle cx="-96" cy="-415" r="24" fill="#e8534a" opacity="0.4" />
            <circle cx="96" cy="-415" r="24" fill="#e8534a" opacity="0.4" />
          </g>
        )}
        <Eyes expr={expr} blink={blink} />
        {expr === "sedih" && <ellipse cx="62" cy="-418" rx="11" ry="18" fill="#8fd3ff" />}
        <Mouth expr={expr} />
        {kaca && (
          <g fill="none" stroke={INK} strokeWidth="8">
            <circle cx="-52" cy="-455" r="42" fill="#ffffff" fillOpacity="0.25" />
            <circle cx="52" cy="-455" r="42" fill="#ffffff" fillOpacity="0.25" />
            <path d="M-10 -455 L10 -455" />
          </g>
        )}
        {topi && (
          <g>
            <path d="M-150 -500 Q0 -690 150 -500 Z" fill={shirt} stroke={INK} strokeWidth="6" />
            <rect x="40" y="-512" width="130" height="26" rx="13" fill={shirt} stroke={INK} strokeWidth="6" />
          </g>
        )}
      </g>
    </g>
  );
};

/* ---------- Perabot dan latar ---------- */
const Plank = ({ a, b }) => (
  <g>
    <rect x="0" y={FLOOR} width="1080" height={1920 - FLOOR} fill={a} />
    {[1560, 1650, 1750, 1850].map((y) => (
      <rect key={y} x="0" y={y} width="1080" height="5" fill={b} />
    ))}
  </g>
);

const Win = ({ x, y, w, h, time }) => {
  const s = SKYC[time] || SKYC.siang;
  return (
    <g>
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx="10" fill="#ffffff" />
      <rect x={x} y={y} width={w} height={h} fill={s[0]} />
      <rect x={x} y={y + h * 0.55} width={w} height={h * 0.45} fill={s[1]} opacity="0.7" />
      {[[0.05, 0.5, 0.18], [0.27, 0.32, 0.2], [0.52, 0.45, 0.16], [0.72, 0.28, 0.22]].map(([fx, fy, fw], i) => (
        <rect key={i} x={x + w * fx} y={y + h * fy} width={w * fw} height={h * (1 - fy)} fill="#8aa3c4" />
      ))}
      <circle cx={x + w * 0.82} cy={y + h * 0.2} r={w * 0.08} fill={time === "malam" ? "#fff7c2" : "#ffe27a"} />
      <rect x={x + w / 2 - 6} y={y} width="12" height={h} fill="#ffffff" />
      <rect x={x} y={y + h / 2 - 6} width={w} height="12" fill="#ffffff" />
    </g>
  );
};

const Curtain = ({ x, y, w, h, color }) => (
  <g>
    <path d={`M${x} ${y} h${w} v${h} q${-w / 2} 30 ${-w} 0 Z`} fill={color} />
    {[0.25, 0.5, 0.75].map((f) => (
      <rect key={f} x={x + w * f - 5} y={y} width="10" height={h - 10} fill="#000000" opacity="0.08" />
    ))}
  </g>
);

const Clock = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r + 10} fill="#8a5a3a" />
    <circle cx={x} cy={y} r={r} fill="#fffaf0" />
    <path d={`M${x} ${y} L${x} ${y - r * 0.6}`} stroke={INK} strokeWidth="8" strokeLinecap="round" />
    <path d={`M${x} ${y} L${x + r * 0.45} ${y + r * 0.2}`} stroke={INK} strokeWidth="8" strokeLinecap="round" />
  </g>
);

const Shelf = ({ x, y, w }) => {
  const cols = ["#e8534a", "#3f7fd9", "#f2b632", "#2fa86b", "#8a5fd0", "#ec6f9a"];
  return (
    <g>
      {cols.map((c, i) => (
        <rect key={i} x={x + 20 + i * 38} y={y - 110 + (i % 3) * 10} width="32" height={110 - (i % 3) * 10} rx="4" fill={c} />
      ))}
      <circle cx={x + w - 70} cy={y - 62} r="26" fill="#f2c94c" />
      <rect x={x + w - 80} y={y - 40} width="20" height="40" fill="#f2c94c" />
      <rect x={x} y={y} width={w} height="18" rx="6" fill="#8a5a3a" />
    </g>
  );
};

const Kamar = ({ time }) => (
  <g>
    <rect x="0" y="0" width="1080" height={FLOOR} fill="#f7ddb0" />
    <Win x={110} y={440} w={270} h={340} time={time} />
    <rect x="40" y="395" width="400" height="20" rx="10" fill="#8a5a3a" />
    <Curtain x={400} y={400} w={120} h={430} color="#f2865e" />
    <Curtain x={30} y={400} w={70} h={430} color="#f2865e" />
    <Clock x={690} y={520} r={74} />
    <rect x="800" y="360" width="200" height="150" fill="#d93a3a" />
    <rect x="800" y="435" width="200" height="75" fill="#ffffff" />
    <Shelf x={560} y={860} w={420} />
    <rect x="100" y="960" width="720" height="380" rx="30" fill="#7a4a2c" />
    <rect x="850" y="1180" width="160" height="300" rx="14" fill="#a8693b" />
    <rect x="870" y="1250" width="120" height="10" fill="#7a4a2c" />
    <Plank a="#d9a066" b="#c68a50" />
    <ellipse cx="540" cy="1680" rx="400" ry="90" fill="#d9483b" />
    <rect x="130" y="1220" width="220" height="110" rx="50" fill="#ffffff" />
  </g>
);
const KamarFG = () => (
  <g>
    <rect x="80" y="1330" width="780" height="160" fill="#4f7fd6" />
    <rect x="80" y="1330" width="780" height="26" fill="#6f9be8" />
    <rect x="60" y="1490" width="820" height="90" rx="18" fill="#7a4a2c" />
  </g>
);

const Kelas = () => (
  <g>
    <rect x="0" y="0" width="1080" height={FLOOR} fill="#f3dfb5" />
    <rect x="130" y="470" width="820" height="470" rx="16" fill="#8a5a3a" />
    <rect x="156" y="496" width="768" height="418" rx="8" fill="#2f6b4f" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x="200" y={560 + i * 80} width={420 - i * 90} height="12" rx="6" fill="#e8f0e8" opacity="0.85" />
    ))}
    <rect x="156" y="914" width="768" height="26" fill="#6b4226" />
    <Clock x={990} y={390} r={56} />
    <rect x="30" y="330" width="170" height="120" fill="#ffffff" stroke="#d9483b" strokeWidth="10" />
    <rect x="30" y="330" width="170" height="60" fill="#d93a3a" />
    <Plank a="#d9a066" b="#c68a50" />
  </g>
);
const KelasFG = () => (
  <g>
    <rect x="100" y="1340" width="880" height="70" rx="14" fill="#c28a4f" />
    <rect x="130" y="1410" width="820" height="150" fill="#a8693b" />
  </g>
);

const Sidang = () => (
  <g>
    <rect x="0" y="0" width="1080" height={FLOOR} fill="#d6a56e" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 125} y="0" width="6" height={FLOOR} fill="#b9894f" />
    ))}
    <rect x="250" y="420" width="120" height="380" rx="60" fill="#cfe9fa" stroke="#ffffff" strokeWidth="12" />
    <rect x="710" y="420" width="120" height="380" rx="60" fill="#cfe9fa" stroke="#ffffff" strokeWidth="12" />
    <circle cx="540" cy="480" r="104" fill="#7a3f2a" />
    <circle cx="540" cy="480" r="86" fill="#e8c36a" />
    <rect x="534" y="410" width="12" height="140" fill="#7a3f2a" />
    <rect x="470" y="430" width="140" height="10" fill="#7a3f2a" />
    <path d="M470 440 L445 500 H495 Z M610 440 L585 500 H635 Z" fill="#7a3f2a" />
    <rect x="40" y="520" width="10" height="500" fill="#8a5a3a" />
    <rect x="50" y="520" width="150" height="50" fill="#d93a3a" />
    <rect x="50" y="570" width="150" height="50" fill="#ffffff" />
    <rect x="230" y="1010" width="620" height="470" rx="20" fill="#8a5a3a" />
    <Plank a="#a8693b" b="#8a5530" />
  </g>
);
const SidangFG = () => (
  <g>
    <rect x="200" y="1330" width="680" height="200" rx="16" fill="#7a4a2c" />
    <rect x="200" y="1330" width="680" height="30" fill="#9a6538" />
    <rect x="420" y="1400" width="240" height="60" rx="10" fill="#e8c36a" />
    <text x="540" y="1444" textAnchor="middle" fontFamily={font} fontWeight="800" fontSize="40" fill={INK}>
      HAKIM
    </text>
  </g>
);

const Rumah = ({ time }) => (
  <g>
    <rect x="0" y="0" width="1080" height={FLOOR} fill="#f1d9bf" />
    <Win x={650} y={440} w={300} h={340} time={time} />
    <Curtain x={960} y={400} w={100} h={430} color="#d9776a" />
    <Curtain x={600} y={400} w={60} h={430} color="#d9776a" />
    <rect x="130" y="470" width="170" height="210" rx="8" fill="#fffaf0" stroke="#8a5a3a" strokeWidth="14" />
    <path d="M145 660 L210 560 L255 620 L275 590 L290 660 Z" fill="#7bc47f" />
    <circle cx="260" cy="520" r="22" fill="#ffd54f" />
    <rect x="130" y="1030" width="760" height="330" rx="70" fill="#d9776a" />
    <rect x="945" y="1210" width="30" height="270" fill="#8a5a3a" />
    <ellipse cx="960" cy="1160" rx="70" ry="60" fill="#ffd54f" />
    <Plank a="#cf9a62" b="#b9844d" />
    <ellipse cx="540" cy="1680" rx="400" ry="90" fill="#8fb8a8" />
  </g>
);
const RumahFG = () => (
  <g>
    <rect x="120" y="1330" width="800" height="190" rx="50" fill="#e8897b" />
    <rect x="100" y="1400" width="70" height="170" rx="30" fill="#d9776a" />
    <rect x="870" y="1400" width="70" height="170" rx="30" fill="#d9776a" />
  </g>
);

const Kafe = () => (
  <g>
    <rect x="0" y="0" width="1080" height={FLOOR} fill="#ead3a8" />
    <rect x="110" y="470" width="420" height="300" rx="14" fill="#8a5a3a" />
    <rect x="132" y="492" width="376" height="256" rx="8" fill="#2f3a4a" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x="170" y={540 + i * 52} width={200 + (i % 2) * 60} height="12" rx="6" fill="#f4f0e6" />
    ))}
    {[640, 820, 980].map((x) => (
      <g key={x}>
        <rect x={x} y="330" width="8" height="140" fill={INK} />
        <path d={`M${x - 50} 520 Q${x + 4} 410 ${x + 58} 520 Z`} fill="#f2b632" />
      </g>
    ))}
    <rect x="620" y="780" width="440" height="16" rx="8" fill="#8a5a3a" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={650 + i * 100} y="720" width="60" height="60" rx="10" fill="#fffaf0" />
    ))}
    <Plank a="#9a6b45" b="#7f5636" />
  </g>
);
const KafeFG = () => (
  <g>
    <rect x="0" y="1330" width="1080" height="250" fill="#8a5a3a" />
    <rect x="0" y="1330" width="1080" height="40" fill="#c28a4f" />
  </g>
);

const Kota = ({ time }) => {
  const s = SKYC[time] || SKYC.siang;
  const lit = time === "malam" || time === "senja";
  return (
    <g>
      <rect x="0" y="0" width="1080" height={FLOOR} fill={s[0]} />
      <rect x="0" y="800" width="1080" height="680" fill={s[1]} opacity="0.5" />
      <circle cx="840" cy="560" r="80" fill={time === "malam" ? "#fff7c2" : "#ffe27a"} />
      {[[60, 600, 160, 880], [200, 480, 200, 1000], [400, 640, 170, 840], [580, 540, 200, 940], [790, 620, 150, 860], [930, 500, 190, 980]].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill={i % 2 ? "#7f99bd" : "#8fa8c9"} />
          {Array.from({ length: Math.floor((h - 60) / 90) }).map((_, r) =>
            Array.from({ length: Math.floor((w - 20) / 56) }).map((_, c) => (
              <rect key={r + "-" + c} x={x + 18 + c * 56} y={y + 30 + r * 90} width="30" height="46" rx="4" fill={lit ? "#ffd86b" : "#dff0ff"} opacity="0.9" />
            ))
          )}
        </g>
      ))}
      <rect x="0" y={FLOOR} width="1080" height="80" fill="#c9ccd6" />
      <rect x="0" y={FLOOR + 80} width="1080" height={1920 - FLOOR - 80} fill="#4b4f61" />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={i * 190 + 30} y="1760" width="110" height="14" rx="7" fill="#f4f4f0" />
      ))}
    </g>
  );
};

const Palm = ({ x }) => (
  <g transform={`translate(${x} ${FLOOR})`}>
    <path d="M0 0 Q30 -240 -10 -480" stroke="#8a5a3a" strokeWidth="44" fill="none" strokeLinecap="round" />
    {[[-150, -520], [140, -520], [-100, -600], [100, -610], [0, -640]].map(([lx, ly], i) => (
      <path key={i} d={`M-10 -480 Q${lx / 2} ${ly - 40} ${lx} ${ly}`} stroke="#2f9e57" strokeWidth="38" fill="none" strokeLinecap="round" />
    ))}
  </g>
);

const Tree = ({ x, k }) => (
  <g transform={`translate(${x} ${FLOOR}) scale(${k})`}>
    <rect x="-26" y="-330" width="52" height="330" rx="14" fill="#8a5a3a" />
    <circle cx="0" cy="-400" r="150" fill="#2f9e57" />
    <circle cx="-90" cy="-340" r="100" fill="#3fb36a" />
    <circle cx="90" cy="-340" r="100" fill="#3fb36a" />
  </g>
);

const Luar = ({ place, time, frame }) => {
  const s = SKYC[time] || SKYC.siang;
  const cx = (x) => ((x + frame * 0.4) % 1300) - 110;
  const ground = { jalan: "#4b4f61", taman: "#6cc36f", desa: "#9bd36a", pantai: "#f1d9a0", hutan: "#3f8a4f", gunung: "#6cc36f" }[place] || "#6cc36f";
  const hills = place === "desa" || place === "taman" || place === "jalan";
  return (
    <g>
      <rect x="0" y="0" width="1080" height={FLOOR} fill={s[0]} />
      <rect x="0" y="800" width="1080" height="680" fill={s[1]} opacity="0.55" />
      <circle cx="840" cy="540" r="80" fill={time === "malam" ? "#fff7c2" : "#ffe27a"} />
      {[[100, 420, 1], [560, 330, 0.8], [900, 480, 1.1]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${cx(x)} ${y}) scale(${k})`} opacity="0.92">
          <ellipse cx="0" cy="0" rx="90" ry="34" fill="#ffffff" />
          <ellipse cx="-50" cy="12" rx="60" ry="26" fill="#ffffff" />
          <ellipse cx="55" cy="14" rx="64" ry="28" fill="#ffffff" />
        </g>
      ))}
      {place === "gunung" && (
        <g>
          <path d={`M-60 ${FLOOR} L260 760 L560 ${FLOOR} Z`} fill="#8a9fc7" />
          <path d="M200 860 L260 760 L320 860 L290 840 L260 880 L230 840 Z" fill="#ffffff" />
          <path d={`M400 ${FLOOR} L720 620 L1100 ${FLOOR} Z`} fill="#6f86b5" />
          <path d="M650 760 L720 620 L790 760 L750 735 L720 785 L690 735 Z" fill="#ffffff" />
        </g>
      )}
      {place === "pantai" && (
        <g>
          <rect x="0" y="1000" width="1080" height="480" fill="#3aa6d9" />
          {[1080, 1160, 1250, 1350].map((y, i) => (
            <path key={y} d={`M0 ${y} q60 -30 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0`} stroke="#ffffff" strokeWidth="8" fill="none" opacity={0.7 - i * 0.1} />
          ))}
        </g>
      )}
      {hills && (
        <g>
          <ellipse cx="260" cy={FLOOR} rx="460" ry="300" fill="#8fd28a" />
          <ellipse cx="800" cy={FLOOR} rx="520" ry="240" fill="#7bc47f" />
        </g>
      )}
      {place === "desa" && (
        <g>
          <rect x="640" y="1180" width="260" height="300" fill="#f5e1c0" />
          <path d="M610 1190 L770 1040 L930 1190 Z" fill="#d9483b" />
          <rect x="740" y="1330" width="64" height="150" fill="#7a4a2c" />
          <rect x="670" y="1260" width="56" height="56" fill="#9fd4f5" />
        </g>
      )}
      <rect x="0" y={FLOOR} width="1080" height={1920 - FLOOR} fill={ground} />
      {place === "jalan" && (
        <g>
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={i * 190 + 30} y="1740" width="110" height="14" rx="7" fill="#ffd54f" />
          ))}
          <rect x="900" y="1150" width="18" height="330" fill="#6d7380" />
          <rect x="800" y="1060" width="200" height="110" rx="12" fill="#2f8a5a" />
          <rect x="830" y="1100" width="140" height="12" rx="6" fill="#ffffff" />
        </g>
      )}
      {place === "taman" && (
        <g>
          <Tree x={130} k={0.9} />
          <Tree x={950} k={1.1} />
          <rect x="360" y="1330" width="320" height="26" rx="8" fill="#8a5a3a" />
          <rect x="360" y="1280" width="320" height="22" rx="8" fill="#8a5a3a" />
          <rect x="390" y="1356" width="22" height="124" fill="#6b4226" />
          <rect x="630" y="1356" width="22" height="124" fill="#6b4226" />
        </g>
      )}
      {place === "hutan" && [[90, 1.1], [330, 0.85], [760, 1.0], [980, 0.9]].map(([x, k], i) => <Tree key={i} x={x} k={k} />)}
      {place === "desa" && (
        <g>
          <Palm x={140} />
          {[1560, 1640, 1730, 1820].map((y) => (
            <rect key={y} x="0" y={y} width="1080" height="8" fill="#7bb85a" />
          ))}
        </g>
      )}
      {place === "pantai" && (
        <g>
          <Palm x={160} />
          <rect x="860" y="1200" width="14" height="280" fill="#8a5a3a" />
          <path d="M760 1210 Q867 1060 975 1210 Z" fill="#e8534a" />
          <path d="M850 1090 L867 1210 L885 1090 Z" fill="#ffffff" />
        </g>
      )}
      {place === "gunung" &&
        [[100, 1], [960, 0.9]].map(([x, k], i) => (
          <g key={i} transform={`translate(${x} ${FLOOR}) scale(${k})`}>
            <rect x="-14" y="-90" width="28" height="90" fill="#6b4226" />
            <path d="M0 -480 L-110 -180 H110 Z" fill="#2f9e57" />
            <path d="M0 -400 L-140 -90 H140 Z" fill="#3fb36a" />
          </g>
        ))}
    </g>
  );
};

const ROOMS = {
  kamar: [Kamar, KamarFG],
  kelas: [Kelas, KelasFG],
  rumah: [Rumah, RumahFG],
  kafe: [Kafe, KafeFG],
  sidang: [Sidang, SidangFG],
};
const ALL = ["kamar", "kelas", "rumah", "kafe", "sidang", "kota", "jalan", "taman", "desa", "pantai", "hutan", "gunung"];

/* ---------- Teks di layar ---------- */
const fitf = (t, base, maxW = 940, k = 0.7) => Math.min(base, maxW / (Math.max(String(t).length, 1) * k));

const Txt = ({ x, y, size, children, fill = "#ffffff", sw = 14 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={font} fontWeight="800" fontSize={size} fill={fill} stroke={INK} strokeWidth={sw} paintOrder="stroke" strokeLinejoin="round">
    {children}
  </text>
);

const Callouts = ({ items, frame, fps, heads }) => (
  <g>
    {items.slice(0, 3).map((it, k) => {
      if (frame < 6 + k * 9) return null;
      const p = spring({ frame: frame - 6 - k * 9, fps, config: { damping: 10, stiffness: 140, mass: 0.6 } });
      const teks = String(it.teks || "");
      if (it.tipe === "judul") {
        const chip = String(it.chip || "");
        const cw = chip.length * 22 + 60;
        const fs = fitf(teks, 130);
        const ty = chip ? 370 : 300;
        return (
          <g key={k} opacity={Math.min(1, p * 1.5)} transform={`translate(0 ${(1 - p) * -60})`}>
            {chip && (
              <g>
                <rect x={540 - cw / 2} y="190" width={cw} height="62" rx="31" fill="#f2b632" stroke={INK} strokeWidth="6" />
                <text x="540" y="233" textAnchor="middle" fontFamily={font} fontWeight="800" fontSize="32" fill={INK}>
                  {chip}
                </text>
              </g>
            )}
            <Txt x={540} y={ty} size={fs}>
              {teks}
            </Txt>
            <rect x={540 - Math.min(900, teks.length * fs * 0.62) / 2} y={ty + 26} width={Math.min(900, teks.length * fs * 0.62)} height="16" rx="8" fill="#e8534a" stroke={INK} strokeWidth="4" />
          </g>
        );
      }
      if (it.tipe === "burst") {
        const pts = Array.from({ length: 20 })
          .map((_, j) => {
            const a = (j * Math.PI) / 10;
            const r = j % 2 ? 120 : 165;
            return Math.cos(a) * r + "," + Math.sin(a) * r;
          })
          .join(" ");
        return (
          <g key={k} transform={`translate(800 640) scale(${p}) rotate(-8)`}>
            <polygon points={pts} fill="#ffd23f" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
            <text x="0" y="18" textAnchor="middle" fontFamily={font} fontWeight="800" fontSize={fitf(teks, 62, 250, 0.72)} fill="#d93a3a" stroke={INK} strokeWidth="2">
              {teks}
            </text>
          </g>
        );
      }
      if (it.tipe === "tag") {
        const h = heads.find((q) => q.i === it.untuk) || heads[0];
        if (!h) return null;
        const w = teks.length * 24 + 50;
        return (
          <g key={k} opacity={Math.min(1, p * 1.5)} transform={`translate(0 ${(1 - p) * 30})`}>
            <rect x={h.x - w / 2} y={h.y - 30} width={w} height="60" rx="30" fill="#ffffff" stroke={INK} strokeWidth="5" />
            <text x={h.x} y={h.y + 11} textAnchor="middle" fontFamily={font} fontWeight="800" fontSize="30" fill={INK}>
              {teks}
            </text>
          </g>
        );
      }
      const cw = teks.length * 24 + 60;
      return (
        <g key={k} opacity={Math.min(1, p * 1.5)} transform={`translate(${(1 - p) * -80} 0)`}>
          <rect x={540 - cw / 2} y={480 + k * 84} width={cw} height="64" rx="32" fill="#f2b632" stroke={INK} strokeWidth="6" />
          <text x="540" y={524 + k * 84} textAnchor="middle" fontFamily={font} fontWeight="800" fontSize="34" fill={INK}>
            {teks}
          </text>
        </g>
      );
    })}
  </g>
);

/* ---------- Adegan ---------- */
export const VektorScene = ({ scene, story, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const place = ALL.includes(scene.place) ? scene.place : "kota";
  const time = SKYC[scene.time] ? scene.time : "siang";
  const kar = Array.isArray(story.karakter) && story.karakter.length ? story.karakter : DEFAULT_K;
  const room = ROOMS[place];
  const list = (Array.isArray(scene.tokoh) && scene.tokoh.length ? scene.tokoh : [{ i: 0, pose: "berdiri", ekspresi: "netral" }]).slice(0, 3);
  const n = list.length;
  const xs = n === 1 ? [540] : n === 2 ? [340, 740] : [210, 540, 870];
  const sc = n === 1 ? 1.15 : n === 2 ? 1.0 : 0.82;
  const placed = list.map((t, k) => {
    const idx = Math.min(Math.max(Number.isInteger(t.i) ? t.i : 0, 0), kar.length - 1);
    return { k, idx, x: xs[k], c: kar[idx], pose: t.pose || "berdiri", expr: t.ekspresi || "netral", sit: t.pose === "duduk" && !!room };
  });
  const tt = Math.min(1, frame / Math.max(duration, 1));
  const kam = scene.kamera;
  const cam =
    kam === "zoom_masuk" ? { s: 1 + 0.18 * tt, x: 0 }
    : kam === "zoom_keluar" ? { s: 1.18 - 0.18 * tt, x: 0 }
    : kam === "geser_kiri" ? { s: 1.1, x: 40 - 80 * tt }
    : kam === "geser_kanan" ? { s: 1.1, x: -40 + 80 * tt }
    : { s: 1.02 + 0.02 * tt, x: 0 };
  const mp = (x, y) => [540 + (x - 540) * cam.s + cam.x, 1000 + (y - 1000) * cam.s];
  const heads = placed.map((p) => {
    const [hx, hy] = mp(p.x, FLOOR - 700 * sc);
    return { i: p.idx, x: hx, y: hy };
  });
  const person = (p) => (
    <g key={p.k} transform={`translate(${p.x} ${FLOOR}) scale(${sc})`}>
      <Chibi c={p.c} pose={p.pose === "duduk" ? "berdiri" : p.pose} expr={p.expr} frame={frame} ph={p.k * 23} />
    </g>
  );
  const RoomBg = room ? room[0] : null;
  const RoomFg = room ? room[1] : null;
  const tint = TINT[time];
  const fade = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", opacity: fade }}>
      <Audio src={staticFile(scene.audio)} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(540 1000) scale(${cam.s}) translate(-540 -1000) translate(${cam.x} 0)`}>
          {RoomBg ? <RoomBg time={time} /> : place === "kota" ? <Kota time={time} /> : <Luar place={place} time={time} frame={frame} />}
          {placed.filter((p) => p.sit).map(person)}
          {RoomFg && <RoomFg />}
          {placed.filter((p) => !p.sit).map(person)}
        </g>
        <rect x="0" y="0" width="1080" height="1920" fill={tint[0]} opacity={tint[1]} />
        <svg x="0" y="0" width="1080" height="1920" viewBox="0 0 72 128">
          <Mood mood={scene.mood} />
          {!room && <Particles cuaca={scene.cuaca} frame={frame} />}
        </svg>
        <Callouts items={Array.isArray(scene.teks_layar) ? scene.teks_layar : []} frame={frame} fps={fps} heads={heads} />
      </svg>
      {story.subtitle && (
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 80, background: "rgba(20, 16, 30, 0.8)", color: "#ffffff", borderRadius: 26, padding: "20px 28px", fontFamily: font, fontWeight: 600, fontSize: 34, lineHeight: 1.45, textAlign: "center" }}>
          {scene.text}
        </div>
      )}
    </AbsoluteFill>
  );
};
