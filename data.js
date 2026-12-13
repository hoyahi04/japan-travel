// 여행 데이터 — 출처: 노션 "일본 여행 정리" (2026-12-13 기준)
// 좌표는 지도 표시용 근사값입니다. 실제 이동은 구글 지도 링크로 확인하세요.

const PLACES = {
  ICN:      { name: "인천공항 T1", ja: "仁川国際空港 T1", lat: 37.4492, lng: 126.4510, type: "airport" },
  KIX_T2:   { name: "간사이공항 T2", ja: "関西空港 第2ターミナル", lat: 34.4268, lng: 135.2405, type: "airport" },
  KIX_JR:   { name: "JR 간사이공항역 (T1/에어로플라자)", ja: "関西空港駅", lat: 34.4325, lng: 135.2441, type: "station" },
  RINKU:    { name: "린쿠타운역", ja: "りんくうタウン駅", lat: 34.4104, lng: 135.2978, type: "station" },
  TENNOJI:  { name: "덴노지역", ja: "天王寺駅", lat: 34.6464, lng: 135.5133, type: "station", minor: true },
  KYOTO:    { name: "교토역 (하루카 → 기노사키호 환승, 21분)", ja: "京都駅", lat: 34.9858, lng: 135.7588, type: "station" },
  OSAKA:    { name: "오사카역", ja: "大阪駅", lat: 34.7025, lng: 135.4959, type: "station" },
  FUKUCHI:  { name: "후쿠치야마역", ja: "福知山駅", lat: 35.2967, lng: 135.1257, type: "station", minor: true },
  TOYOOKA:  { name: "도요오카역", ja: "豊岡駅", lat: 35.5434, lng: 134.8197, type: "station", minor: true },
  KINOSAKI: { name: "기노사키온천역", ja: "城崎温泉駅", lat: 35.6276, lng: 134.8114, type: "station" },
  KOMAN:    { name: "센넨노유 코만 (1박, 석·조식 포함)", ja: "千年の湯 古まん", lat: 35.6251, lng: 134.8047, type: "hotel" },
  HENNNA:   { name: "변なリゾート&스파 간사이공항 (1박)", ja: "変なリゾート＆スパ 関西空港", lat: 34.4052, lng: 135.3010, type: "hotel" },
};

// 철도 경로 근사 웨이포인트
const RAIL = {
  airportRapid: [ // 간사이공항 → 오사카 (JR 간사이공항 쾌속, 약 65분)
    [34.4325,135.2441],[34.4104,135.2978],[34.4189,135.3156],[34.4521,135.3964],
    [34.5408,135.4594],[34.5713,135.4836],[34.6464,135.5133],[34.6497,135.5009],
    [34.6696,135.4618],[34.6825,135.4664],[34.7025,135.4959]
  ],
  kounotori: [ // 오사카 → 기노사키온천 (특급 Kounotori, 약 2.5~2.7시간)
    [34.7025,135.4959],[34.7181,135.4169],[34.7838,135.4196],[34.8107,135.3443],
    [34.8893,135.2264],[35.0637,135.1773],[35.2967,135.1257],[35.3402,134.8531],
    [35.4089,134.7620],[35.4800,134.7900],[35.5434,134.8197],[35.6276,134.8114]
  ],
  haruka: [ // 간사이공항 → 교토 (특급 하루카 12호 09:42 → 11:04)
    [34.4325,135.2441],[34.4104,135.2978],[34.4189,135.3156],[34.4521,135.3964],
    [34.5408,135.4594],[34.5713,135.4836],[34.6464,135.5133],[34.6497,135.5009],
    [34.6696,135.4618],[34.6825,135.4664],[34.7025,135.4959],[34.7334,135.5002],
    [34.8516,135.6176],[34.9858,135.7588]
  ],
  kinosakiExp: [ // 교토 → 기노사키온천 (특급 기노사키 5호 11:25 → 13:49, 산인본선)
    [34.9858,135.7588],[35.0187,135.6815],[35.0189,135.5767],[35.1083,135.4675],
    [35.2970,135.2580],[35.2967,135.1257],[35.3402,134.8531],[35.4089,134.7620],
    [35.4800,134.7900],[35.5434,134.8197],[35.6276,134.8114]
  ],
  shuttle: [[34.4268,135.2405],[34.4325,135.2441]], // T2 ↔ T1 무료 셔틀버스
  rinkuWalk: [[34.4104,135.2978],[34.4075,135.2995],[34.4052,135.3010]], // 도보 약 10분
};

