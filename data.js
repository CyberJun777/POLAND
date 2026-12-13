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
  { id: "jagienka", cat: "dorm", name: "DS Jagienka · Zbyszko", desc: "제주대 선배들이 배정받은 곳 (야기엔카 2인실)", addr: "ul. Piątkowska 80", lat: 52.4282450, lng: 16.9167747 },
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
    ["1인용 밥솥 (선배 추천)"], ["블록국 · 코인 육수 · 햇반 · 비빔장"], ["전기장판 (5월까지 쌀쌀)"],
  ],
};

// 교환학생 절차. 날짜는 본교·UAM 일정마다 달라서 각 단계에 내가 마감일을 넣으면 캘린더에 뜬다.
// 출처: UAM 교환학생 안내(erasmus.amu.edu.pl), 2026/27 fact sheet, 주한 폴란드 대사관 비자 안내
const STEPS = [
  { phase: "선발", items: [
    { id: "home-apply", title: "본교 교환학생 지원·선발", desc: "본교 국제처 공고에 따라 지원. 지원 학교로 UAM 선택" },
    { id: "nomination", title: "본교가 UAM에 나를 지명(nomination)", desc: "본교 담당자가 UAM에 보냄. 마감: 가을학기·1년 5월 31일 / 봄학기 11월 30일 (UAM fact sheet 2025/26)" },
  ]},
  { phase: "UAM 지원", items: [
    { id: "usosirk", title: "UAM 지원서 제출 (USOSirk)", desc: "가을·1년 4/1–6/30, 봄 10/15–12/15. 지명 후 메일로 오는 링크로 지원. 지명 때 쓴 이메일 하나만 계속 쓸 것 (비자·보안 때문)" },
    { id: "la", title: "학습계약서(Learning Agreement) 작성·승인", desc: "들을 과목을 본교·UAM 양쪽에서 승인. 영어 강의 목록은 amupie.amu.edu.pl" },
    { id: "acceptance", title: "입학허가서 원본 받기", desc: "비자에 원본 필요: 우편 원본 또는 UAM이 대사관 e-Doręczenia로 직접 보낸 것. 교환학생·학비 면제 문구가 있어야 함" },
    { id: "dorm", title: "기숙사 배정 확인 → 입주 허가서 받기", desc: "UAM 지원서에서 기숙사 희망을 함께 표시. 지원 절차가 끝나면 배정 여부를 알려 주고 입학허가서에도 적힘. 배정 보장 안 됨. 비자의 거주지 증빙으로 씀" },
  ]},
  { phase: "비자·출국 준비", items: [
    { id: "insurance", title: "보험 가입", desc: "해외 치료비 3만 유로 이상, 폴란드 체류 기간 전체 보장" },
    { id: "flight", title: "왕복 항공권 예약", desc: "출발일 = 비자 신청서의 입국일 = 보험 시작일로 맞출 것" },
    { id: "funds", title: "재정 증빙 준비", desc: "신용카드 한도 증명서(우편본) 등. 부모님 보증이면 재정보증서 공증·아포스티유" },
    { id: "visa-book", title: "e-Konsulat 방문 예약 · 신청서 작성", desc: "예약 자리가 잘 안 나니 두 달 전에 잡을 것 (제주대 선배). 신청서 수정은 예약 취소 후 다시 작성" },
    { id: "visa-submit", title: "대사관에 비자 서류 제출", desc: "입국 최소 15일 전까지. 심사 평균 15일(최대 30일), 그동안 여권은 대사관에" },
    { id: "visa-get", title: "비자 붙은 여권 받기", desc: "예약 없이 방문. 월·화 15:30–16:00, 수·목 11:30–12:00" },
  ]},
  { phase: "도착 후", items: [
    { id: "move-in", title: "기숙사 입주", desc: "" },
    { id: "buddy", title: "버디 신청 (출국 전)", desc: "메일로 오는 링크로 신청. 공항 픽업·기숙사 서류·PESEL 발급을 도와줌" },
    { id: "pesel", title: "PESEL 번호 발급", desc: "관공서는 폴란드어라 버디와 함께 가기" },
    { id: "orientation", title: "오리엔테이션 · ESN 웰컴 위크", desc: "개강 첫 주. 친구 사귀기 좋고 ESN 카드 할인 혜택" },
    { id: "la-change", title: "학습계약서 변경 (필요하면)", desc: "수강 변경 기간 안에 본교·UAM 승인" },
  ]},
  { phase: "귀국 전", items: [
    { id: "confirm-stay", title: "체류 확인서 (Confirmation of Stay) 받기", desc: "본교 제출용" },
    { id: "transcript", title: "성적증명서 (Transcript of Records) 확인", desc: "학점 인정에 필요" },
    { id: "move-out", title: "기숙사 퇴실 · 보증금 정산", desc: "" },
  ]},
];

