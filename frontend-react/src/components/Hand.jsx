import { useEffect, useRef, useState } from "react";

// 손 그림. 거울에 비친 오른손(엄지가 왼쪽)을 기준으로 그린다. 색은 index.css의 변수로 정한다.
// 손가락마다 [휘는 점, 끝점]만 정해 두고, 모양이 바뀌면 그 점들을 움직인다.

const BASE = {
  index: [75, 122],
  middle: [98, 118],
  ring: [121, 121],
  pinky: [142, 130],
};
const UP = {
  index: [[70, 84], [64, 46]],
  middle: [[97, 74], [96, 30]],
  ring: [[125, 80], [129, 41]],
  pinky: [[151, 100], [160, 70]],
};
const DOWN = {
  index: [[75, 138], [77, 153]],
  middle: [[98, 138], [99, 156]],
  ring: [[121, 138], [120, 155]],
  pinky: [[142, 142], [140, 154]],
};
const THUMB = {
  out: [[42, 164], [24, 124]],
  up: [[40, 168], [2, 152]],
  over: [[66, 178], [110, 174]],
  tuck: [[70, 182], [130, 172]],
};

const pose = (up, thumb, more = {}) => ({
  ...Object.fromEntries(
    Object.keys(BASE).map((k) => [k, up.includes(k) ? UP[k] : DOWN[k]])
  ),
  thumb: THUMB[thumb],
  rotate: 0,
  move: [0, 0],
  ...more,
});

export const POSES = {
  palm: pose(["index", "middle", "ring", "pinky"], "out"),
  fist: pose([], "over", { move: [0, -34] }),
  like: pose([], "up", { rotate: 74, move: [22, -28] }),
  three: pose(["index", "middle", "ring"], "tuck"),
  three2: pose(["index", "middle"], "out"),
  rock: pose(["index", "pinky"], "out"),
  call: pose(["pinky"], "out", { rotate: -8, move: [0, -14] }),
  ok: pose(["middle", "ring", "pinky"], "out", {
    index: [[36, 50], [16, 104]],
    thumb: [[26, 172], [15, 116]],
  }),
};

const mix = (a, b, t) => {
  if (typeof a === "number") return a + (b - a) * t;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t));
  return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], t)]));
};

function usePose(shape) {
  const target = POSES[shape] || POSES.palm;
  const [now, setNow] = useState(target);
  const nowRef = useRef(target);
  useEffect(() => {
    const from = nowRef.current;
    if (from === target) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf;
    const step = (t) => {
      const p = still ? 1 : Math.min(1, (t - start) / 480);
      const eased = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      nowRef.current = p === 1 ? target : mix(from, target, eased);
      setNow(nowRef.current);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return now;
}

const curve = ([x, y], [m, e]) => `M${x} ${y}Q${m[0]} ${m[1]} ${e[0]} ${e[1]}`;

export default function Hand({ shape = "palm", flip = false, className = "", title }) {
  const p = usePose(shape);
  const fingers = Object.keys(BASE).map((k) => ({
    k,
    d: curve(BASE[k], p[k]),
    end: p[k][1],
    width: k === "pinky" ? 23 : 26,
    folded: p[k][1][1] > BASE[k][1],
  }));
  const thumb = { d: curve([80, 192], p.thumb), over: p.thumb[1][0] > 66 };
  const open = fingers.filter((f) => !f.folded);
  const folded = fingers.filter((f) => f.folded);
  const palm =
    "M62 128Q62 112 80 112L134 112Q152 116 154 138L151 184Q148 212 132 218L86 218Q72 210 66 184Z";

  return (
    <svg
      viewBox="-14 6 204 256"
      className={"hand " + className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <g
        transform={`translate(${p.move[0]} ${p.move[1]}) rotate(${p.rotate} 104 166)`}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M86 200L86 240L132 240L132 200Z" fill="var(--skin-shade)" />
        {/* 손바닥과 편 손가락 */}
        <path d={palm} fill="var(--skin)" />
        {open.map((f) => <path key={f.k} d={f.d} stroke="var(--skin)" strokeWidth={f.width} />)}
        {!thumb.over && <path d={thumb.d} stroke="var(--skin)" strokeWidth={29} />}
        {/* 손금 */}
        <g stroke="var(--skin-line)" strokeWidth="3.5">
          {!thumb.over && <path d="M85 206Q99 186 88 160" />}
          {folded.length === 0 && <path d="M96 152Q120 161 143 148" />}
        </g>
        {/* 접은 손가락: 아래쪽에 옅은 그늘을 깔아 겹친 느낌만 낸다 */}
        {folded.map((f) => (
          <path key={f.k} d={f.d} stroke="var(--skin-line)" strokeWidth={f.width + 3} />
        ))}
        {folded.map((f) => (
          <path key={f.k} d={f.d} stroke="var(--skin-top)" strokeWidth={f.width - 3} />
        ))}
        {thumb.over && (
          <>
            <path d={thumb.d} stroke="var(--skin-line)" strokeWidth={31} />
            <path d={thumb.d} stroke="var(--skin-top)" strokeWidth={26} />
          </>
        )}
        {/* 소매 */}
        <rect x="70" y="226" width="78" height="32" rx="11" fill="var(--cuff)" />
        <rect x="70" y="242" width="78" height="5" fill="var(--cuff-line)" />
      </g>
    </svg>
  );
}

/** 한 손 또는 두 손 미션 그림 */
export function HandPair({ hands, className = "", title }) {
  return (
    <span className={"hand-pair " + className} role={title ? "img" : undefined} aria-label={title}>
      {hands.map((h, i) => (
        <Hand key={i} shape={h} flip={hands.length > 1 && i === 1} />
      ))}
    </span>
  );
}