// 기노사키 7개 외탕 (요일: 0=일 … 6=토)
const ONSENS = [
  { name: "사토노유", ja: "さとの湯", lat: 35.6272, lng: 134.8119, closedDays: [], closedNote: "2024.4.1부터 보수공사로 무기한 휴업", closed: true,
    desc: "역 바로 옆 현대식 온천. 3층 전망 노천탕, 허브 사우나.", url: "https://visitkinosaki.com/things-to-do/satono-yu/" },
  { name: "지조유", ja: "地蔵湯", lat: 35.6268, lng: 134.8098, closedDays: [1], closedNote: "월요일 휴무",
    desc: "등롱 모양 건물, 육각형 창. 미지근한 어린이탕.", url: "https://visitkinosaki.com/things-to-do/jizo-yu/" },
  { name: "야나기유", ja: "柳湯", lat: 35.6262, lng: 134.8072, closedDays: [4], closedNote: "목요일 휴무",
    desc: "7개 중 가장 작은 곳. 편백나무 욕조.", url: "https://visitkinosaki.com/things-to-do/yanagi-yu/" },
  { name: "이치노유", ja: "一の湯", lat: 35.6257, lng: 134.8062, closedDays: [3], closedNote: "수요일 휴무",
    desc: "가부키 극장 같은 외관, 천연 바위 동굴탕.", url: "https://visitkinosaki.com/things-to-do/ichino-yu/" },
  { name: "고쇼노유", ja: "御所の湯", lat: 35.6254, lng: 134.8038, closedDays: [4], closedNote: "목요일 휴무",
    desc: "'미인의 온천'. 숲 속 노천탕과 폭포 소리.", url: "https://visitkinosaki.com/things-to-do/goshono-yu/" },
  { name: "만다라유", ja: "まんだら湯", lat: 35.6266, lng: 134.8021, closedDays: [3], closedNote: "수요일 휴무",
    desc: "야외 도자기탕 두 곳, 산 쪽 풍경.", url: "https://visitkinosaki.com/things-to-do/mandara-yu/" },
  { name: "고노유", ja: "鴻の湯", lat: 35.6287, lng: 134.8019, closedDays: [2], closedNote: "화요일 휴무",
    desc: "가장 오래된 외탕. 숲에 둘러싸인 한적한 노천탕.", url: "https://visitkinosaki.com/things-to-do/kono-yu/" },
];

const SIGHTS = [
  { name: "기노사키 로프웨이·온센지", lat: 35.6257, lng: 134.8011, desc: "왕복 ¥1,200 · 9:10–16:50(상행 막차 16:30) · 둘째·넷째 목 휴무. 12/22 오전 추천.", url: "https://visitkinosaki.com/things-to-do/ropeway/" },
  { name: "겐부도 공원", lat: 35.5915, lng: 134.8180, desc: "주상절리 동굴. 역에서 버스 약 15분 · 9:00–17:00 · ¥500.", url: "https://www.hyogo-tourism.jp/world/spot/detail_1060.html" },
  { name: "기노사키 마린월드", lat: 35.6560, lng: 134.8125, desc: "돌고래·바다사자 쇼. 버스 약 10분 · 9:30–16:30 · ¥2,600. 반나절 필요.", url: "https://www.hyogo-tourism.jp/world/spot/detail_1062.html" },
  { name: "린쿠 프리미엄 아울렛", lat: 34.4033, lng: 135.2935, desc: "린쿠타운역에서 도보 약 15분.", url: "https://www.premiumoutlets.co.jp/en/rinku/" },
  { name: "린쿠공원", lat: 34.4140, lng: 135.2925, desc: "린쿠타운역에서 도보 약 10분. 바다 노을.", url: "" },
  { name: "우메다 스카이빌딩 전망대", lat: 34.7053, lng: 135.4906, desc: "오사카역 환승 시 시간 있으면.", url: "https://www.skybldg.co.jp/en/observatory/" },
];

