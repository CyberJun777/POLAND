// 장소 좌표와 영업시간은 OpenStreetMap(2026-12) 기준. 영업시간은 바뀌니 가기 전에 확인.
const CATEGORIES = {
  campus:  { label: "학교",       icon: "🏫" },
  dorm:    { label: "기숙사",     icon: "🏠" },
  grocery: { label: "마트·식자재", icon: "🛒" },
  daily:   { label: "생필품",     icon: "🧴" },
  food:    { label: "식당",       icon: "🍽" },
  sight:   { label: "관광지",     icon: "📸" },
};

const PLACES = [
  // 학교
  { id: "geo", cat: "campus", name: "Collegium Geographicum", desc: "지리학부 건물 (모라스코 캠퍼스)", addr: "ul. Bogumiła Krygowskiego 10", lat: 52.4641836, lng: 16.9419202 },
  { id: "minus", cat: "campus", name: "Collegium Minus", desc: "UAM 본관 (시내)", addr: "ul. Henryka Wieniawskiego 1", lat: 52.4081657, lng: 16.9156127 },

  // 기숙사 (UAM, 배정 전 후보)
  { id: "meteor", cat: "dorm", name: "DS Meteor", desc: "모라스코 캠퍼스 안, 2023년 개관", addr: "ul. Uniwersytetu Poznańskiego 9", lat: 52.4670361, lng: 16.9178368 },
  { id: "babilon", cat: "dorm", name: "DS Babilon", desc: "비노그라디", addr: "ul. Dożynkowa 9B", lat: 52.4264723, lng: 16.9246820 },
  { id: "jagienka", cat: "dorm", name: "DS Jagienka · Zbyszko", desc: "학생 마을 (Osiedle Studenckie)", addr: "ul. Piątkowska 80", lat: 52.4282450, lng: 16.9167747 },
  { id: "hanka", cat: "dorm", name: "DS Hanka", desc: "시내", addr: "al. Niepodległości 26", lat: 52.4127402, lng: 16.9211913 },

  // 마트·식자재
  { id: "zabka-meteor", cat: "grocery", name: "Żabka", desc: "편의점, Meteor 기숙사 건물", addr: "ul. Uniwersytetu Poznańskiego 9", hours: "월–토 06–23", lat: 52.4672400, lng: 16.9187587 },
  { id: "zabka-geo", cat: "grocery", name: "Żabka", desc: "편의점, 지리학부 근처", hours: "매일 06–23", lat: 52.4664475, lng: 16.9380064 },
  { id: "aldi-umul", cat: "grocery", name: "Aldi", desc: "할인 마트", addr: "ul. Umultowska 67", hours: "월–토 06–22", lat: 52.4591129, lng: 16.9266461 },
  { id: "lidl-szym", cat: "grocery", name: "Lidl", desc: "할인 마트", addr: "ul. Karola Szymanowskiego 13", hours: "월–토 07–22", lat: 52.4595763, lng: 16.9078057 },
  { id: "bied-nara", cat: "grocery", name: "Biedronka", desc: "가장 흔한 폴란드 마트", addr: "ul. Naramowicka 219", hours: "월–토 06–23:30", lat: 52.4532056, lng: 16.9467421 },
  { id: "bied-piat", cat: "grocery", name: "Biedronka", desc: "학생 마을 옆", addr: "ul. Piątkowska 78C", lat: 52.4275806, lng: 16.9182399 },
  { id: "lidl-piat", cat: "grocery", name: "Lidl", desc: "학생 마을 옆", addr: "ul. Piątkowska 64", hours: "월–토 07–21", lat: 52.4254810, lng: 16.9185619 },
  { id: "kaufland", cat: "grocery", name: "Kaufland", desc: "대형 마트", hours: "07–22", lat: 52.4350044, lng: 16.9279550 },
  { id: "carrefour", cat: "grocery", name: "Carrefour", desc: "대형 마트 (같은 건물에 Rossmann·Pepco)", addr: "al. Solidarności 47", hours: "월–토 08–22", lat: 52.4377019, lng: 16.9187967 },
  { id: "azja", cat: "grocery", name: "Azjatycki Market", desc: "아시아 식재료", addr: "ul. Święty Marcin 27", hours: "월–토 10–21", lat: 52.4060835, lng: 16.9262008 },
  { id: "wowkorea", cat: "grocery", name: "WoW Korea", desc: "한국 식품점", hours: "월–토 10–20", lat: 52.4079090, lng: 16.9211954 },

  // 생필품 (폴란드엔 다이소가 없어 Pepco·Action이 그 역할)
  { id: "pepco-sol", cat: "daily", name: "Pepco", desc: "다이소 대신: 생활용품·잡화·옷", addr: "al. Solidarności 47", hours: "월–토 09–21", lat: 52.4370592, lng: 16.9193117 },
  { id: "pepco-n", cat: "daily", name: "Pepco", desc: "다이소 대신: 생활용품·잡화·옷", hours: "월–토 09–20:30", lat: 52.4501636, lng: 16.9138765 },
  { id: "action", cat: "daily", name: "Action", desc: "다이소 대신: 싼 생활용품", lat: 52.4470576, lng: 16.8903273 },
  { id: "rossmann", cat: "daily", name: "Rossmann", desc: "드럭스토어: 세면도구·화장품·약", addr: "al. Solidarności 47", hours: "월–토 09–21", lat: 52.4375867, lng: 16.9178171 },
  { id: "hebe", cat: "daily", name: "Hebe", desc: "드럭스토어", hours: "월–금 08–20, 토 08–17", lat: 52.4117940, lng: 16.9085690 },

  // 식당
  { id: "arirang", cat: "food", name: "Arirang", desc: "한식당", addr: "ul. 3 Maja 48b", hours: "매일 11–22", lat: 52.4091269, lng: 16.9248813 },
  { id: "kmama", cat: "food", name: "K-mama", desc: "한식당", hours: "12–21", lat: 52.4122652, lng: 16.9062956 },
  { id: "oseyo", cat: "food", name: "Oseyo25", desc: "한식당", hours: "월–토 14–22, 일 13–21", lat: 52.4091997, lng: 16.9361319 },
  { id: "kamienica", cat: "food", name: "Kulinarna Kamienica", desc: "푸드홀: 여러 나라 음식", addr: "ul. Podgórna 13", lat: 52.4059659, lng: 16.9313076 },

  // 관광지
  { id: "rynek", cat: "sight", name: "Stary Rynek", desc: "구시가지 광장. 매일 정오 시청 시계탑에서 염소 두 마리가 나와 박치기", lat: 52.4082892, lng: 16.9335980 },
  { id: "tumski", cat: "sight", name: "Ostrów Tumski", desc: "포즈난 대성당이 있는 섬, 폴란드가 시작된 곳", lat: 52.4113371, lng: 16.9476211 },
  { id: "malta", cat: "sight", name: "Jezioro Maltańskie", desc: "몰타 호수: 산책·조깅·겨울 스케이트", lat: 52.4038661, lng: 16.9620283 },
  { id: "cytadela", cat: "sight", name: "Park Cytadela", desc: "시내에서 가장 큰 공원", lat: 52.4215502, lng: 16.9345022 },
  { id: "browar", cat: "sight", name: "Stary Browar", desc: "옛 양조장을 고친 쇼핑몰", addr: "ul. Półwiejska 42", lat: 52.4024419, lng: 16.9253067 },
];