// 주한 폴란드 대사관 「유학 목적 폴란드 내셔널 비자 체크리스트」 2026-08-01 기준, 교환학생 항목. 제출할 때 이 순서대로 정렬해야 함.
const VISA = {
  checkedAt: "2026-08-01",
  page: "https://www.gov.pl/web/hanguk/visa-type-d",
  book: "https://secure.e-konsulat.gov.pl/placowki/196",
  fee: 339390,
  dailyPln: 70,
  docs: [
    ["신청서", "e-Konsulat에서 작성 후 인쇄·서명. 37번 칸에 Seoul과 제출일, 38번에 여권과 같은 서명"],
    ["사진 2장", "3.5×4.5cm, 흰 배경, 6개월 이내, 보정 없음"],
    ["여권", "비자 만료일 뒤로 90일 이상 유효, 빈 사증 면 2장 이상"],
    ["여권 사본", "인적 사항 면"],
    ["보험 증서", "해외 치료비 최소 3만 유로, 체류 기간 전체 보장"],
    ["왕복 항공권", "예약 확인서 또는 구매한 표. 비자 기간은 귀국일과 보험 종료일 중 이른 날까지"],
    ["재학증명서", "국문 또는 영문"],
    ["입학허가서 원본", "교환학생 · 학비 면제 문구 필수. 우편 원본 또는 e-Doręczenia (ePUAP는 안 됨)"],
    ["기숙사 입주 허가서", "또는 내 이름이 적힌 임대 계약서"],
    ["재정 증빙", "신용카드 한도 증명서(우편본·한도이력조회서, 온라인 발급 불가) 등. 한국 계좌 잔액증명은 안 됨"],
    ["(부모님 보증 시) 재정보증서 + 가족관계증명서", "보증인 본인이 직접 서명 공증 + 아포스티유"],
    ["모든 서류 사본", "원본을 돌려받으려면 사본을 따로 묶어 함께 제출"],
    ["비자 수수료", "대사관에서 현금만, 환불 안 됨"],
  ],
  steps: [
    "입학허가서·기숙사 허가서·보험·항공권·재정 증빙을 먼저 모은다",
    "e-Konsulat에서 방문 예약하며 신청서 작성 → 인쇄·서명",
    "대사관 방문 (서울 종로구 삼청로 20-1). 본인만 접수, 월·화 13:30–15:30 / 수·목 09:30–11:30",
    "수수료 현금 납부, 서류는 체크리스트 순서대로",
    "심사 평균 15일 (최대 30일). 그동안 여권은 대사관 보관",
    "여권 수령: 예약 없이, 월·화 15:30–16:00 / 수·목 11:30–12:00",
  ],
};

// AMU 교환학생 후기 (2026-12 조사). 요약은 직접 쓴 한 줄. ad: 업체(숙소 플랫폼)와 협업했거나 업체가 홍보에 쓰는 글
const JNU_BOARD = "https://intl.jejunu.ac.kr/intl/detachment/dispatchreview.htm?act=view&seq=";
// 제주대 국제교류처 파견후기 게시판의 AMU 결과보고서에서 뽑은 공통점 (2025-1 두 편, 2025-2 한 편)
const JNU_TIPS = [
  ["기숙사", "세 명 모두 야기엔카(Jagienka, ul. Piątkowska 80) 2인실에 자동 배정. 제주대 파견생은 숙소비 면제. 층마다 공용 주방 2개·세탁기 1대(대기 있음), 방에 화장실·작은 냉장고. 와이파이 없음. 시설은 좋은 편이 아니라는 평"],
  ["통학", "기숙사 → 모라스코 캠퍼스: 트램 10~15분 + 도보 5~10분. 트램 정류장·대형 마트·편의점 도보 3~5분"],
  ["수강신청", "도착 후 전산 신청, 레벨테스트 없음. 실라버스 보고 종강 빠른 과목, 교환학생용 과목이 편하다는 조언"],
  ["관광 수업", "관광경영학과 선배(2025-1): Tour Guiding(5 ECTS, 기말에 직접 가이드 투어), Responsible Travelers: English for Sustainable Tourism(4 ECTS, 추천), Communication in the Cross-Cultural Tourism(4 ECTS)"],
  ["비자", "대사관 방문 예약 잡기가 어려우니 두 달 전에 예약하라는 조언. 받는 데 1~3주"],
  ["버디", "출국 전 버디 신청 추천. 공항 픽업, 기숙사 서류, PESEL 번호, 택배 수령을 도와줌. 대부분 한국어과 학생. 관공서는 폴란드어라 버디가 필요"],
  ["생활비", "마트 물가는 한국보다 싸고 외식은 비슷하거나 조금 비쌈. 외식 안 하면 월 50만 원 안팎, 식비 월 40만 원. 휴대폰은 Orange Flex eSIM"],
  ["챙길 것", "1인용 밥솥, 블록국·코인 육수·햇반·비빔장 등 한식 재료, 전기장판, 상비약(현지 병원·보험 처리가 어려웠다는 경험)"],
  ["학교생활", "개강 첫 주 ESN 웰컴 위크 꼭 참석. ESN 카드로 Ryanair 10% 할인·수하물 추가, FlixBus 할인. 휴일이 잦은데 따로 공지가 없어 학사 일정 확인 필요"],
  ["퇴실", "청소·가구 상태 검사 후 보증금 반환 서류. 입주할 때 방 상태를 동영상으로 남겨 두라는 조언"],
];

