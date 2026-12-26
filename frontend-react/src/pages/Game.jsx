import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { Header } from "../components/Layout.jsx";
import { HandPair } from "../components/Hand.jsx";
import Spark from "../components/Spark.jsx";
import { useMediaPipeHands } from "../hooks/useMediaPipeHands.js";
import { generateMissions, GESTURE_NAME } from "../data/missions.js";
import { isExpectedGesture } from "../lib/gestures.js";
import { loadYolo, runYolo, YOLO_TO_GESTURE } from "../lib/yolo.js";
import { saveResult, savedLevel } from "../lib/record.js";

const ROUND_SECONDS = 10;

const PROBLEMS = {
  denied: ["카메라 사용이 막혀 있어요", "주소창 옆의 카메라 표시를 눌러 '허용'으로 바꾼 다음, 아래 버튼를 눌러 주세요."],
  busy: ["다른 프로그램이 카메라를 쓰고 있어요", "화상 통화 같은 프로그램을 끈 다음, 아래 버튼를 눌러 주세요."],
  missing: ["카메라를 찾지 못했어요", "카메라가 컴퓨터에 연결되어 있는지 확인한 다음, 아래 버튼를 눌러 주세요."],
  unsupported: ["여기서는 카메라를 쓸 수 없어요", "크롬에서 이 주소를 다시 열어 주세요."],
  failed: ["카메라를 켜지 못했어요", "아래 버튼를 눌러 다시 켜 보세요."],
  model: ["손 인식 준비가 안 됐어요", "인터넷 연결을 확인한 다음, 아래 버튼를 눌러 주세요."],
};