// 한글 발음은 근사치. 🔊로 실제 발음을 꼭 들어볼 것.
const UNITS = [
  { id: "hello", title: "인사·자기소개", phrases: [
    ["Dzień dobry", "젠 도브리", "안녕하세요 (낮)"],
    ["Dobry wieczór", "도브리 비에추르", "안녕하세요 (저녁)"],
    ["Cześć", "체시치", "안녕 (친구끼리, 만날 때·헤어질 때)"],
    ["Do widzenia", "도 비제냐", "안녕히 계세요"],
    ["Dziękuję", "젠쿠예", "감사합니다"],
    ["Proszę", "프로셰", "부탁합니다 / 여기 있어요"],
    ["Przepraszam", "프셰프라샴", "죄송합니다 / 실례합니다"],
    ["Tak / Nie", "탁 / 녜", "네 / 아니요"],
    ["Nie rozumiem", "녜 로주미엠", "이해 못 했어요"],
    ["Czy mówi pan po angielsku?", "치 무비 판 포 앙기엘스쿠", "영어 하세요? (남성에게, 여성에게는 pani)"],
    ["Mam na imię…", "맘 나 이미에", "제 이름은 …예요"],
    ["Jestem z Korei", "예스템 스 코레이", "한국에서 왔어요"],
  ]},
  { id: "shop", title: "마트·계산", phrases: [
    ["Ile to kosztuje?", "일레 토 코슈투예", "이거 얼마예요?"],
    ["Gdzie jest…?", "그제 예스트", "…어디 있어요?"],
    ["Poproszę torbę", "포프로셰 토르베", "봉투 주세요 (보통 유료)"],
    ["Nie, dziękuję", "녜, 젠쿠예", "아니요, 괜찮아요"],
    ["Kartą czy gotówką?", "카르통 치 고투프콩", "카드예요, 현금이에요?"],
    ["Kartą, proszę", "카르통, 프로셰", "카드로 할게요"],
    ["Paragon?", "파라곤", "영수증 필요하세요?"],
    ["Ma pan/pani kartę lojalnościową?", "마 판/파니 카르테 로얄노시치오봉", "멤버십 카드 있으세요?"],
  ]},
  { id: "food", title: "식당 주문", phrases: [
    ["Poproszę menu", "포프로셰 메뉴", "메뉴판 주세요"],
    ["Poproszę to", "포프로셰 토", "이거 주세요"],
    ["Na miejscu czy na wynos?", "나 미에이스추 치 나 비노스", "드시고 가세요, 포장이세요?"],
    ["Na wynos, proszę", "나 비노스, 프로셰", "포장해 주세요"],
    ["Woda niegazowana", "보다 녜가조바나", "탄산 없는 물"],
    ["Rachunek, proszę", "라후넥, 프로셰", "계산서 주세요"],
    ["Smacznego!", "스마치네고", "맛있게 드세요!"],
  ]},
];

