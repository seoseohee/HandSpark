import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChartNoAxesColumn, ChevronLeft, CircleHelp, House, LayoutGrid, X } from "lucide-react";
import Hand from "./Hand.jsx";
import { HANDS } from "../data/missions.js";

function HelpDialog({ dialogRef }) {
  const close = () => dialogRef.current?.close();
  return (
    <dialog
      ref={dialogRef}
      className="help"
      aria-labelledby="help-title"
      onClick={(e) => { if (e.target === dialogRef.current) close(); }}
    >
      <div className="help-body">
        <div className="help-head">
          <h2 id="help-title">게임 방법</h2>
          <button className="btn-soft" onClick={close}><X aria-hidden="true" />닫기</button>
        </div>
        <ol className="help-steps">
          <li>화면에 나온 손 그림을 봅니다.</li>
          <li>카메라 앞에서 같은 모양을 만듭니다. 손목까지 보이면 더 잘 알아봅니다.</li>
          <li>맞으면 다음 손으로 넘어갑니다. 한 문제에 10초씩, 모두 다섯 문제입니다.</li>
        </ol>
        <ul className="help-hands">
          {Object.entries(HANDS).map(([k, h]) => (
            <li key={k}>
              <div className="disc"><Hand shape={k} /></div>
              <strong>{h.name}</strong>
              <span>{h.how}</span>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

const TABS = [
  { key: "home", to: "/", label: "홈", Icon: House },
  { key: "level", to: "/level", label: "단계 고르기", Icon: LayoutGrid },
  { key: "result", to: "/result", label: "내 기록", Icon: ChartNoAxesColumn },
];

/** 넓은 화면에서는 머리글 안에, 휴대폰에서는 아래에 붙는 메뉴 */
function Tabs({ active }) {
  return (
    <nav className="tabs" aria-label="메뉴">
      {TABS.map(({ key, to, label, Icon }) => (
        <Link key={key} to={to} className="tab" aria-current={active === key ? "page" : undefined}>
          <Icon aria-hidden="true" />{label}
        </Link>
      ))}
    </nav>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="logo">
      <g strokeWidth="5.4" strokeLinecap="round">
        <path d="M20 4v9M20 27v9" stroke="var(--blue)" />
        <path d="M4 20h9M27 20h9" stroke="var(--blue)" />
        <path d="M8.7 8.7l5.6 5.6M25.7 25.7l5.6 5.6" stroke="var(--sun)" />
        <path d="M31.3 8.7l-5.6 5.6M14.3 25.7l-5.6 5.6" stroke="var(--coral)" />
      </g>
    </svg>
  );
}

export function Header({ active, back, children }) {
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  return (
    <header className="header">
      {back ? (
        <button className="btn-soft" onClick={() => navigate(back.to)}>
          <ChevronLeft aria-hidden="true" />{back.label}
        </button>
      ) : (
        <Link to="/" className="brand"><Logo />Hand Spark</Link>
      )}
      {active && <Tabs active={active} />}
      {children}
      <button className="btn-soft btn-help" aria-label="게임 방법" onClick={() => dialogRef.current?.showModal()}>
        <CircleHelp aria-hidden="true" /><span>게임 방법</span>
      </button>
      <HelpDialog dialogRef={dialogRef} />
    </header>
  );
}
