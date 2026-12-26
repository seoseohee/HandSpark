// 손 모양 하나하나의 이름과 만드는 법.
// gesture는 인식 결과(YOLO_TO_GESTURE)와 맞춰 보는 값이다.
export const HANDS = {
  palm:   { name: "손바닥",      how: "다섯 손가락을 활짝 펴세요",          gesture: "open_palm" },
  fist:   { name: "주먹",        how: "손가락을 모두 접으세요",             gesture: "fist"      },
  like:   { name: "엄지척",      how: "엄지만 위로 세우세요",               gesture: "thumbs_up" },
  three:  { name: "숫자 3",      how: "검지, 중지, 약지를 펴세요",          gesture: "three"     },
  ok:     { name: "OK",          how: "엄지와 검지로 동그라미를 만드세요",  gesture: "ok"        },
  rock:   { name: "락사인",      how: "엄지, 검지, 새끼손가락을 펴세요",    gesture: "rock"      },
  three2: { name: "엄지 숫자 3", how: "엄지, 검지, 중지를 펴세요",          gesture: "three2"    },
  call:   { name: "전화",        how: "엄지와 새끼손가락만 펴세요",         gesture: "call"      },
};

/** 인식 결과 이름(open_palm 등) -> 화면에 보여 줄 한글 이름 */
export const GESTURE_NAME = Object.fromEntries(
  Object.values(HANDS).map((h) => [h.gesture, h.name])
);

const POOLS = {
  1: ["palm", "three", "like", "fist"],
  2: ["ok", "rock", "three2", "call"],
  3: ["palm_fist", "ok_palm", "like_call", "three_rock", "call_ok", "rock_fist"],
};

function toMission(key) {
  const hands = key.split("_");
  if (hands.length === 1) return { key, hands, ...HANDS[key] };
  return {
    key,
    hands,
    name: hands.map((h) => HANDS[h].name).join(" + "),
    how: "두 손을 함께 보여 주세요",
    gesture: key,
  };
}

const COUNT = 5;

export function generateMissions(level) {
  const pool = POOLS[level] || POOLS[1];
  const keys = [];
  while (keys.length < COUNT) {
    // 같은 손이 연달아 나오면 가만히 있어도 맞게 되므로 바로 앞의 손은 뺀다
    const rest = pool.filter((k) => k !== keys[keys.length - 1]);
    keys.push(rest[Math.floor(Math.random() * rest.length)]);
  }
  return keys.map(toMission);
}

export const levelMeta = [
  { id: 1, name: "한 손 기초", desc: "쉬운 손 모양부터 천천히", preview: ["palm"] },
  { id: 2, name: "한 손 심화", desc: "손가락을 따로따로 움직여요", preview: ["ok"] },
  { id: 3, name: "양손 조합", desc: "두 손으로 서로 다른 모양을", preview: ["like", "palm"] },
];
