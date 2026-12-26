import { useEffect, useRef, useState } from "react";

// 손 그림. 거울에 비친 오른손(엄지가 왼쪽)을 기준으로 그린다. 색은 index.css의 변수로 정한다.
// 손가락마다 뿌리, 두 마디, 끝의 네 점만 정해 두고, 모양이 바뀌면 그 점들을 움직인다.

const UP = {
  index: [[77, 154], [72, 110], [69, 80], [66, 53]],
  middle: [[102, 150], [101, 100], [100, 67], [99, 38]],
  ring: [[127, 152], [129, 106], [131, 75], [133, 48]],
  pinky: [[150, 162], [157, 125], [161, 101], [165, 79]],
};
const DOWN = {
  index: [[77, 126], [77, 138], [77, 150], [78, 162]],
  middle: [[102, 120], [102, 134], [102, 148], [102, 162]],
  ring: [[127, 123], [127, 136], [127, 149], [126, 161]],
  pinky: [[150, 134], [150, 144], [150, 154], [148, 163]],
};
const THUMB = {
  out: [[106, 216], [67, 192], [42, 165], [26, 135]],
  up: [[106, 214], [66, 196], [33, 185], [1, 180]],
  over: [[92, 226], [77, 202], [96, 184], [126, 178]],
  tuck: [[96, 226], [84, 203], [110, 184], [143, 174]],
};
const WIDTH = {
  index: [28, 27, 25.5, 23],
  middle: [28, 27.5, 26, 23.5],
  ring: [28, 27, 25.5, 23],
  pinky: [26, 24, 22, 20],
  thumb: [50, 40, 31, 27],
};
const FINGERS = Object.keys(UP);

const pose = (up, thumb, more = {}) => ({
  ...Object.fromEntries(FINGERS.map((k) => [k, up.includes(k) ? UP[k] : DOWN[k]])),
  thumb: THUMB[thumb],
  rotate: 0,
  move: [0, 0],
  ...more,
});

export const POSES = {
  palm: pose(FINGERS, "out"),
  fist: pose([], "over", { move: [0, -40] }),
  like: pose([], "up", { rotate: 68, move: [16, -30] }),
  three: pose(["index", "middle", "ring"], "tuck"),
  three2: pose(["index", "middle"], "out"),
  rock: pose(["index", "pinky"], "out"),
  call: pose(["pinky"], "out", { move: [0, -20] }),
  ok: pose(["middle", "ring", "pinky"], "out", {
    index: [[77, 154], [60, 108], [33, 99], [20, 139]],
    thumb: [[106, 216], [66, 196], [37, 176], [21, 143]],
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

/** 네 점을 부드럽게 잇는 곡선 위의 점, 방향, 굵기 (u: 0~3) */
function along(pts, widths, u) {
  const i = Math.min(2, Math.floor(u));
  const t = u - i;
  const at = (k) => pts[Math.max(0, Math.min(3, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const f = (k) =>
    0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
  const g = (k) =>
    0.5 * (c[k] - a[k] + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t);
  const len = Math.hypot(g(0), g(1)) || 1;
  return { x: f(0), y: f(1), dx: g(0) / len, dy: g(1) / len, r: (widths[i] + (widths[i + 1] - widths[i]) * t) / 2 };
}

/** 뿌리는 굵고 끝은 가는 손가락 윤곽 */
function finger(pts, widths) {
  const N = 18;
  const s = Array.from({ length: N + 1 }, (_, i) => along(pts, widths, (i / N) * 3));
  const p = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const left = s.map((q) => p(q.x + q.dy * q.r, q.y - q.dx * q.r));
  const right = s.map((q) => p(q.x - q.dy * q.r, q.y + q.dx * q.r)).reverse();
  const [first, last] = [s[0], s[N]];
  return `M${left.join("L")}A${last.r} ${last.r} 0 0 1 ${right[0]}L${right.slice(1).join("L")}A${first.r} ${first.r} 0 0 1 ${left[0]}Z`;
}

/** 손바닥 위로 접은 엄지: 뿌리 쪽은 손바닥과 이어지도록 선을 열어 둔다 */
function thumbEdge(pts, widths) {
  const N = 16;
  const s = Array.from({ length: N + 1 }, (_, i) => along(pts, widths, 1.15 + (i / N) * 1.85));
  const p = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const left = s.map((q) => p(q.x + q.dy * q.r, q.y - q.dx * q.r));
  const right = s.map((q) => p(q.x - q.dy * q.r, q.y + q.dx * q.r)).reverse();
  return `M${left.join("L")}A${s[N].r} ${s[N].r} 0 0 1 ${right.slice(0, -3).join("L")}`;
}

/** 손가락 마디 주름. 구부린 손가락에는 그리지 않는다 */
function crease(pts, widths, u) {
  const run = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
  if (run < 70) return "";
  const q = along(pts, widths, u);
  const h = q.r * 0.58;
  return `M${q.x + q.dy * h} ${q.y - q.dx * h}Q${q.x - q.dx * 3} ${q.y - q.dy * 3} ${q.x - q.dy * h} ${q.y + q.dx * h}`;
}

const PALM =
  "M63 156C62 136 68 132 80 132L148 134C162 136 166 146 165 160C164 188 162 210 152 234C148 244 147 252 147 264L91 264C91 252 88 244 82 236C68 216 64 190 63 156Z";

/** 다른 그림 안에 넣을 수 있는 손 (240 x 300 칸). fixed면 손목을 제자리에 둔다 */
export function HandShape({ shape, fixed = false }) {
  const p = usePose(shape);
  const parts = FINGERS.map((k) => ({
    k, pts: p[k], w: WIDTH[k], d: finger(p[k], WIDTH[k]), folded: p[k][3][1] > p[k][0][1],
  }));
  const thumb = finger(p.thumb, WIDTH.thumb);
  const over = p.thumb[3][0] > 66;
  const open = parts.filter((f) => !f.folded);
  const folded = parts.filter((f) => f.folded);
  const line = { fill: "none", stroke: "var(--skin-line)", strokeWidth: 2.6, strokeLinecap: "round" };

  return (
    <g transform={`translate(${fixed ? 0 : p.move[0]} ${fixed ? 0 : p.move[1]}) rotate(${p.rotate} 112 196)`} strokeLinejoin="round">
      <path d="M91 250H147V282H91Z" fill="var(--skin)" />
      <g fill="var(--skin)">
        {open.map((f) => <path key={f.k} d={f.d} />)}
        <path d={PALM} />
        {!over && <path d={thumb} />}
      </g>
      <g {...line}>
        {open.map((f) => <path key={f.k} d={crease(f.pts, f.w, 1.02) + crease(f.pts, f.w, 1.98)} />)}
        {!over && <path d="M72 178C98 178 112 204 103 244" />}
        {folded.length === 0 && <path d="M84 174C106 188 134 184 157 166" />}
      </g>
      {folded.map((f) => (
        <path key={f.k} d={f.d} fill="var(--skin-top)" stroke="var(--skin-line)" strokeWidth="3" />
      ))}
      {over && (
        <>
          <path d={thumb} fill="var(--skin)" />
          <path d={thumbEdge(p.thumb, WIDTH.thumb)} {...line} strokeWidth="3" />
        </>
      )}
      <rect x="79" y="262" width="80" height="34" rx="12" fill="var(--cuff)" />
      <rect x="79" y="280" width="80" height="5" fill="var(--cuff-line)" />
    </g>
  );
}

export default function Hand({ shape = "palm", flip = false, className = "", title }) {
  return (
    <svg
      viewBox="0 14 216 288"
      className={"hand " + className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <HandShape shape={shape} />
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
