import { HandShape } from "./Hand.jsx";

// 첫 화면의 할머니. 든 손이 게임의 손 모양을 하나씩 보여 준다. (640 x 600 칸)

// 뽀글뽀글한 파마머리: [x, y, 반지름]
const CURLS = [
  [318, 232, 34], [308, 184, 38], [328, 136, 42], [370, 104, 44], [420, 92, 46], [470, 104, 44],
  [512, 136, 42], [532, 184, 38], [522, 232, 34], [352, 160, 40], [398, 134, 44], [446, 134, 44], [490, 160, 40],
];
const SWIRLS = [
  "M312 190q8-16 24-10", "M332 138q12-16 28-6", "M378 106q12-14 28-4", "M428 96q14-12 28 0",
  "M480 116q14-8 24 6", "M516 172q12-4 16 10", "M392 142q12-12 26-2", "M448 146q12-10 24 2",
];

// 든 손 위로 튀는 불꽃: [각도, 색]
const RAYS = [
  [-84, "var(--coral)"], [-56, "var(--sun)"], [-28, "#fff"], [0, "var(--coral)"], [28, "var(--sun)"],
];

export default function Elder({ shape }) {
  return (
    <svg viewBox="0 0 640 600" className="elder" aria-hidden="true">
      <circle cx="330" cy="336" r="284" fill="var(--ring)" />

      {/* 뒷머리 */}
      <g fill="var(--hair)">
        {CURLS.map(([x, y, r]) => <circle key={x + "-" + y} cx={x} cy={y} r={r} />)}
      </g>

      {/* 몸 */}
      <path d="M230 640C232 506 288 440 372 424L468 424C556 440 606 506 612 640Z" fill="var(--knit)" />
      <path d="M382 420L420 486L458 420Z" fill="#fff" />
      <path d="M374 424C384 462 402 492 420 510C438 492 456 462 466 424" fill="none" stroke="var(--knit-line)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M420 510V640" stroke="var(--knit-line)" strokeWidth="6" />
      <g fill="#fff"><circle cx="438" cy="538" r="7" /><circle cx="438" cy="576" r="7" /></g>

      {/* 목 */}
      <path d="M386 350H454V414C454 436 386 436 386 414Z" fill="var(--skin-shade)" />

      {/* 얼굴 */}
      <circle cx="322" cy="262" r="20" fill="var(--skin-shade)" />
      <circle cx="518" cy="262" r="20" fill="var(--skin-shade)" />
      <path d="M328 236C328 170 366 142 420 142C474 142 512 170 512 236C512 316 474 376 420 376C366 376 328 316 328 236Z" fill="var(--skin)" />
      <g fill="#fff"><circle cx="320" cy="286" r="7" /><circle cx="520" cy="286" r="7" /></g>

      {/* 앞머리 */}
      <g fill="var(--hair)">
        <circle cx="350" cy="176" r="32" /><circle cx="392" cy="154" r="34" /><circle cx="440" cy="152" r="34" />
        <circle cx="486" cy="174" r="32" /><circle cx="330" cy="212" r="22" /><circle cx="510" cy="212" r="22" />
      </g>
      <g fill="none" stroke="var(--hair-line)" strokeWidth="5" strokeLinecap="round">
        {SWIRLS.map((d) => <path key={d} d={d} />)}
      </g>

      {/* 볼, 눈, 코, 입 */}
      <g fill="var(--coral)" opacity=".42"><circle cx="362" cy="300" r="21" /><circle cx="478" cy="300" r="21" /></g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#b9c2d3" strokeWidth="6"><path d="M360 222q16-10 32-3" /><path d="M448 219q16-7 32 3" /></g>
        <g stroke="var(--ink)" strokeWidth="6"><path d="M362 262q15-17 30 0" /><path d="M448 262q15-17 30 0" /></g>
        <g stroke="var(--ink)" strokeWidth="4.5" opacity=".85">
          <circle cx="377" cy="258" r="31" /><circle cx="463" cy="258" r="31" /><path d="M408 254q12-8 24 0M346 252l-20-6M494 252l20-6" />
        </g>
        <path d="M420 278q-8 18 3 21" stroke="var(--skin-line)" strokeWidth="5" />
        <g stroke="var(--skin-line)" strokeWidth="3.6"><path d="M390 304q-9 10-8 22M450 304q9 10 8 22" /><path d="M392 194q28-7 56 0" /></g>
      </g>
      <path d="M392 322Q420 332 448 322Q444 352 420 352Q396 352 392 322Z" fill="#a8362b" />
      <path d="M397 324Q420 333 443 324Q442 333 420 335Q398 333 397 324Z" fill="#fff" />

      {/* 든 팔과 손 */}
      <path d="M352 640H262C176 632 134 566 138 432L206 432C206 476 214 502 246 508L330 500Z" fill="var(--knit)" />
      <path d="M246 508C222 504 208 488 206 456" fill="none" stroke="var(--knit-line)" strokeWidth="6" strokeLinecap="round" />
      <g key={shape} className="spark" transform="translate(178 268)">
        {RAYS.map(([angle, color]) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <line x1="0" x2="0" y1="-116" y2="-138" stroke={color} strokeWidth="9" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <g transform="translate(288 148) scale(-1.03 1.03)"><HandShape shape={shape} fixed /></g>
    </svg>
  );
}
