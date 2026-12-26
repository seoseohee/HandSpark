import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { Header } from "../components/Layout.jsx";
import Hand, { HandPair } from "../components/Hand.jsx";
import Spark from "../components/Spark.jsx";
import { loadResult } from "../lib/record.js";

function formatElapsed(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}분 ${s % 60}초` : `${s}초`;
}

function headline(correct, total) {
  if (correct === total) return ["다섯 개 모두 맞혔어요!", "손도 머리도 잘 깨어 있네요."];
  if (correct >= total / 2) return [`${total}개 중 ${correct}개 맞혔어요`, "잘하셨어요. 한 번 더 하면 더 빨라집니다."];
  if (correct > 0) return [`${total}개 중 ${correct}개 맞혔어요`, "손목까지 카메라에 보이게 하면 더 잘 알아봅니다."];
  return ["이번에는 맞힌 손이 없어요", "밝은 곳에서 손목까지 보이게 하고 다시 해 보세요."];
}

export default function Result() {
  const navigate = useNavigate();
  const [r] = useState(loadResult);

  if (!r) {
    return (
      <div className="page">
        <Header active="result" />
        <main className="result-main empty">
          <div className="disc"><Hand shape="palm" /></div>
          <h1>아직 기록이 없어요</h1>
          <p className="lead">게임을 한 번 하면 여기에 결과가 남습니다.</p>
          <button className="btn btn-main" onClick={() => navigate("/level")}>게임 시작</button>
        </main>
      </div>
    );
  }

  const [title, lead] = headline(r.correct, r.total);
  return (
    <div className="page">
      <Header active="result" />
      <main className="result-main">
        <h1>{title}</h1>
        <p className="lead">{lead}</p>

        {Array.isArray(r.rounds) && (
          <ol className="cards">
            {r.rounds.map((c, i) => (
              <li key={i} className={c.ok ? "ok" : "miss"}>
                <div className="disc">
                  {c.ok && <Spark />}
                  <HandPair hands={c.hands} />
                  {c.ok && <span className="badge"><Check strokeWidth={4} aria-label="맞힘" /></span>}
                </div>
                <strong>{c.name}</strong>
                <span>{c.ok ? `${c.seconds.toFixed(1)}초` : "시간 초과"}</span>
              </li>
            ))}
          </ol>
        )}

        <dl className="stats">
          <div><dt>정답률</dt><dd>{Math.round((r.correct / r.total) * 100)}%</dd></div>
          <div><dt>평균 반응 속도</dt><dd>{r.averageReaction ? `${Number(r.averageReaction).toFixed(1)}초` : "없음"}</dd></div>
          <div><dt>걸린 시간</dt><dd>{formatElapsed(r.elapsedSeconds)}</dd></div>
        </dl>

        <div className="actions">
          <button className="btn btn-main" onClick={() => navigate("/game?level=" + (r.level || 1))}>다시 하기</button>
          <button className="btn btn-sub" onClick={() => navigate("/level")}>다른 단계 하기</button>
        </div>
      </main>
    </div>
  );
}
