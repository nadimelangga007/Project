import React, { useRef, useState } from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadOrb } from "@remotion/google-fonts/Orbitron";
import { loadFont as loadFre } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadExo } from "@remotion/google-fonts/Exo2";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

const fOrb = loadOrb("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
const fFre = loadFre("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
const fExo = loadExo("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
const fLora = loadLora("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;

export const THEMES = {
  synthwave: {
    font: fOrb,
    wf: 0.95,
    text: "#ffffff",
    a1: "#ff2bd6",
    a2: "#00e5ff",
    a3: "#ffd23f",
    bars: ["#ff2bd6", "#00e5ff", "#ffd23f", "#b388ff", "#ff8a5c", "#7dff9a"],
    card: "rgba(24, 6, 56, 0.78)",
    cardText: "#ffffff",
    numText: "#10101c",
    fx: "glow",
    iso: false,
  },
  papercut: {
    font: fFre,
    wf: 0.64,
    text: "#fff7e8",
    a1: "#f6a45a",
    a2: "#7ed0c6",
    a3: "#e76f51",
    bars: ["#f6a45a", "#e76f51", "#7ed0c6", "#f2d16b", "#9bc4e2", "#c9b3e8"],
    card: "#fff7e8",
    cardText: "#1f2a44",
    numText: "#1f2a44",
    fx: "paper",
    iso: false,
  },
  isometric: {
    font: fFre,
    wf: 0.64,
    text: "#2b2d42",
    a1: "#ef6f6c",
    a2: "#5aa9e6",
    a3: "#ffc857",
    bars: ["#ef6f6c", "#5aa9e6", "#ffc857", "#6bbf8a", "#9b7bd1", "#f08a4b"],
    card: "#fff9ea",
    cardText: "#2b2d42",
    numText: "#ffffff",
    fx: "none",
    iso: true,
  },
  glow: {
    font: fExo,
    wf: 0.62,
    text: "#e8f4ff",
    a1: "#ffb347",
    a2: "#4fd1ff",
    a3: "#b388ff",
    bars: ["#4fd1ff", "#ffb347", "#b388ff", "#7dffb0", "#ff7aa8", "#ffe66d"],
    card: "rgba(8, 16, 40, 0.8)",
    cardText: "#e8f4ff",
    numText: "#06101f",
    fx: "glow",
    iso: false,
  },
  maths: {
    font: fLora,
    wf: 0.6,
    text: "#2a2a2a",
    a1: "#c0532f",
    a2: "#2b6a8f",
    a3: "#5a8a3a",
    bars: ["#c0532f", "#2b6a8f", "#5a8a3a", "#d9a441", "#7a5aa8", "#3a8a8a"],
    card: "#fffaf0",
    cardText: "#2a2a2a",
    numText: "#ffffff",
    fx: "none",
    iso: false,
  },
};

const fit = (len, base, maxW = 940, k = 0.8) => Math.min(base, maxW / (Math.max(len, 1) * k));

const wrap = (s, max) => {
  const lines = [];
  let cur = "";
  String(s)
    .split(" ")
    .forEach((w) => {
      const next = cur ? cur + " " + w : w;
      if (next.length > max && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = next;
      }
    });
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
};

export const Defs = () => (
  <defs>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="7" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="psh" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#000000" floodOpacity="0.35" />
    </filter>
  </defs>
);

const SynthBg = ({ frame }) => {
  const H = 1060;
  const off = (frame * 0.015) % 1;
  const lines = [];
  for (let i = 0; i < 12; i++) {
    const t = (i + off) / 12;
    const y = H + (1920 - H) * t * t;
    lines.push(<line key={"h" + i} x1="0" y1={y} x2="1080" y2={y} stroke="#ff2bd6" strokeWidth={2 + t * 5} opacity={0.3 + 0.7 * t} />);
  }
  for (let j = -9; j <= 9; j++) {
    lines.push(<line key={"v" + j} x1={540 + j * 36} y1={H} x2={540 + j * 280} y2="1920" stroke="#ff2bd6" strokeWidth="3" opacity="0.65" />);
  }
  const mount = `0,${H} 90,${H - 90} 170,${H - 40} 260,${H - 170} 360,${H - 60} 450,${H} 630,${H} 720,${H - 150} 820,${H - 70} 930,${H - 200} 1010,${H - 80} 1080,${H}`;
  return (
    <g>
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0226" />
          <stop offset="0.5" stopColor="#3a0a6e" />
          <stop offset="0.8" stopColor="#c0187a" />
          <stop offset="1" stopColor="#ff8a3c" />
        </linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe14d" />
          <stop offset="1" stopColor="#ff2b8a" />
        </linearGradient>
        <mask id="slit" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
          <rect x="0" y="0" width="1080" height="1920" fill="#ffffff" />
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x="0" y={H - 250 + 30 + i * 38} width="1080" height={5 + i * 5} fill="#000000" />
          ))}
        </mask>
      </defs>
      <rect x="0" y="0" width="1080" height={H} fill="url(#sg)" />
      {Array.from({ length: 30 }).map((_, i) => (
        <circle key={i} cx={(i * 173) % 1080} cy={(i * 97) % 640} r={2 + (i % 3)} fill="#ffffff" opacity={0.4 + 0.5 * Math.abs(Math.sin((frame + i * 11) / 20))} />
      ))}
      <circle cx="540" cy={H - 250} r="300" fill="url(#sun)" mask="url(#slit)" />
      <rect x="0" y={H} width="1080" height={1920 - H} fill="#14022e" />
      {lines}
      <polygon points={mount} fill="#1c0640" stroke="#ff2bd6" strokeWidth="4" strokeLinejoin="round" />
    </g>
  );
};

const PaperBg = ({ frame }) => {
  const layers = [["#24466b", 900], ["#2f6384", 1060], ["#3f8794", 1230], ["#69a99b", 1420], ["#a0c9a8", 1620]];
  return (
    <g>
      <rect x="0" y="0" width="1080" height="1920" fill="#16304f" />
      <circle cx="800" cy="520" r="130" fill="#f6e7b4" filter="url(#psh)" />
      {layers.map(([c, y], i) => {
        const yy = y + Math.sin(frame / 45 + i * 1.3) * 26;
        return <path key={i} d={`M0 ${yy} Q270 ${yy - 110} 540 ${yy} T1080 ${yy} L1080 1920 L0 1920 Z`} fill={c} filter="url(#psh)" />;
      })}
    </g>
  );
};

const IsoBg = () => (
  <g>
    <rect x="0" y="0" width="1080" height="1920" fill="#f2e8cf" />
    <g stroke="#dccfa8" strokeWidth="2">
      {Array.from({ length: 36 }).map((_, i) => {
        const c = -600 + i * 110;
        return (
          <g key={i}>
            <line x1="0" y1={c} x2="1080" y2={c + 540} />
            <line x1="0" y1={c + 600} x2="1080" y2={c + 60} />
          </g>
        );
      })}
    </g>
  </g>
);

const GlowBg = ({ frame }) => (
  <g>
    <defs>
      <radialGradient id="gg" cx="50%" cy="45%" r="75%">
        <stop offset="0" stopColor="#10224f" />
        <stop offset="1" stopColor="#03050d" />
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="1080" height="1920" fill="url(#gg)" />
    {Array.from({ length: 22 }).map((_, i) => (
      <circle key={i} cx={(i * 211) % 1080} cy={1920 - ((i * 337 + frame * (1 + (i % 4) * 0.5)) % 1920)} r={3 + (i % 3) * 2} fill="#4fd1ff" opacity="0.35" />
    ))}
  </g>
);

const MathBg = () => (
  <g>
    <rect x="0" y="0" width="1080" height="1920" fill="#f1e9d8" />
    <g stroke="#e0d4b8" strokeWidth="1.5">
      {Array.from({ length: 33 }).map((_, i) => (
        <line key={"h" + i} x1="0" y1={i * 60} x2="1080" y2={i * 60} />
      ))}
      {Array.from({ length: 19 }).map((_, i) => (
        <line key={"v" + i} x1={i * 60} y1="0" x2={i * 60} y2="1920" />
      ))}
    </g>
  </g>
);

export const BGS = { synthwave: SynthBg, papercut: PaperBg, isometric: IsoBg, glow: GlowBg, maths: MathBg };

const Heading = ({ P, judul, sub, y, size, pr, max }) => {
  const lines = wrap(judul, max);
  const longest = Math.max(...lines.map((l) => l.length), 1);
  const fs = Math.min(size, 900 / (longest * (P.wf || 0.62)));
  return (
    <g opacity={pr} transform={`translate(0 ${(1 - pr) * 50})`}>
      {lines.map((l, i) => (
        <text key={i} x="540" y={y + i * fs * 1.15} textAnchor="middle" fontFamily={P.font} fontWeight="700" fontSize={fs} fill={P.text}>
          {l}
        </text>
      ))}
      {sub ? (
        <text x="540" y={y + lines.length * fs * 1.15 + 30} textAnchor="middle" fontFamily={P.font} fontSize={fit(sub.length, 46)} fill={P.text} opacity="0.75">
          {sub}
        </text>
      ) : null}
    </g>
  );
};

const Angka = ({ P, v, pr }) => {
  const nilai = Number(v.nilai) || 0;
  const shown = Math.round(nilai * pr);
  const teks = shown.toLocaleString("id-ID") + (v.satuan || "");
  const fs = Math.min(380, 880 / (Math.max(teks.length, 1) * (P.wf || 0.62)));
  return (
    <g>
      <text x="540" y="1040" textAnchor="middle" fontFamily={P.font} fontWeight="800" fontSize={fs} fill={P.a1}>
        {teks}
      </text>
      <text x="540" y="1180" textAnchor="middle" fontFamily={P.font} fontSize={fit((v.label || "").length, 58)} fill={P.text} opacity="0.9">
        {v.label}
      </text>
    </g>
  );
};

const Bars = ({ P, data, pr }) => {
  const list = data.slice(0, 6);
  const n = list.length;
  const max = Math.max(...list.map((d) => Number(d.nilai) || 0), 1);
  const slot = 900 / n;
  const w = Math.min(150, slot * 0.62);
  const base = 1450;
  return (
    <g>
      <line x1="90" y1={base} x2="990" y2={base} stroke={P.text} strokeWidth="4" opacity="0.5" />
      {list.map((d, i) => {
        const nilai = Number(d.nilai) || 0;
        const p = Math.max(0, Math.min(1, pr * 1.5 - i * 0.12));
        const h = 760 * (nilai / max) * p;
        const x = 90 + slot * i + (slot - w) / 2;
        const y = base - h;
        const col = P.bars[i % P.bars.length];
        const dep = w * 0.45;
        return (
          <g key={i}>
            {P.iso ? (
              <g>
                <polygon points={`${x},${y} ${x + dep},${y - dep * 0.6} ${x + w + dep},${y - dep * 0.6} ${x + w},${y}`} fill={col} opacity="0.7" />
                <polygon points={`${x + w},${y} ${x + w + dep},${y - dep * 0.6} ${x + w + dep},${base - dep * 0.6} ${x + w},${base}`} fill={col} opacity="0.55" />
                <rect x={x} y={y} width={w} height={h} fill={col} />
              </g>
            ) : (
              <rect x={x} y={y} width={w} height={h} rx="10" fill={col} />
            )}
            <text x={x + w / 2} y={y - (P.iso ? dep : 0) - 24} textAnchor="middle" fontFamily={P.font} fontWeight="700" fontSize="46" fill={P.text}>
              {Math.round(nilai * p)}
            </text>
            <text x={x + w / 2} y={base + 64} textAnchor="middle" fontFamily={P.font} fontSize={fit((d.label || "").length, 40, slot, 0.6)} fill={P.text}>
              {d.label}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const Donut = ({ P, v, pr }) => {
  const nilai = Math.max(0, Math.min(100, Number(v.nilai) || 0));
  const r = 270;
  const C = 2 * Math.PI * r;
  return (
    <g>
      <circle cx="540" cy="980" r={r} fill="none" stroke={P.text} strokeOpacity="0.15" strokeWidth="100" />
      <circle cx="540" cy="980" r={r} fill="none" stroke={P.a1} strokeWidth="100" strokeLinecap="round" strokeDasharray={`${C * (nilai / 100) * pr} ${C}`} transform="rotate(-90 540 980)" />
      <text x="540" y="1040" textAnchor="middle" fontFamily={P.font} fontWeight="800" fontSize="210" fill={P.text}>
        {Math.round(nilai * pr)}%
      </text>
      <text x="540" y="1420" textAnchor="middle" fontFamily={P.font} fontSize={fit((v.label || "").length, 56)} fill={P.text} opacity="0.9">
        {v.label}
      </text>
    </g>
  );
};

const Langkah = ({ P, items, frame, duration }) => {
  const list = items.slice(0, 5);
  const n = list.length;
  const span = Math.max(duration * 0.6, 30);
  return (
    <g>
      {list.map((t, i) => {
        const start = Math.round((i / n) * span * 0.8);
        const p = Math.max(0, Math.min(1, (frame - start) / 14));
        const y = 560 + i * 200;
        return (
          <g key={i} opacity={p} transform={`translate(${(1 - p) * -60} 0)`}>
            <circle cx="170" cy={y} r="62" fill={P.bars[i % P.bars.length]} />
            <text x="170" y={y + 24} textAnchor="middle" fontFamily={P.font} fontWeight="800" fontSize="70" fill={P.numText}>
              {i + 1}
            </text>
            {i < n - 1 && <line x1="170" y1={y + 64} x2="170" y2={y + 136} stroke={P.text} strokeOpacity="0.4" strokeWidth="6" strokeDasharray="12 10" />}
            <text x="270" y={y + 18} textAnchor="start" fontFamily={P.font} fontSize={fit(t.length, 54, 740, 0.58)} fill={P.text}>
              {t}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const Atom = ({ P, v, frame, pr }) => {
  const sh = (Array.isArray(v.elektron) && v.elektron.length ? v.elektron : [2, 8, 1]).slice(0, 4);
  const cx = 540;
  const cy = 960;
  const total = sh.reduce((a, b) => a + b, 0);
  return (
    <g>
      {sh.map((cnt, i) => {
        const r = 150 + i * 100;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r * pr} fill="none" stroke={P.a2} strokeOpacity="0.55" strokeWidth="4" />
            {Array.from({ length: cnt }).map((_, k) => {
              const a = frame * (0.035 - i * 0.006) + (k * 2 * Math.PI) / cnt + i;
              return <circle key={k} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r="17" fill={P.a1} opacity={pr} />;
            })}
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="64" fill={P.a3} />
      <text x={cx} y={cy + 20} textAnchor="middle" fontFamily={P.font} fontWeight="800" fontSize="56" fill={P.numText}>
        {"+" + total}
      </text>
      <text x="540" y="1490" textAnchor="middle" fontFamily={P.font} fontWeight="700" fontSize={fit((v.unsur || "").length, 64)} fill={P.text}>
        {v.unsur}
      </text>
      <text x="540" y="1550" textAnchor="middle" fontFamily={P.font} fontSize="44" fill={P.text} opacity="0.8">
        {"Elektron: " + sh.join(" - ")}
      </text>
    </g>
  );
};

const Visual = ({ P, v, frame, pr, duration }) => {
  const t = v.tipe;
  if (!t || t === "judul") {
    const has = Array.isArray(v.gambar) && v.gambar.length > 0;
    return (
      <g>
        <Heading P={P} judul={v.judul || ""} sub={v.sub} y={has ? 330 : 860} size={has ? 100 : 130} pr={pr} max={has ? 14 : 12} />
        {has && (
          <foreignObject x="0" y="0" width="1080" height="1920">
            <GambarLayer P={P} items={v.gambar.slice(0, 3)} frame={frame} duration={duration} panah={v.panah} sc={0.8} dy={260} />
          </foreignObject>
        )}
      </g>
    );
  }
  return (
    <g>
      <Heading P={P} judul={v.judul || ""} sub={v.sub} y={250} size={76} pr={pr} max={18} />
      {t === "angka" && <Angka P={P} v={v} pr={pr} />}
      {t === "bar" && Array.isArray(v.data) && <Bars P={P} data={v.data} pr={pr} />}
      {t === "donut" && <Donut P={P} v={v} pr={pr} />}
      {t === "langkah" && Array.isArray(v.items) && <Langkah P={P} items={v.items} frame={frame} duration={duration} />}
      {t === "atom" && <Atom P={P} v={v} frame={frame} pr={pr} />}
      {t === "gambar" && Array.isArray(v.gambar) && (
        <foreignObject x="0" y="0" width="1080" height="1920">
          <GambarLayer P={P} items={v.gambar} frame={frame} duration={duration} panah={v.panah} sc={1} dy={0} />
        </foreignObject>
      )}
    </g>
  );
};


const twUrl = (e) => {
  let s = String(e);
  if (!s.includes("\u200d")) s = s.replace(/\ufe0f/g, "");
  const cps = Array.from(s).map((c) => c.codePointAt(0).toString(16)).join("-");
  return "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/" + cps + ".svg";
};

const Emo = ({ e, size }) => {
  const [handle] = useState(() => delayRender("emoji"));
  const fin = useRef(false);
  const [ok, setOk] = useState(true);
  const done = () => {
    if (!fin.current) {
      fin.current = true;
      continueRender(handle);
    }
  };
  if (!ok) return <div style={{ width: size, height: size }} />;
  return (
    <img
      ref={(el) => {
        if (el && el.complete) done();
      }}
      src={twUrl(e)}
      width={size}
      height={size}
      onLoad={done}
      onError={() => {
        setOk(false);
        done();
      }}
      style={{ display: "block" }}
    />
  );
};

const CENTERS = {
  1: [[540, 940]],
  2: [[300, 940], [780, 940]],
  3: [[200, 940], [540, 940], [880, 940]],
  4: [[320, 760], [760, 760], [320, 1190], [760, 1190]],
};
const PLATE = { 1: 560, 2: 400, 3: 260, 4: 360 };

const GambarLayer = ({ P, items, frame, duration, panah, sc, dy }) => {
  const { fps } = useVideoConfig();
  const list = items.slice(0, 4);
  const n = list.length;
  const pos = CENTERS[n];
  const plate = PLATE[n] * sc;
  const at = (it, off) => Math.max(0, Math.round((Number(it.muncul) || 0) * duration * 0.8) - off);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
      {list.map((it, i) => {
        const a = at(it, 6);
        const s = spring({ frame: Math.max(0, frame - a), fps, config: { damping: 11, stiffness: 120, mass: 0.7 } });
        const [x, y] = pos[i];
        const bob = Math.sin(frame / 18 + i) * 8 * Math.min(1, s);
        const label = it.label || "";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - plate / 2,
              top: y + dy - plate / 2 + bob,
              width: plate,
              textAlign: "center",
              opacity: frame < a ? 0 : Math.min(1, s * 1.6),
              transform: "scale(" + s + ")",
            }}
          >
            <div
              style={{
                width: plate,
                height: plate,
                borderRadius: "50%",
                background: P.card,
                border: "8px solid " + P.a1,
                boxShadow: P.fx === "glow" ? "0 0 50px " + P.a1 : "0 16px 34px rgba(0, 0, 0, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {it.file ? (
                <Img src={staticFile(it.file)} style={{ width: plate, height: plate, borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <Emo e={it.emoji} size={plate * 0.62} />
              )}
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: P.font,
                fontWeight: 700,
                fontSize: Math.min(52, (plate * 1.2) / Math.max(label.length * (P.wf || 0.62), 1)),
                color: P.text,
                textShadow: P.fx === "glow" ? "0 0 18px " + P.a1 : "none",
              }}
            >
              {label}
            </div>
          </div>
        );
      })}
      {panah &&
        n >= 2 &&
        n <= 3 &&
        pos.slice(0, n - 1).map(([x, y], i) => {
          const p = Math.max(0, Math.min(1, (frame - at(list[i + 1], 14)) / 10));
          return (
            <svg key={"ar" + i} width="90" height="80" viewBox="0 0 120 80" style={{ position: "absolute", left: (x + pos[i + 1][0]) / 2 - 45, top: y + dy - 40, opacity: p }}>
              <path d="M10 40 H90 M68 14 L100 40 L68 66" stroke={P.a2} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          );
        })}
    </div>
  );
};

export const ExplainScene = ({ text, audio, visual, gaya, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const key = THEMES[gaya] ? gaya : "glow";
  const P = THEMES[key];
  const Bg = BGS[key];
  const pr = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 36 });
  const fade = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const count = Math.floor(interpolate(frame, [0, duration * 0.75], [0, text.length], { extrapolateRight: "clamp" }));
  const filter = P.fx === "glow" ? "url(#glow)" : P.fx === "paper" ? "url(#psh)" : undefined;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", opacity: fade }}>
      <Audio src={staticFile(audio)} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs />
        <Bg frame={frame} />
        <g filter={filter}>
          <Visual P={P} v={visual || {}} frame={frame} pr={pr} duration={duration} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          bottom: 90,
          background: P.card,
          color: P.cardText,
          borderRadius: 26,
          padding: "24px 32px",
          fontFamily: P.font,
          fontSize: 34,
          lineHeight: 1.5,
          boxShadow: "0 8px 0 rgba(0, 0, 0, 0.25)",
        }}
      >
        <span>{text.slice(0, count)}</span>
        <span style={{ opacity: 0 }}>{text.slice(count)}</span>
      </div>
    </AbsoluteFill>
  );
};