// local: true = 현지에서 사도 됨 (지도의 마트·생필품으로 연결)
const PACKING = {
  "서류": [
    ["여권 (+사본, 사진 파일)"], ["비자 / 체류 관련 서류"], ["UAM 입학허가서 (Letter of Acceptance)"],
    ["학습계약서 (Learning Agreement)"], ["해외 여행자·유학생 보험 증서"], ["여권 사진 여러 장"], ["항공권 · 기숙사 배정 확인서"],
  ],
  "돈": [
    ["해외 결제 되는 체크·신용카드 2장"], ["즐로티(PLN) 현금 조금"], ["트래블 카드 / 환전 앱"],
  ],
  "전자기기": [
    ["유럽형 플러그 어댑터 (C/E 타입)"], ["멀티탭"], ["노트북 · 충전기"], ["보조 배터리"], ["유심 또는 eSIM"],
  ],
  "옷": [
    ["두꺼운 패딩 (겨울 영하)"], ["내복 · 히트텍"], ["방수 신발"], ["장갑 · 목도리 · 모자"], ["정장 한 벌 (행사용)"],
  ],
  "의약품": [
    ["상비약 (감기, 소화제, 진통제)"], ["평소 먹는 약 + 영문 처방전"], ["밴드 · 연고"],
  ],
  "생활용품": [
    ["수건", true], ["세면도구", true], ["이불 · 베개 (기숙사 제공 여부 확인)", true],
    ["옷걸이", true], ["드라이기", true], ["슬리퍼", true],
  ],
  "한국 음식": [
    ["고추장 · 된장 소포장"], ["라면 몇 개", true], ["김"],
  ],
};

const LINKS = [
  ["UAM 국제교류 (International Relations Office)", "https://amu.edu.pl/en"],
  ["지리학부 (WNGiG)", "https://wngig.amu.edu.pl"],
  ["USOSweb: 수강·성적", "https://usosweb.amu.edu.pl"],
  ["포즈난 대중교통 ZTM", "https://www.ztm.poznan.pl"],
];
