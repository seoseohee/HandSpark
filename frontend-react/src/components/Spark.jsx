// 손끝에서 튀는 불꽃. 위쪽 부채꼴로만 퍼진다.
const COLORS = ["var(--coral)", "var(--sun)", "var(--blue)"];
const RAYS = Array.from({ length: 9 }, (_, i) => ({ angle: (i - 4) * 27, long: i % 2 === 0, color: COLORS[i % 3] }));

export default function Spark({ className = "" }) {
  return (
    <svg viewBox="-100 -100 200 200" className={"spark " + className} aria-hidden="true">
      {RAYS.map(({ angle, long, color }) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <line x1="0" x2="0" y1="-79" y2={long ? -95 : -87} stroke={color} strokeWidth="6.5" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}
