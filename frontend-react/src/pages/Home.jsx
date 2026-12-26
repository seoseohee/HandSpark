import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/Layout.jsx";
import Hand from "../components/Hand.jsx";
import Spark from "../components/Spark.jsx";
import { HANDS } from "../data/missions.js";
import { loadResult } from "../lib/record.js";

const SHOW = ["palm", "like", "three", "ok", "call", "fist", "rock", "three2"];

export default function Home() {
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const [last] = useState(loadResult);
  const today = new Date().toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" });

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
          <p className="home-date">{today}</p>
          <h1>손 모양을 따라 하며<br />머리를 깨워요</h1>
          <p className="lead">카메라 앞에서 손 모양 다섯 개를 만들면 끝.<br />1분이면 됩니다.</p>
          <div className="actions">
            <button className="btn btn-main" onClick={() => navigate("/level")}>게임 시작</button>
            {last && (
              <button className="btn btn-sub" onClick={() => navigate("/result")}>
                지난번 {last.total}개 중 {last.correct}개
              </button>
            )}
          </div>
        </div>
        <div className="stage">
          <div className="ring" />
          <Spark key={i} />
          <Hand shape={SHOW[i]} />
          <p className="stage-name" aria-hidden="true">{HANDS[SHOW[i]].name}</p>
        </div>
      </main>
    </div>
  );
}
