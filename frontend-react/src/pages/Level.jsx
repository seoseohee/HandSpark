import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { Header } from "../components/Layout.jsx";
import { HandPair } from "../components/Hand.jsx";
import { levelMeta } from "../data/missions.js";
import { savedLevel } from "../lib/record.js";

export default function Level() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(() => savedLevel() ?? 1);

  const start = () => {
    localStorage.setItem("handSparkLevel", String(selected));
    navigate("/game?level=" + selected);
  };

  return (
    <div className="page">
      <Header active="level" />
      <main className="level-main">
        <h1 id="level-title">어느 단계로 할까요?</h1>
        <div className="level-list" role="radiogroup" aria-labelledby="level-title">
          {levelMeta.map((lv) => (
            <label key={lv.id} className={"level-card tone-" + lv.id}>
              <input
                type="radio"
                name="level"
                checked={selected === lv.id}
                onChange={() => setSelected(lv.id)}
              />
              <span className="level-art"><HandPair hands={lv.preview} /></span>
              <span className="level-text">
                <strong>{lv.id}단계</strong>
                <b>{lv.name}</b>
                <span>{lv.desc}</span>
              </span>
              <span className="level-check" aria-hidden="true"><Check strokeWidth={3.5} /></span>
            </label>
          ))}
        </div>
        <button className="btn btn-main" onClick={start}>{selected}단계 시작</button>
      </main>
    </div>
  );
}