// AMU 2026/27 학사 일정. 출처: 총장령 174/2025/2026 (2026-02-27)
// https://bip.amu.edu.pl/__data/assets/pdf_file/0029/650819/ZR-174-2025-2026.pdf
const AMU_CAL = [
  ["2026-10-01", "AMU 개강·입학식 (수업 없음)"],
  ["2026-10-31", "AMU 휴강일"],
  ["2026-11-02", "AMU 휴강일"],
  ["2026-12-23", "AMU 겨울방학 시작 (~1/6)"],
  ["2027-01-29", "AMU 금요일이지만 수요일 시간표"],
  ["2027-02-02", "AMU 1학기 마지막 수업일 (화요일이지만 수요일 시간표)"],
  ["2027-02-03", "AMU 1학기 시험 기간 (~2/16)"],
  ["2027-02-17", "AMU 학기 사이 방학 (~2/23)"],
  ["2027-02-24", "AMU 2학기 개강 (1학기 재시험 ~3/7)"],
  ["2027-03-25", "AMU 봄방학 (~3/30)"],
  ["2027-05-02", "AMU 휴강일"],
  ["2027-05-12", "AMU 휴강일 (스포츠의 날)"],
  ["2027-05-16", "AMU 휴강일"],
  ["2027-05-28", "AMU 휴강 (~5/30)"],
  ["2027-06-16", "AMU 수요일이지만 월요일 시간표"],
  ["2027-06-20", "AMU 2학기 마지막 수업일"],
  ["2027-06-21", "AMU 2학기 시험 기간 (~7/4)"],
  ["2027-07-05", "AMU 여름방학 (~8/31)"],
  ["2027-09-01", "AMU 2학기 재시험 (~9/14)"],
];