export default function Game() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const level = Number(params.get("level")) || savedLevel() || 1;
  const debug = params.has("debug"); // 개발용: 모델 이름, 인식 원본 표시

  const [missions] = useState(() => generateMissions(level));

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // 렌더용 state
  const [index, setIndex] = useState(0);
  const [rounds, setRounds] = useState([]);
  const [remaining, setRemaining] = useState(ROUND_SECONDS);
  const [camera, setCamera] = useState("waiting"); // waiting | on | PROBLEMS의 키
  const [yoloReady, setYoloReady] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);
  const [count, setCount] = useState(3); // 시작 전 3, 2, 1 -> 0이면 진행 중
  const [seen, setSeen] = useState([]);
  const [feedback, setFeedback] = useState(null); // null | "success" | "fail"

  // 콜백/루프에서 참조할 로직 state (stale closure 방지)
  const indexRef = useRef(0);
  const playingRef = useRef(false);
  const transitioningRef = useRef(false);
  const lastAutoMatchRef = useRef(0);
  const roundStartedAtRef = useRef(0);
  const startedAtRef = useRef(0);
  const roundsRef = useRef([]);
  const markRef = useRef(() => {});
  const phaseRef = useRef("landmark");
  const mpLandmarksRef = useRef([]);
  const yoloDetsRef = useRef([]);

  const problem = PROBLEMS[camera] || (modelFailed && PROBLEMS.model) || null;
  const ready = camera === "on" && yoloReady;
  const playing = ready && count === 0;

  const finishGame = useCallback(() => {
    playingRef.current = false;
    const done = roundsRef.current;
    const times = done.filter((r) => r.ok).map((r) => r.seconds);
    saveResult({
      level,
      total: missions.length,
      correct: times.length,
      elapsedSeconds: Math.round((Date.now() - startedAtRef.current) / 1000),
      averageReaction: times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0,
      rounds: done,
      finishedAt: new Date().toISOString(),
    });
    navigate("/result", { replace: true });
  }, [level, missions.length, navigate]);

  const markMission = useCallback(
    (ok) => {
      if (!playingRef.current || transitioningRef.current) return;
      transitioningRef.current = true;
      const m = missions[indexRef.current];
      roundsRef.current = [
        ...roundsRef.current,
        { hands: m.hands, name: m.name, ok, seconds: (Date.now() - roundStartedAtRef.current) / 1000 },
      ];
      setRounds(roundsRef.current);
      setFeedback(ok ? "success" : "fail");
      setTimeout(() => {
        transitioningRef.current = false;
        const next = indexRef.current + 1;
        if (next >= missions.length) { finishGame(); return; }
        setFeedback(null);
        indexRef.current = next;
        setIndex(next);
        roundStartedAtRef.current = Date.now();
      }, 1300);
    },
    [missions, finishGame]
  );
  markRef.current = markMission;

  // 공통 판별 (1.2초 쿨다운)
  const judge = useCallback(
    (gestures) => {
      if (!playingRef.current || transitioningRef.current) return;
      const expected = missions[indexRef.current]?.gesture;
      if (
        expected &&
        isExpectedGesture(expected, gestures) &&
        Date.now() - lastAutoMatchRef.current > 1200
      ) {
        lastAutoMatchRef.current = Date.now();
        markRef.current(true);
      }
    },
    [missions]
  );

  // MediaPipe 결과: 랜드마크 저장 (판별은 YOLO가 담당)
  const onResults = useCallback(({ landmarks }) => { mpLandmarksRef.current = landmarks; }, []);

  useMediaPipeHands({ videoRef, onResults, onStatus: setCamera });

  // YOLO 모델 로드
  const model = params.get("model") === "2" ? "stage2" : "stage1";
  useEffect(() => {
    let alive = true;
    loadYolo(model === "stage2" ? "/hagrid_stage2_8cls2.onnx" : "/hagrid_stage1_8cls.onnx")
      .then(() => { if (alive) setYoloReady(true); })
      .catch((e) => { console.error("YOLO 모델 로드 실패:", e); if (alive) setModelFailed(true); });
    return () => { alive = false; };
  }, [model]);

  // 카메라와 모델이 모두 준비되면 3, 2, 1을 세고 시작한다
  useEffect(() => {
    if (!ready || count === 0) return;
    const id = setTimeout(() => {
      if (count === 1) {
        playingRef.current = true;
        startedAtRef.current = roundStartedAtRef.current = Date.now();
      }
      setCount(count - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [ready, count]);

  useEffect(() => () => { playingRef.current = false; }, []);

  // 미션 바뀔 때: 1초간 YOLO 박스 표시 -> 이후 랜드마크
  useEffect(() => {
    if (!playing) return;
    phaseRef.current = "yolo";
    const id = setTimeout(() => { phaseRef.current = "landmark"; }, 1000);
    return () => clearTimeout(id);
  }, [index, playing]);

  // 라운드 타이머 (결과를 보여 주는 동안은 멈춘다)
  useEffect(() => {
    if (!playing || feedback) return;
    setRemaining(ROUND_SECONDS);
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil(ROUND_SECONDS - (Date.now() - roundStartedAtRef.current) / 1000));
      setRemaining(left);
      if (left === 0) { clearInterval(id); markRef.current(false); }
    }, 200);
    return () => clearInterval(id);
  }, [index, playing, feedback]);

  // YOLO 추론 + 렌더 루프 (phase에 따라 박스/랜드마크 분기)
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext("2d");
    let raf = null, busy = false, last = 0;

    function cover() {
      const cw = (canvas.width = canvas.clientWidth);
      const ch = (canvas.height = canvas.clientHeight);
      const vw = video.videoWidth || cw;
      const vh = video.videoHeight || ch;
      const scale = Math.max(cw / vw, ch / vh);
      const ox = (vw * scale - cw) / 2;
      const oy = (vh * scale - ch) / 2;
      return { cw, ch, vw, vh, scale, px: (x) => x * scale - ox, py: (y) => y * scale - oy };
    }

    const HAND_CONNECTIONS = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17],[17,0],
    ];

    function drawLandmarks() {
      const M = cover();
      ctx.clearRect(0, 0, M.cw, M.ch);
      mpLandmarksRef.current.forEach((lm) => {
        const pts = lm.map((p) => ({ x: M.px(p.x * M.vw), y: M.py(p.y * M.vh) }));

        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(255,255,255,.9)";
        ctx.lineWidth = 4;
        HAND_CONNECTIONS.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        });

        ctx.fillStyle = "#2F6BFF";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        pts.forEach(({ x, y }) => {
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      });
    }

    function drawBoxes() {
      const M = cover();
      ctx.clearRect(0, 0, M.cw, M.ch);
      ctx.strokeStyle = "#FFD257";
      ctx.lineWidth = 6;
      yoloDetsRef.current.forEach((d) => {
        ctx.beginPath();
        ctx.roundRect(M.px(d.x1), M.py(d.y1), (d.x2 - d.x1) * M.scale, (d.y2 - d.y1) * M.scale, 24);
        ctx.stroke();
      });
    }

    function loop(now) {
      if (video.readyState >= 2) {
        if (phaseRef.current === "yolo") drawBoxes();
        else drawLandmarks();
      }
      if (yoloReady && !busy && now - last > 150 && video.videoWidth) {
        busy = true; last = now;
        runYolo(video)
          .then((dets) => {
            yoloDetsRef.current = dets;
            const g = dets.map((d) => YOLO_TO_GESTURE[d.name]).filter(Boolean);
            setSeen(g);
            judge(g);
          })
          .catch(() => {})
          .finally(() => { busy = false; });
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => { if (raf) cancelAnimationFrame(raf); };
  }, [yoloReady, missions, judge]);

  const mission = missions[index];
  const seenNames = [...new Set(seen)].map((g) => GESTURE_NAME[g]);

  return (
    <div className="page game">
      <Header back={{ to: "/level", label: "그만하기" }}>
        <ol className="progress" aria-label={`${missions.length}문제 중 ${index + 1}번째`}>
          {missions.map((_, i) => (
            <li key={i} className={rounds[i] ? (rounds[i].ok ? "ok" : "miss") : i === index ? "now" : ""} />
          ))}
        </ol>
      </Header>

      <main className="game-main">
        <section className="mission" aria-live="polite">
          <div className="disc"><HandPair hands={mission.hands} /></div>
          <div>
            <h1>{mission.name}</h1>
            <p>{mission.how}</p>
          </div>
        </section>

        <section className="camera">
          <video ref={videoRef} autoPlay playsInline muted />
          <canvas ref={canvasRef} />

          {playing && !feedback && (
            <>
              <div className={"timer" + (remaining <= 3 ? " hurry" : "")} role="timer" aria-label={`${remaining}초 남음`}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="42" />
                  <circle
                    key={index} cx="50" cy="50" r="42" pathLength="1" className="left"
                    style={{ strokeDashoffset: 1 - remaining / ROUND_SECONDS }}
                  />
                </svg>
                <strong>{remaining}</strong>
              </div>
              <p className="seen">
                {seenNames.length ? <>지금 보이는 손 <strong>{seenNames.join(", ")}</strong></> : "손을 카메라에 보여 주세요"}
              </p>
            </>
          )}

          {problem ? (
            <div className="cover problem" role="alert">
              <h2>{problem[0]}</h2>
              <p>{problem[1]}</p>
              {camera !== "unsupported" && (
                <button className="btn btn-main" onClick={() => window.location.reload()}>다시 켜기</button>
              )}
            </div>
          ) : !ready ? (
            <div className="cover" role="status">
              <h2>{camera === "on" ? "손 인식을 준비하고 있어요" : "카메라를 켜고 있어요"}</h2>
              <p>{camera === "on" ? "처음에는 몇 초 걸립니다." : "카메라를 써도 되는지 물으면 '허용'을 눌러 주세요."}</p>
            </div>
          ) : count > 0 ? (
            <div className="cover count" role="status">
              <strong key={count}>{count}</strong>
              <p>손목까지 화면에 보이게 앉아 주세요</p>
            </div>
          ) : feedback === "success" ? (
            <div className="cover success" role="status">
              <div className="burst"><Spark /><Check strokeWidth={3.6} /></div>
              <h2>잘했어요!</h2>
            </div>
          ) : feedback === "fail" ? (
            <div className="cover" role="status">
              <h2>시간이 다 됐어요</h2>
              <p>{index + 1 < missions.length ? "괜찮아요. 다음 손으로 가요." : "괜찮아요. 결과를 볼까요?"}</p>
            </div>
          ) : null}

          {debug && <p className="debug">{model} {yoloReady ? "ready" : "loading"} [{seen.join(", ")}]</p>}
        </section>
      </main>
    </div>
  );
}