const FOOD = [
  { name: "타지마규 이로리 다이닝 미쿠니", lat: 35.6271, lng: 134.8103, desc: "타지마규 점심 ¥2,500~6,700 · 11:00–14:00 / 17:30–21:00 · 수 휴무.", url: "https://mikuni.koyado.net/en/menu-lunch" },
  { name: "오케쇼 해중원", lat: 35.6275, lng: 134.8107, desc: "해산물 덮밥 ¥2,700 · 겨울 게 코스 ¥13,000~ (2인~) · 게 코스 L.O. 16:30.", url: "https://okesho.com/02kaichu/index.html" },
  { name: "GUBIGABU 다이닝", lat: 35.6265, lng: 134.8112, desc: "로컬 맥주 + 타지마규·피자. 11:30–22:00 · 목 휴무.", url: "https://visitkinosaki.com/dining/gubigabu-dining" },
  { name: "타지마 델리카 차야", lat: 35.6263, lng: 134.8085, desc: "타지마규 고로케·고기만두, 산책 간식.", url: "https://tabelog.com/en/hyogo/A2808/A280801/28068347" },
  { name: "기노사키 스위츠", lat: 35.6270, lng: 134.8110, desc: "지역 쌀 카스텔라·바움쿠헨·젤라토.", url: "https://visitkinosaki.com/dining/kinosaki-sweets" },
];

// 기노사키 1일차 외탕 순례 추천 순서 (숙소 → 서쪽 끝 → 역 방향)
const ONSEN_WALK = [
  [35.6251,134.8047],[35.6254,134.8038],[35.6266,134.8021],[35.6287,134.8019],
  [35.6266,134.8021],[35.6257,134.8062],[35.6262,134.8072],[35.6268,134.8098],[35.6251,134.8047]
];

// B안용 경로: 하루카 신오사카까지 + 신오사카발 Kounotori
RAIL.harukaToShinOsaka = RAIL.haruka.slice(0, 12);            // … 오사카 → 신오사카
RAIL.kounotoriFromShinOsaka = [[34.7334,135.5002], ...RAIL.kounotori];  // 신오사카 → 오사카 → … → 기노사키

