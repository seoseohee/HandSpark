import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/Layout.jsx";
import Elder from "../components/Elder.jsx";
import { HANDS } from "../data/missions.js";
import { loadResult } from "../lib/record.js";

// 엄지척은 손목이 돌아가서 팔 그림과 맞지 않아 뺐다
const SHOW = ["palm", "fist", "three", "ok", "rock", "three2", "call"];

export default function Home() {
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const [last] = useState(loadResult);
  const today = new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" });

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % SHOW.length), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="page">
      <Header active="home" />
      <main className="home-main">
        <div className="home-text">
          <p className="home-tag">치매 예방과 인지 훈련을 위한 손 운동</p>
          <h1>손 모양을 따라 하며<br />머리를 깨워요</h1>
          <p className="lead">
            기억력이 걱정되는 어르신과 치매 어르신을 위한 게임입니다.
            손 모양 다섯 개를 따라 하면 끝, 1분이면 됩니다.
          </p>
          <div className="actions">
            <button className="btn btn-main" onClick={() => navigate("/level")}>게임 시작</button>
            {last && (
              <button className="btn btn-sub" onClick={() => navigate("/result")}>
                지난번 {last.total}개 중 {last.correct}개
              </button>
            )}
          </div>
          <p className="home-date">오늘은 {today}입니다.</p>
        </div>
        <div className="stage">
          <div className="elder-box">
            <Elder shape={SHOW[i]} />
            <p className="stage-name" aria-hidden="true">{HANDS[SHOW[i]].name}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
