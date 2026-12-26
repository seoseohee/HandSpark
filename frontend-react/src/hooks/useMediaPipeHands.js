import { useEffect, useRef } from "react";
import { classifyHand } from "../lib/gestures.js";

/**
 * 웹캠 + MediaPipe Hands 처리. 그리기는 하지 않고,
 * 매 프레임 { gestures, landmarks }를 onResults로 전달한다.
 * (랜드마크/박스 렌더링은 Game 컴포넌트의 렌더 루프에서 담당)
 * onStatus: "on" | "denied" | "busy" | "missing" | "unsupported" | "failed"
 */
export function useMediaPipeHands({ videoRef, onResults, onStatus }) {
  const onResultsRef = useRef(onResults);
  const onStatusRef = useRef(onStatus);
  useEffect(() => { onResultsRef.current = onResults; }, [onResults]);
  useEffect(() => { onStatusRef.current = onStatus; }, [onStatus]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let stream = null;
    let hands = null;
    let rafId = null;
    let active = true;
    const status = (code) => onStatusRef.current && onStatusRef.current(code);

    function handleResults(results) {
      const landmarks = results.multiHandLandmarks || [];
      const gestures = landmarks.map(classifyHand);
      if (onResultsRef.current) onResultsRef.current({ gestures, landmarks });
    }

    function loop() {
      if (!active || !hands || video.readyState < 2) {
        if (active) rafId = requestAnimationFrame(loop);
        return;
      }
      hands
        .send({ image: video })
        .catch(() => {})
        .finally(() => { if (active) rafId = requestAnimationFrame(loop); });
    }

    function initHands() {
      // MediaPipe는 손 관절을 그려 주기만 한다. 못 불러와도 판정(YOLO)은 그대로 된다.
      if (!window.Hands) return;
      hands = new window.Hands({
        locateFile: (file) => "https://cdn.jsdelivr.net/npm/@mediapipe/hands/" + file,
      });
      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.65,
      });
      hands.onResults(handleResults);
      loop();
    }

    async function start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        status("unsupported");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.srcObject = stream;
        await video.play().catch(() => {});
        status("on");
        initHands();
      } catch (err) {
        if (!active) return;
        const code = { NotAllowedError: "denied", NotReadableError: "busy", NotFoundError: "missing" };
        status(code[err && err.name] || "failed");
        console.error("getUserMedia error:", err);
      }
    }

    start();

    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (hands && hands.close) { try { hands.close(); } catch { /* noop */ } }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