const REVIEWS = [
  { group: "야기엔카 기숙사 (제주대 선배들이 배정받은 곳)", items: [
    { title: "Zbyszko & Jagienka 공식 안내", url: "https://amu.edu.pl/en/education/amu-dormitories/zbyszko-and-jagienka", src: "AMU 공식", date: "2026 확인", note: "방 크기, 월세, 시설, 교통. 건물 사진 1장",
      img: "https://amu.edu.pl/__data/assets/image/0020/270542/Poznan_DS_Zbyszko_i_Jagienka.JPG", detail: [
      ["건물", "1962년 지음, 야기엔카는 2010년 전면 개조. 186실, 1인실·2인실 모두 약 20㎡. 엘리베이터 3대"],
      ["방", "모든 방에 욕실과 작은 냉장고. 간이 주방 딸린 방은 8실뿐"],
      ["공용", "공용 주방(3구 전기레인지, 오븐이나 전자레인지). 건조기와 스터디룸은 2개 층마다 하나. 두 건물 공용 헬스장, 자전거 주차장"],
      ["월세", "2인실 1인당 750zł, 1인실 990zł (제주대 파견생은 지금까지 면제)"],
      ["교통", "트램 12·14·15·16번, 버스 182·190·193번. 시내까지 약 20분, Poznań Plaza 쇼핑몰은 트램 3분"],
      ["주변", "바로 앞 Biedronka 마트와 택배 보관함"],
      ["연락", "zbij@amu.edu.pl · +48 61 829 30 51"],
      ["확인 안 됨", "룸메이트 배정 방식(남녀), 와이파이, 보증금. 배정 통보 뒤 기숙사에 물어볼 것"],
    ]},
    { title: "기숙사 공식 사진첩: 방·욕실·주방·세탁실", url: "https://zbyszkouam.web.amu.edu.pl/galeria/", src: "야기엔카·즈비슈코 기숙사 홈페이지", date: "2024~2026", note: "기숙사가 직접 올린 2인실, 방 욕실, 공용 주방, 세탁실 사진",
      gallery: [
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2024/04/IMG20240222130117-1.jpg", "2인실"],
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2024/02/IMG20240222130112-768x1024.jpg", "2인실 (입구 쪽)"],
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2024/04/IMG20240222130043-edited-683x1024.jpg", "방 욕실"],
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2024/02/IMG20240222110810-768x1024.jpg", "공용 주방"],
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2024/02/IMG20240222111447-768x1024.jpg", "공용 주방"],
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2025/12/IMG_20251211_115059-574x1024.jpg", "세탁실"],
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2025/12/IMG_20251211_113806-576x1024.jpg", "스터디룸"],
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2025/12/IMG_20251211_120347-300x169.jpg", "야기엔카 조용한 방"],
        ["https://zbyszkouam.web.amu.edu.pl/wp-content/uploads/2026/03/sil_01-300x173.jpg", "헬스장"],
      ], detail: [
      ["더 보기", "기숙사 인스타그램 @osjagienkaizbyszko, 입주 문의 jagienkauam@amu.edu.pl"],
    ]},
    { title: "야기엔카 새 휴게 공간 개관 (사진 6장)", url: "https://amu.edu.pl/en/news-and-events/news/new-student-space-in-jagienka-dormitory?SQ_PAINT_LAYOUT_NAME=gallery", src: "AMU 뉴스", date: "2025-04",
      note: "게임·책·음악·탁구가 있는 학생 휴게실이 생겼고 매일 열림", img: "https://amu.edu.pl/__data/assets/image/0034/595339/varieties/h600.jpg", detail: [
      ["내용", "2025년 4월 야기엔카에 학생 휴게 클럽이 열림. 보드게임, 책, 음악, 탁구"],
    ]},
    { title: "Dom Studencki Jagienka 정보·후기", url: "https://www.otouczelnie.pl/akademik/ID-1897fd/Akademiki-Uniwersytetu-im-Adama-Mickiewicza-w-Poznaniu/ID-29b650/Dom-Studencki-Jagienka", src: "otouczelnie.pl (폴란드어)", note: "기숙사 시설 목록과 학생 후기", detail: [
      ["후기 요지", "깨끗하고 방마다 욕실이 있다는 평. 행정실 직원이 영어를 잘 못하고, 두 건물 사이 파티 소음이 있다는 불만도 있음"],
    ]},
    { title: "Accommodation in Poznan", url: "https://erasmusu.com/en/erasmus-poznan/erasmus-blog/accommodation-in-poznan-550046", src: "Erasmusu 블로그 (영어)", note: "에라스무스 학생의 포즈난 숙소 비교 글", detail: [
      ["야기엔카", "가장 좋은 기숙사 중 하나로, 안은 호텔 같다는 평"],
    ]},
    { title: "제주대 선배들의 야기엔카 이야기", url: "#reviews", src: "이 사이트", note: "아래 제주대 선배 보고서에서", detail: [
      ["2023·2025", "선배 네 명 모두 야기엔카 2인실 자동 배정, 숙소비 면제"],
      ["불편", "와이파이 없음, 층마다 세탁기 1대, 건조기 부족, 시설은 좋은 편 아님"],
      ["팁", "입주 때 방 상태 동영상, 보증금은 Revolut로, 1인용 밥솥·전기장판"],
    ]},
  ]},
  { group: "제주대 선배 보고서 (국제교류처 게시판)", items: [
    { title: "2025-1학기 결과보고서 (관광경영학과)", url: JNU_BOARD + "260704", src: "제주대 국제교류처", date: "2025-07", note: "관광 수업 3과목 후기, 야기엔카, 생활비 월 50만 원 안팎", detail: [
      ["기간", "2025-02-20 ~ 2025-06-11 (1학기)"],
      ["비자", "온라인 신청서 → 대사관 방문 제출 → 수령. 1주 걸림, 약 16만 원. 보험은 3만 유로 이상 보장"],
      ["항공·보험", "LOT 폴란드항공 인천–바르샤바–포즈난 왕복 약 123만 원(파견 2달 전, 여행사). 장기 유학생 보험 약 23만 원"],
      ["도착", "학교 픽업 없음, 택시. 학기 초 오리엔테이션 있음. 버디가 PESEL 발급 등 도와줌, 대부분 한국어과 학생"],
      ["기숙사", "야기엔카 2인실 자동 배정, 남녀 구분 없음, 관리비 학교 지원. 층마다 공용 주방 2개·세탁기 1대(대기 있고 성능 아쉬움), 와이파이 없음. 트램 정류장 5분, 마트·편의점 5분, 쇼핑센터 15분. 방학에도 지낼 수 있음(약 25만 원)"],
      ["수업", "도착 후 전산 수강신청, 레벨테스트 없음. Introduction to the Tourism II. Tour Guiding (5 ECTS, 기말에 직접 가이드 투어) · Responsible Travelers: English for Sustainable Tourism (4 ECTS) · Communication in the Cross-Cultural Tourism (4 ECTS). 추천은 Responsible Travelers: 과제·조별과제가 많지만 교수님이 열정적이고 영어를 많이 씀"],
      ["학교", "모라스코 캠퍼스에 학생식당 2곳, 도서관 이용 가능. 기숙사에서 도보 5분 + 트램 10분"],
      ["생활", "외식은 한국보다 약간 비싸고 입맛에 안 맞는 경우가 많아 주로 요리. 마트는 훨씬 쌈, 외식 안 하면 월 50만 원 정도(여행하면 더). 밥솥·블록국·육수 코인 챙길 것, 없으면 한인 마트나 Allegro. 휴일이 잦은데 공지가 없으니 학사 일정 확인"],
      ["학교생활", "개강 첫 주 웰컴데이즈 5일, 매주 학생 파티. ESN 카드로 FlixBus 할인, Ryanair 10% 할인·수하물 추가"],
      ["귀국", "퇴실 때 청결·가구 검사 후 보증금 반환 서류. 입주할 때 방 상태를 동영상으로 찍어 둘 것. Orange Flex eSIM 해지"],
      ["한 줄 평", "안전하고 싸고 유럽 어디든 가기 좋은 도시. 전반 만족도 ‘매우 만족’, 수업은 ‘보통’"],
    ]},
    { title: "2025-1학기 결과보고서", url: JNU_BOARD + "260735", src: "제주대 국제교류처", date: "2025-07", note: "의학과. 비자 예약은 두 달 전에, 버디 도움, 챙겨갈 한식 재료", detail: [
      ["기간", "2025-02-20 ~ 2025-06-30 (1학기)"],
      ["비자", "온라인 신청서·방문 예약 → 대사관 제출 → 2~3주 뒤 방문 수령, 약 12만 원. 방문 예약 잡기가 어려워 1주일 마음 졸임 → 두 달 전에 예약할 것"],
      ["항공·보험", "에미레이트 인천–두바이–포즈난 편도 약 80만 원(1달 전). 귀국 KLM 편도 약 130만 원 → 왕복으로 사는 게 훨씬 쌈. 유학생 보험 약 30만 원"],
      ["도착", "출국 전 버디와 연락해 공항 픽업 받음(택시 약 1.2만 원, 20분). 오리엔테이션에서 에코백·머그컵 줌"],
      ["버디", "공항 픽업, 기숙사 입소 서류, PESEL 발급, 한국 택배 수령까지 도움. 관공서는 폴란드어라 버디 없으면 힘듦 → 꼭 신청"],
      ["기숙사", "야기엔카 2인실, 숙소비 면제, 보증금은 Revolut 앱으로 냄. 방에 침대·책상·옷장·작은 냉장고·화장실(샤워). 컨디션은 좋은 편이 아님. 침구는 주지만 이케아에서 새로 삼. 와이파이 없음. 방학 중엔 680즈워티"],
      ["수업", "Responsible Travelers (4 ECTS, 추천: 교환학생용이라 편함) · Tumors and their microenvironment (4 ECTS, 추천: 석사생과 같이 듣는 실험 수업) · Behavioral & Cognitive Neuroscience (5 ECTS, 비추천: 15주로 종강 늦고 60문제 중 31개 맞혀야 통과). 실라버스 보고 종강 빠른 과목·교환학생용 과목 고를 것"],
      ["생활", "외식은 한국과 비슷하거나 비쌈, 식료품은 훨씬 쌈. 1인용 밥솥, 블록국·볶음김치·김자반·코인 육수·햇반·비빔장·불닭소스 유용. 5월까지 쌀쌀해 전기장판 애용. Żabka 핫도그 추천. 기숙사에서 20분 거리 헬스장 cityfit"],
      ["병원", "감기로 병원 가려 했지만 병원과 보험사 소통이 안 돼 진료를 못 받음 → 상비약은 한국에서"],
      ["조언", "포즈난은 한국보다 안전하게 느껴질 만큼 치안이 좋음. 수업이 많지 않아 여유 시간이 많으니 계획을 세워 둘 것(이 선배는 랩실 인턴을 함)"],
    ]},
    { title: "2025-2학기 결과보고서", url: JNU_BOARD + "268665", src: "제주대 국제교류처", date: "2026", note: "식품생명공학과. 야기엔카 2인실, 겨울 추위·일요일 휴무, 화학 계열 수업", detail: [
      ["기간", "2025-10-01 ~ 2026-02-18 (2학기). 9월 19일 출국"],
      ["비자", "온라인 신청 → 방문 예약 → 대사관 제출 → 2주 뒤 수령, 206,820원"],
      ["항공·보험", "대한항공 인천–프랑크푸르트(마일리지) + 루프트한자 프랑크푸르트–포즈난 약 41만 원, 4달 전 구입. 프랑크푸르트에서 입국심사. 위탁 수하물 추가 약 13만 원. 유학생 보험 약 34만 원"],
      ["도착", "버디 픽업이 있었지만 일찍 와서 직접 이동. 개강 전 큰 홀에서 오리엔테이션. 버디는 메일 링크로 신청"],
      ["기숙사", "야기엔카 2인실, 관리비 면제. 침대·책상·침구·화장실, 공용 라운지·주방. 세탁기는 층마다 1대, 건조기는 건물 전체에 2대라 불편. 방학에도 돈을 더 내면 지낼 수 있음"],
      ["수업", "도착 후 전산 신청. Cosmetic Product Analysis (5 ECTS, 추천: 실험·보고서가 많지만 교수님 설명이 좋음) · Introduction to Fluorescence (3 ECTS, 발표) · French for Beginners 1 (4 ECTS, 비추천: 초급인데 진도가 빠름). 영어 수업이지만 발음·말 속도 때문에 알아듣기 어려울 때가 있음"],
      ["생활", "12월부터 매우 춥고 해가 3~4시에 짐. 식료품은 싸고 외식은 한국과 비슷, 영화관·헬스장은 더 쌈. 한식당·한인 마트가 잘 갖춰져 있음. 일요일엔 마트 대부분 휴무 → 미리 장보기. 길 표지는 폴란드어라 번역기 필요"],
      ["행사·휴일", "10/31 할로윈 파티, 11월부터 크리스마스 마켓, 11/11 독립기념일, 12/18~1/6 크리스마스 방학"],
      ["여행", "폴란드 학생은 기차 반값. 저가 항공·기차가 많고 베를린이 가까워 유럽 여행이 편함"],
      ["기타", "휴대폰은 Orange Flex 요금제. 도착 후 PESEL 번호 발급(버디 도움 필요)"],
    ]},
    { title: "2025-1학기 도착보고서", url: JNU_BOARD + "260646", src: "제주대 국제교류처", date: "2025", note: "버디 픽업, 숙소비 면제, 첫 학기 수강 과목", detail: [
      ["도착", "2월 21일 포즈난 공항, 버디 픽업(약 1.2만 원, 20분)"],
      ["숙소", "기숙사, 숙소비 면제"],
      ["처음 신청한 과목", "Games and play in education · Responsible Travelers: English for Sustainable Tourism · Tumors and their microenvironment · Behavioral & Cognitive Neuroscience (각 4 ECTS)"],
    ]},
    { title: "2025-1학기 도착보고서 (관광 수업)", url: JNU_BOARD + "260621", src: "제주대 국제교류처", date: "2025", note: "관광 수업 3과목 신청, 볼트 택시, 숙소비 면제", detail: [
      ["항공", "LOT 폴란드항공 인천–바르샤바–포즈난 왕복 약 123만 원, 파견 2달 전 여행사에서 구입. 2월 21일 자정 도착"],
      ["보험", "장기 유학생 보험 약 23만 원"],
      ["공항→숙소", "볼트(택시) 약 1.2만 원, 20분"],
      ["숙소", "기숙사, 숙소비 면제"],
      ["신청 과목", "Communication in the Cross-Cultural Tourism (4) · Games and play in education (4) · Introduction to the Tourism II. Tour Guiding (5) · Responsible Travelers: English for Sustainable Tourism (4 ECTS)"],
    ]},
    { title: "2023-1학기 도착보고서 (관광 수업)", url: JNU_BOARD + "251318", src: "제주대 국제교류처", date: "2023", note: "Tour Guiding·Wine tourism, 야기엔카 무료", detail: [
      ["도착", "2023-02-13 17:50 포즈난 와비차 공항, LOT 항공권 약 140만 원(여행사). 택시 약 9천 원, 30분"],
      ["숙소", "기숙사 무료, 주소 Piątkowska 80 (야기엔카)"],
      ["보험", "국내 유학생 보험 약 26만 원"],
      ["신청 과목", "Introduction to the Tourism 2, Tour Guiding classes (5 ECTS) · Wine tourism (6 ECTS)"],
      ["후배에게", "비자 서류는 받는 데 오래 걸리는 것이 있으니 미리 준비. 통장 개설·거주지 등록은 버디가 같이 해 줘서 쉬웠음. 개강이 다가오면 버디 참여·수강신청 메일이 오니 학교 메일 자주 확인. 휴강 공지도 메일로 옴"],
    ]},
    { title: "2020-1학기 결과보고서", url: JNU_BOARD + "251233", src: "제주대 국제교류처", date: "2020", note: "한카 기숙사, 교육학부 수업, 코로나로 비대면 전환 (251234도 같은 내용)", detail: [
      ["기간", "2020-02-24 ~ 2020-06-17 (1학기)"],
      ["비자", "대사관 홈페이지에서 서류 확인·방문 예약 → 방문 제출(현금만) → 메일 받고 수령. 당시 일반 78,280원·급행 117,420원 (지금은 금액이 다름)"],
      ["항공·보험", "국제학생증 유스 요금으로 여행사 구입, 출국 약 33만 원. 유학생 보험 약 19만 원"],
      ["돈", "즈워티는 한국에서 구하기 어려워 유로로 바꿔 가서 현지 환전. 현지 은행(Millennium) 계좌·카드를 만들면 결제가 편함, 귀국 전 계좌 해지"],
      ["도착", "공항→한카 기숙사 우버 약 20즈워티. 버디 프로그램을 몰라 신청 못 한 것을 아쉬워함"],
      ["기숙사", "한카 2인실, 남녀 구분, 취사 가능, 관리비 학교 지원(자동 배정). 보증금 600즈워티 별도, 퇴실 때 돌려받음. 시설 청결. 기숙사 직원 중 영어 되는 사람이 적음"],
      ["수업", "Well Being in Education · Poland for Beginners · Method of Drama · Ethics in the Global World. 최소 12학점, USOS로 신청, 수강 정정 1~2주. 코로나로 시험이 에세이로 대체"],
      ["생활", "종교 휴일에는 가게가 거의 닫음. 외식 6~7천 원 선, 학생증으로 기차 51% 할인. 자코파네·크라쿠프 여행 추천"],
      ["조언", "젊은 사람·체인점 직원 말고는 영어가 잘 안 통하니 폴란드어를 조금 배워 갈 것. 빤히 쳐다보는 건 대개 신기해서이니 움츠러들지 말 것"],
    ]},
    { title: "2020-2학기 결과보고서", url: JNU_BOARD + "251236", src: "제주대 국제교류처", date: "2021", note: "한카 1인실, 코로나 시기 비대면 학기", detail: [
      ["기간", "2020-10-01 ~ 2021-02-26 (2학기)"],
      ["항공", "출국 약 2달 전 에어프랑스 왕복 약 125만 원. 바르샤바 도착 후 기차 약 3시간으로 포즈난 (intercity 미리 예약하면 쌈)"],
      ["보험·돈", "유학생 보험 약 22만 원. 현지에서 Revolut 앱으로 애플페이 사용"],
      ["짐", "폴란드→한국 택배가 추가 수하물보다 쌀 때가 많으니 둘 다 알아볼 것"],
      ["버디", "AMU에 문의해 멘토 프로그램 신청 → 기차역 마중 가능"],
      ["기숙사", "한카 1인실, 개인 욕실, 지하 세탁실(세탁기·건조기 무료), 공용 주방. 공유기 설치 불가라 학교 와이파이, LAN 선 사 두면 안전. 도심과 가깝고 새 건물이라 추천"],
      ["수업", "Philosophy of Law (8) · Cultural Policies (5) · Polish (4 ECTS). 수강 정정 3주, 중간고사 없음, 기말은 과제·인터뷰"],
      ["생활", "식비 월 30만 원 이하. 식료품은 한국의 3/4 정도. 1월에 눈이 잘 쌓임. Orange 유심, 쇼핑은 Allegro. 네이버 카페 ‘여기는 폴란드’ 추천"],
      ["조언", "포즈난은 치안이 좋고 인종차별이 적은 편. 젊은 사람들은 영어를 조금 하고 친절함. 혼자 시간을 잘 보낼 자신이 있으면 추천"],
    ]},
    { title: "2020학기 사진 자료", url: JNU_BOARD + "251235", src: "제주대 국제교류처", date: "2020", note: "즈비슈코 기숙사 방·화장실·공용 주방, 캠퍼스, Manekin 식당, Avenida 쇼핑몰 사진", detail: [
      ["기숙사", "즈비슈코 2인실: 출입문 옆 개인 화장실(샤워 부스), 양쪽에 같은 구조의 침대·책상, 공용 주방에 전기레인지"],
      ["추천", "팬케이크 식당 Manekin, 중앙역과 붙은 쇼핑몰 Avenida"],
    ]},
  ]},
  { group: "블로그 (한국어)", items: [
    { title: "폴란드 교환학생 #2 | AMU 포즈난 교환학생 플랫 구하기", url: "https://blog.naver.com/jha_113/224353253290", src: "네이버 블로그", date: "2026-07", note: "AMU 교환학생이 PepeHousing·Otodom·Citymate로 자취방 구하고 계약한 과정", ad: true, detail: [
      ["안내", "네이버 블로그는 자동으로 읽을 수 없어 요약하지 못함. 아래 원문 링크로 보세요"],
    ]},
    { title: "폴란드 교환학생 #2-번외편 | AMU 기숙사에 떨어졌다면", url: "https://blog.naver.com/jha_113/224359887644", src: "네이버 블로그", date: "2026-07", note: "기숙사 배정 못 받았을 때 포즈난에서 방 구하기", ad: true, detail: [
      ["안내", "네이버 블로그는 자동으로 읽을 수 없어 요약하지 못함. 아래 원문 링크로 보세요"],
    ]},
    { title: "[폴란드 유학노트 #2] 기숙사 광탈… 자취방 월세 계약까지", url: "https://polskonote.tistory.com/2", src: "티스토리 (네이버에도 같은 글)", date: "2026-08", note: "기숙사 탈락 후 포즈난 숙소 플랫폼 비교·계약 후기", ad: true, detail: [
      ["상황", "학교 기숙사에서 ‘자리 없음’으로 떨어짐 (기숙사는 2~3인실, 학교까지 도보 30분)"],
      ["비교한 곳", "Pepe Housing, Otodom, OLX, Booking·Airbnb 단기숙박, Citymate → Citymate로 계약"],
      ["Citymate", "회사와 직접 계약, 가구·가전 포함, 공과금 포함 월세 하나로 냄. 최소 6개월. 학교까지 15/30/45분 필터와 지도로 주변 시설 확인 가능"],
      ["비용 예시", "월세 1,348zł, 보증금 1,350zł, 중개수수료 1,348zł. 예약금 500zł는 수수료에서 빠짐. 글쓴이 예산은 월 800~1,400zł(약 30~50만 원)"],
      ["계약", "예약 후 메일로 인적사항 입력(링크 7일 유효), 온라인 전자서명. 계약서 PDF를 대사관 거주지 증빙으로 씀"],
      ["협찬", "글 위에 Citymate 할인 혜택을 받았다고 밝힘"],
    ]},
    { title: "[포즈난 기행] 폴란드의 연고대급 대학 탐방", url: "https://brunch.co.kr/@7dc6946958bd423/125", src: "브런치", date: "2026-06", note: "다른 학교 교환학생이 AMU 캠퍼스를 둘러본 여행기. 시내 캠퍼스와 북쪽 모라스코 캠퍼스가 멀다는 점", detail: [
      ["학교", "AMU는 20개 학부, 300여 전공을 폴란드어·독일어·영어로 가르침. 글쓴이는 폴란드 상위 3대 대학으로 소개"],
      ["캠퍼스", "구시가지 쪽 시내 캠퍼스(인문·사회)와 북쪽 외곽 모라스코 캠퍼스(자연과학·이공계)가 멀리 떨어져 있고, 건물이 도시 곳곳에 흩어져 있음"],
      ["성격", "교환학생이 아니라 여행자로 들른 사진 위주 글이라 생활 정보는 거의 없음"],
    ]},
  ]},
  { group: "영상", items: [
    { title: "교환학생, 어디까지 알고 있니? (KNU-AMU 교환학생 인터뷰)", url: "https://www.youtube.com/watch?v=79exeIX4Z8E", src: "YouTube", note: "AMU에 다녀온 한국 학생 인터뷰", detail: [
      ["안내", "영상이라 글로 요약할 수 없음. 아래 링크에서 보세요 (설명란도 비어 있음)"],
    ]},
    { title: "KNU Global Learning Story 해외파견 최우수상 (AMU 파견)", url: "https://www.youtube.com/watch?v=EGXQPb5EHZU", src: "YouTube", note: "AMU 한 학기 정착 과정과 학교생활 영상", detail: [
      ["안내", "영상이라 글로 요약할 수 없음. 아래 링크에서 보세요 (설명란도 비어 있음)"],
    ]},
  ]},
  { group: "외국 학생 후기 (독일어)", items: [
    { title: "Poznań 2022/23 겨울학기 (법학부)", url: "https://www.uni-potsdam.de/de/international/outgoing/studium/stories-of-exchange-studium/polen/poznan-2022/23", src: "포츠담대", note: "지인 통해 셰어하우스, 학기 단위 학생 교통권이 싸다", detail: [
      ["숙소", "기숙사를 제안받았지만 거절(기숙사가 더 쌈). 지인 소개로 셰어하우스 방 약 160유로(공과금 별도), 12개월 계약이지만 후임자 구하면 중도 해지 가능. 개강 직전까지 방을 못 구한 학생도 있으니 일찍 찾을 것, 페이스북 그룹에도 매물"],
      ["수업", "교환학생용 영어 수업이 많고 20~30명. 세미나식이라 참여가 중요하고 출석 체크. 평가는 발표·에세이, 필기시험 없음. 폴란드 학생과 수업이 분리돼 현지 학생과 어울리기 어려움"],
      ["돈", "즈워티만 받음, 해외 인출 수수료 없는 카드 추천. 학생 학기 교통권을 판매처에서 구입"],
      ["생활", "모라스코 캠퍼스는 대중교통이 불편해 자전거 추천. 마트는 Biedronka·Lidl·Netto·Carrefour. 채식 식당이 많음. 에니그마 박물관, 크리스마스 마켓"],
    ]},
    { title: "Poznań 2022/23 여름학기", url: "https://www.uni-potsdam.de/de/international/outgoing/studium/stories-of-exchange-studium/polen/poznan-2022/23-2", src: "포츠담대", note: "학업 분위기 좋음, ESN 환영 행사가 많다", detail: [
      ["숙소", "기숙사는 2인실뿐이라 신청 안 함. pepehousing은 수수료가 붙고 월세가 개인 임대보다 비싸며 집주인과 직접 연락이 안 됨. 폴란드어 하는 현지인과 같이 찾는 게 제일 쉬움"],
      ["수업", "영어 수업, 대부분 교환학생. 첫 주부터 수업 시작. 건물이 흩어져 있어 미리 강의실 답사 추천. 모라스코 캠퍼스는 신축, 도서관은 따로 등록"],
      ["행정", "등록·수강신청은 USOSweb·앱으로, 담당자와 버디가 도와줌"],
      ["물가", "카푸치노 약 2.5유로, 피자 약 7유로. 학생 정기권은 ZTM 고객센터. 새벽 1시 이후 버스가 거의 없고 우버가 쌈"],
      ["생활", "겨울은 춥고 어두워 봄학기 추천. ESN 펍 퀴즈·주말 여행이 많음. 폴란드어 기초 수업 추천"],
    ]},
    { title: "Poznań 2023/24 겨울학기", url: "https://www.uni-potsdam.de/de/international/outgoing/studium/stories-of-exchange-studium/polen/poznan-2023/24-2", src: "포츠담대", note: "pepehousing으로 예르지체 구역 거주, 과목마다 개강 주가 다름", detail: [
      ["숙소", "몇 달 전에 pepehousing으로 6개월 예약, 기숙사보다 비쌈. 더 싸게는 기숙사나 OLX 개인 매물. 예르지체(Jeżyce) 구역, 식당·카페가 많은 오래된 동네"],
      ["수업", "영어 수업이 많고 선택이 자유로움, USOS로 신청. 과목마다 첫 수업 주가 달라 놓칠 수 있지만 교수와 얘기하면 참여 가능"],
      ["행사", "교환학생 전체·학과별 오리엔테이션, ESN 오리엔테이션 주간"],
      ["볼거리", "정오 구시가지 시청 탑의 염소 인형, Zamek 문화센터, 영어 원어 영화 Kino Muza, 화요일 무료 박물관. 비건 식당 많음"],
    ]},
  ]},
];
const REVIEW_SEARCH = [
  ["네이버 블로그에서 ‘포즈난 교환학생’", "https://search.naver.com/search.naver?where=blog&query=" + encodeURIComponent("포즈난 교환학생")],
  ["네이버 블로그에서 ‘아담 미츠키에비치 교환’", "https://search.naver.com/search.naver?where=blog&query=" + encodeURIComponent("아담 미츠키에비치 교환학생")],
  ["유튜브에서 ‘Poznan exchange’", "https://www.youtube.com/results?search_query=" + encodeURIComponent("AMU Poznan exchange student")],
];

const LINKS = [
  ["UAM 국제교류 (International Relations Office)", "https://amu.edu.pl/en"],
  ["지리학부 (WNGiG)", "https://wngig.amu.edu.pl"],
  ["USOSweb: 수강·성적", "https://usosweb.amu.edu.pl"],
  ["UAM 교환학생 지원 방법", "https://erasmus.amu.edu.pl/en/incoming-students2/how-to-apply"],
  ["영어 강의 목록 (AMUPIE)", "https://amupie.amu.edu.pl"],
  ["주한 폴란드 대사관: 국가비자 D", "https://www.gov.pl/web/hanguk/visa-type-d"],
  ["포즈난 대중교통 ZTM", "https://www.ztm.poznan.pl"],
];
