const KEY = "handSparkLastResult";

export function loadResult() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY));
    return r && Number(r.total) > 0 ? r : null;
  } catch {
    return null;
  }
}

export const saveResult = (r) => localStorage.setItem(KEY, JSON.stringify(r));

export function savedLevel() {
  const n = Number(localStorage.getItem("handSparkLevel"));
  return n >= 1 && n <= 3 ? n : null;
}