const DAYS = [
  {
    id: 1, date: "2026-12-21", dow: 1, label: "12/21 (월)", title: "인천 → 간사이 → 기노사키온천", color: "#e4572e",
    // 공항 JR 개찰 통과 시각에 따라 A~D 중 선택 (day1.html 참고)
    defaultVariant: "A",
    variants: {
      A: { name: "A 추천", cond: "09:40 이전 개찰", arrive: "13:49", color: "#1d7a3e", via: "교토 경유",
        rail: [RAIL.haruka, RAIL.kinosakiExp],
        steps: [
          ["09:42", "특급 하루카 12호 간사이공항 출발"],
          ["11:04", "교토역 도착 → 산인선 플랫폼으로 환승 (21분)"],
          ["11:25", "특급 기노사키 5호 교토 출발"],
          ["13:49", "기노사키온천역 도착"],
        ],
        notes: ["Kounotori 경유(B)보다 약 1시간 빠름", "13:49 도착이면 로프웨이(상행 막차 16:30)도 오늘 가능"] },
      B: { name: "B", cond: "09:40~10:40 개찰", arrive: "14:54", color: "#2e6fb7", via: "신오사카 경유",
        rail: [RAIL.harukaToShinOsaka, RAIL.kounotoriFromShinOsaka],
        steps: [
          ["10:16", "특급 하루카 14호 (또는 10:44 하루카 16호) 간사이공항 출발"],
          ["11:06", "신오사카 하차 (16호면 11:36) — 교토까지 가지 말 것"],
          ["12:05", "특급 Kounotori 9호 신오사카 출발 (오사카발 직통 막차)"],
          ["14:54", "기노사키온천역 도착"],
        ],
        notes: ["하루카 14호로 교토까지 가면 11:34 도착이라 기노사키 5호(11:25)를 놓침 → 꼭 신오사카에서 내리기"] },
      C: { name: "C", cond: "10:40~11:10 개찰", arrive: "15:49", color: "#b7791f", via: "교토 경유",
        rail: [RAIL.haruka, RAIL.kinosakiExp],
        steps: [
          ["11:14", "특급 하루카 18호 간사이공항 출발"],
          ["12:34", "교토역 도착 → 환승"],
          ["13:25", "특급 기노사키 7호 교토 출발"],
          ["15:49", "기노사키온천역 도착"],
        ],
        notes: ["체크인(15:00) 이후 도착 → 짐 바로 숙소로"] },
      D: { name: "D 최악", cond: "11:10 이후 개찰", arrive: "18:00", color: "#b42318", via: "교토 경유, 직통 막차",
        rail: [RAIL.haruka, RAIL.kinosakiExp],
        steps: [
          ["", "하루카로 교토까지 이동 (15:25 전 도착)"],
          ["15:25", "특급 기노사키 9호 교토 출발 (교토발 직통 막차)"],
          ["18:00", "기노사키온천역 도착"],
        ],
        notes: ["역 셔틀(~18:00)이 끝나는 시간 → 도보 약 15분 또는 택시", "석식 시간 숙소에 미리 연락"] },
    },
    before: [
      ["07:00", "인천 T1 출발 — 제주항공 7C1301"],
      ["08:50", "간사이공항 T2 도착 → 입국·짐 찾기"],
      ["", "무료 셔틀버스 → T1/에어로플라자 JR 간사이공항역, Kansai WIDE Pass 수령·지정석 예약"],
    ],
    after: [
      ["", "역 셔틀(13:00~18:00) 또는 도보로 센넨노유 코만 → 외탕 순례·온천거리 산책 (체크인 15:00)"],
      ["저녁", "숙소 석식 (포함)"],
    ],
    head: [
      { path: [[37.4492,126.4510],[34.4268,135.2405]], mode: "flight" },
      { path: RAIL.shuttle, mode: "bus" },
    ],
    tail: [
      { path: [[35.6276,134.8114],[35.6268,134.8098],[35.6257,134.8062],[35.6251,134.8047]], mode: "walk" },
      { path: ONSEN_WALK, mode: "walk", optional: true },
    ],
    notes: ["오늘(월) 지조유 휴무, 사토노유 무기한 휴업"],
  },
  {
    id: 2, date: "2026-12-22", dow: 2, label: "12/22 (화)", title: "기노사키 → 오사카 → 린쿠타운", color: "#2e86ab",
    segments: [
      { path: [[35.6251,134.8047],[35.6257,134.8011]], mode: "walk", optional: true },
      { path: [[35.6251,134.8047],[35.6268,134.8098],[35.6276,134.8114]], mode: "walk" },
      { path: [...RAIL.kounotori].reverse(), mode: "rail" },
      { path: [...RAIL.airportRapid].reverse().slice(0, -1), mode: "rail" }, // 오사카 → 린쿠타운
      { path: RAIL.rinkuWalk, mode: "walk" },
    ],
    timeline: [
      ["아침", "숙소 조식 (포함)"],
      ["오전", "로프웨이·온센지 또는 외탕 추가 (고노유는 화요일 휴무)"],
      ["", "특급 Kounotori → 오사카역 (약 2.5~2.7시간)"],
      ["", "JR 간사이공항선 → 린쿠타운역"],
      ["", "도보 약 10분 → 변なリゾート&스파 간사이공항 체크인"],
      ["저녁", "린쿠 프리미엄 아울렛 · 린쿠공원 노을 (선택)"],
    ],
    notes: ["오늘(화) 고노유 휴무", "숙소 셔틀 없음, 린쿠타운역에서 도보"],
  },
  {
    id: 3, date: "2026-12-23", dow: 3, label: "12/23 (수)", title: "린쿠타운 → 간사이 → 인천", color: "#3bb273",
    segments: [
      { path: [...RAIL.rinkuWalk].reverse(), mode: "walk" },
      { path: [[34.4104,135.2978],[34.4325,135.2441]], mode: "rail" },
      { path: [...RAIL.shuttle].reverse(), mode: "bus" },
      { path: [[34.4268,135.2405],[37.4492,126.4510]], mode: "flight" },
    ],
    timeline: [
      ["낮", "체크아웃 · 린쿠타운 주변 자유시간"],
      ["", "JR 린쿠타운 → 간사이공항역 (1정거장)"],
      ["", "무료 셔틀버스 → T2"],
      ["18:10", "간사이공항 T2 출발 — Peach MM709"],
      ["20:15", "인천 T1 도착"],
    ],
    notes: ["Peach는 T2 출발이니 셔틀 시간 여유 있게"],
  },
];

const GMAPS = [
  ["🚆 첫날 경우별 이동 가이드 (A~D안)", "day1.html"],
  ["1일차 경로 (구글 지도)", "https://www.google.com/maps/dir/?api=1&origin=Kansai+International+Airport+Terminal+2&destination=Kinosaki+Onsen+Station&travelmode=transit"],
  ["2일차 경로 (구글 지도)", "https://www.google.com/maps/dir/?api=1&origin=Kinosaki+Onsen+Station&destination=Henn+na+Resort+%26+Spa+Kansai+Airport&travelmode=transit"],
  ["3일차 경로 (구글 지도)", "https://www.google.com/maps/dir/?api=1&origin=Henn+na+Resort+%26+Spa+Kansai+Airport&destination=Kansai+International+Airport+Terminal+2&travelmode=transit"],
];

