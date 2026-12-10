/* 미리노트 v2 — 세트 구성 (강사 강의안 'Set별 출제 질문' 사진 기준, 2026-12-10)
   카드 내용·음성은 v1(../index.html) 원본 카드를 그대로 씀. 여기엔 '어느 카드를 어느 세트 몇 번에' + 세트용 메모만.
   q(질문, 카드id, 메모) · 카드id가 null이면 🆕 준비 중 자리
   메모 ops: {at:i, m:'문장 앞부분', x:1} 취소선 / {at:i, m, to:'새 문장'} 취소선 + 아래 파란 글씨 / {before:i 또는 after:i, add:'새 문장'} 파란 글씨 끼워 넣기
   (i = 카드 스크립트의 문장 번호, 0부터. m은 v1 문장이 바뀌었는지 확인용) */
(function () {
  const q = (k, id, ops, pend) => ({ k, id, ops, pend });
  const S = (label, qs) => ({ label, qs });

  /* ===== 세트용 메모 ===== */
  const OP = {
    h3_event: [{ before: 0, add: "Something happened to me a couple of years ago that really changed my health habits." }],
    r5_delivery: [
      { at: 0, m: "I think restaurants", to: "I think delivery food in Korea has changed a lot over the years." },
      { at: 1, m: "Back in the day", to: "Back in the day, most delivery places didn't have any healthy options." },
      { at: 4, m: "That's why", to: "That's why a lot of delivery places now have healthy menus." },
      { after: 6, add: "These days, delivery apps have lots of healthy options, like salads and grain bowls." },
      { at: 7, m: "At the end", to: "At the end of the day, delivery food in Korea is much healthier than before, so people can enjoy it without feeling guilty." }],
    fa2_style: [
      { before: 0, add: "I'm not really into fashion, so I usually go for comfortable clothes." },
      { at: 0, m: "I usually shop", x: 1 },
      { at: 9, m: "Overall", to: "These days, comfortable and practical clothes are my style." }],
    re4_kid: [
      { at: 0, m: "I think recycling", to: "When I was a kid, there wasn't really any recycling." },
      { after: 0, add: "We just put everything in one trash bag, and that was it." },
      { at: 5, m: "For example", x: 1 }],
    i2_young: [{ before: 0, add: "Many young people in Korea want to work at Samsung Electronics or SK Hynix." }],
    i2_3y: [
      { before: 0, add: "I'm interested in the semiconductor industry because I work in it." },
      { at: 2, m: "A few years ago", to: "Three years ago, the industry went through a major downturn, and their profits dropped a lot." }],
    w2_env: [{ at: 0, m: "Jobs have changed", to: "The way people work has changed a lot in recent years, mainly because of technology." }],
    t3_memo: [{ at: 0, m: "Technology has changed", to: "The most memorable technology for me is ChatGPT." }],
    t2_disap: [{ before: 0, add: "When Apple released the new Siri with AI, a lot of people, including me, were really disappointed." }],
    t3_ai: [
      { at: 0, m: "Technology has changed", to: "One recent technology I find amazing is AI, especially ChatGPT." },
      { at: 3, m: "In the past", x: 1 }],
    w3_search: [{ before: 0, add: "I think the way people search for information online has changed a lot over the years." }],
    t4_inet: [{ before: 0, add: "One big concern people have about the internet is addiction, especially among young people." }],
    g2_buddha: [{ at: 2, m: "Last month", to: "On Buddha's Birthday, which is a public holiday in Korea, we decided to check out a well-known temple food restaurant." }],
    g4_city: [
      { at: 0, m: "I think community", to: "I think community events in small towns and big cities are quite different." },
      { at: 1, m: "Back in the day", to: "In small towns, community gatherings are mostly for people in the same neighborhood." },
      { at: 2, m: "That's because", to: "That's because everyone is familiar with their neighbors." },
      { at: 3, m: "People got", to: "People get together for holiday celebrations, share meals, and catch up with one another." },
      { at: 4, m: "But these days", to: "But in big cities, people don't really know their neighbors, so online communities are really popular." },
      { at: 9, m: "All in all", to: "All in all, small towns feel closer, but big cities give people more ways to make friends." }],
    t3_short: [
      { at: 1, m: "Now, it's", to: "Now, it's much faster and more convenient." },
      { at: 7, m: "The downside", x: 1 }, { at: 8, m: "Train, bus", x: 1 }, { at: 9, m: "Even though", x: 1 }],
    t3_past: [
      { at: 1, m: "Now, it's", x: 1 },
      { after: 3, add: "Back then, most people took regular trains or buses to travel far." },
      { at: 7, m: "The downside", x: 1 }, { at: 8, m: "Train, bus", x: 1 }, { at: 9, m: "Even though", x: 1 }],
    o15_me: [
      { at: 0, m: "Korean people", to: "When I travel abroad, I'm pretty much like most Koreans." },
      { at: 1, m: "From what", to: "I'm serious about food." },
      { at: 2, m: "I mean", to: "I tend to plan my whole trip around local food." },
      { at: 3, m: "For example", to: "For example, I scout out popular local spots on Google Maps in advance and make a list of must-visit restaurants." },
      { at: 4, m: "Then", to: "Then, during the trip, I make it a point to check out those places one by one." },
      { at: 5, m: "On top of that", to: "On top of that, I enjoy hitting up trendy cafés and taking photos for social media." },
      { at: 6, m: "All in all", to: "All in all, for me, traveling isn't just about sightseeing. It's much more about local food and culture." }],
    o15_interest: [{ before: 0, add: "When Korean travelers go abroad, what they care about the most is food." }],
    mv2_routine: [{ at: 4, m: "Speaking of", x: 1 }, { at: 5, m: "Following", x: 1 }, { at: 6, m: "But what", x: 1 }, { at: 7, m: "Afterwards", x: 1 }, { at: 8, m: "Looking back", x: 1 }],
    mv3_memo: [{ before: 0, add: "The most memorable movie for me is Spider-Man, because I watched it again after some big news about Tom Holland." }]
  };
  const P = {   // 🆕 준비 중 (v1에 카드가 생기면 id를 채우면 됨)
    foreign: "최근 외국 음식점 (이탈리안 · 가족)", bossam: "배달 경험 (보쌈)", kidappt: "어릴 때 예약 (치과)",
    youtube: "좋아하는 웹사이트 (유튜브)", video: "기억에 남는 동영상 (육아)", aiind: "매력 느끼는 업계 (AI)",
    japan: "한국인이 자주 가는 해외 여행지 (일본)", neighbor: "이웃 국가 국민 성향·전통"
  };
  const N = k => q(k[0], null, null, P[k[1]]);

  /* ===== 주제 (순서 = 화면 순서, star 5 / 3 / 0) ===== */
  const T = [
    { name: "음악", icon: "🎵", star: 5, basic: [
      S("Set 1", [q("Q1 [Int] 좋아하는 음악 장르와 가수", "d2-mu1"), q("Q2 [Int] 음악을 듣는 장소와 시간", "d2-mu2"), q("Q3 [Adv] 음악을 좋아하게 된 계기와 취향 변화", "d2-mu3")]),
      S("Set 2", [q("Q1 [Int] 좋아하는 음악 장르, 가수", "d2-mu1"), q("Q2 [Adv] 음악을 좋아하게 된 계기, 취향 변화", "d2-mu3"), q("Q3 [Adv] 라이브 음악을 들었던 경험", "d2-mu4")])],
      f1415: [S("Set 3", [q("Q14 [Adv] 다른 종류의 2가지 음악 비교", "d2-mu14"), q("Q15 [Adv] 요즘 관심을 끄는 새로운 음악 기기", "d2-mu15")])] },
    { name: "집", icon: "🏠", star: 5, basic: [
      S("Set 2", [q("Q1 [Int] 집에서 가장 좋아하는 방", "d1-c1"), q("Q2 [Int] 집에서 하는 집안일", "d1-c2"), q("Q3 [Adv] 어렸을 때 살던 집과 지금 집 비교", "d1-c3")]),
      S("Set 3", [q("Q1 [Int] 집에서 가장 좋아하는 방", "d1-c1"), q("Q2 [Adv] 어렸을 때 살던 집과 지금 집 비교", "d1-c3"), q("Q3 [Adv] 집에 준 변화 중 하나 자세히 (가전제품 비교)", "d1-q14c")]),
      S("Set 4", [q("Q1 [Int] 집에서 가장 좋아하는 방", "d1-c1"), q("Q2 [Adv] 어렸을 때 살던 집과 동네", "d1-c3"), q("Q3 [Adv] 집에서 가족들과 있었던 추억 (집에서 휴가에서)", "d4-s3")]),
      S("Set 5", [q("Q1 [Int] 현재 살고 있는 집", "d1-c1"), q("Q2 [Int] 집에서 주중/주말 일과", "d1-c2"), q("Q3 [Adv] 집에 생겼던 여러 문제점", "d1-c4b")]),
      S("Set 6 ★", [q("Q1 [Int] 현재 살고 있는 집", "d1-c1"), q("Q2 [Adv] 집에 생겼던 여러 문제점", "d1-c4b"), q("Q3 [Adv] 문제 하나 자세히 · 대처 방법", "d1-c6")])],
      f1415: [
      S("Set 7", [q("Q14 [Adv] 집 문제를 부모님과 내가 해결하는 방법 차이", "d1-q14b"), q("Q15 [Adv] 집을 구할 때 사람들이 겪는 문제", "d1-q15")]),
      S("Set 8", [q("Q14 [Adv] 지난 5~10년간 우리나라 주택 변화", "d1-c3"), q("Q15 [Adv] 주택 시장 문제 관련 뉴스", "d1-q15")]),
      S("Set 9", [q("Q14 [Adv] 새 가전제품이 가사노동에 가져온 변화", "d1-q14c"), q("Q15 [Adv] 생활에 유용한 가전제품 세부 묘사", "d1-q15b")])] },
    { name: "집에서 휴가", icon: "🛋", star: 5, basic: [
      S("Set 1", [q("Q1 [Int] 집에서 보내는 휴가 중 만나고 싶은 사람 (→ 나만의 시간)", "d4-s1"), q("Q2 [Int] 휴가 때 만나는 사람들과 하고 싶은 일 (→ 친구 만나기)", "d4-s2"), q("Q3 [Adv] 지난번 휴가 때 했던 일", "d4-s3")]),
      S("Set 2", [q("Q1 [Int] 집에서 보내는 휴가 중 만나고 싶은 사람", "d4-s2"), q("Q2 [Adv] 지난번 휴가 때 했던 일", "d4-s3"), q("Q3 [Adv] 집에서 보낸 휴가 중 기억에 남는 경험", "d4-s4")])],
      f1415: [S("Set 3", [q("Q14 [Adv] 사람들이 휴가를 보내는 방법 과거·현재", "d4-s5"), q("Q15 [Adv] 휴가가 중요하다고 생각하는 이유", "d4-s6")])] },

    { name: "음식", icon: "🥗", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 건강 식품 종류와 건강에 좋은 이유", "d6-f1"), q("Q2 [Int] 건강 식품 구매 및 조리 방법 (→ 대표 음식 김치)", "d6-f2"), q("Q3 [Adv] 건강 식품을 먹게 된 계기 (건강검진)", "d6-f3")]),
      S("Set 2", [q("Q1 [Int] 건강 식품 종류와 건강에 좋은 이유", "d6-f1"), q("Q2 [Adv] 건강 식품을 먹게 된 계기", "d6-f3"), q("Q3 [Adv] 건강 식품을 최근에 먹어 본 경험 (사찰음식)", "d6-r3")]),
      S("Set 3", [q("Q1 [Int] 우리나라 대표 음식", "d6-f2"), q("Q2 [Int] 본인이 먹는 일상 음식", "d6-f1"), q("Q3 [Adv] 음식 관련 기억에 남는 경험 (파라다이스 호텔)", "d3-b3")])],
      f1415: [S("Set 4", [q("Q14 [Adv] 20년간 사람들의 식품 구매 방식 변화", "d6-f5"), q("Q15 [Adv] 식품 오염 사건 관련 뉴스", "d6-f6")])] },
    { name: "날씨", icon: "☀️", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라 날씨와 계절", "d7-se1"), q("Q2 [Int] 오늘의 날씨", "d7-se2"), q("Q3 [Adv] 극단적 날씨 경험 (제주 결항)", "d8-ht3")]),
      S("Set 2", [q("Q1 [Int] 우리나라 날씨와 계절", "d7-se1"), q("Q2 [Int] 오늘의 날씨", "d7-se2"), q("Q3 [Adv] 어렸을 때 날씨와 최근 날씨 비교", "d7-se3")]),
      S("Set 3", [q("Q1 [Int] 우리나라 날씨와 계절", "d7-se1"), q("Q2 [Adv] 어렸을 때 날씨와 최근 날씨 비교", "d7-se3"), q("Q3 [Adv] 극단적 날씨 경험 (제주 결항)", "d8-ht3")])],
      f1415: [S("Set 4", [q("Q14 [Adv] 우리나라의 기후 변화", "d7-se3"), q("Q15 [Adv] 날씨 관련 최근 뉴스", "d7-se4")])] },
    { name: "명절", icon: "🧧", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라의 휴일들", "d11-h1"), q("Q2 [Int] 휴일 하나 골라 사람들이 하는 일", "d11-h2"), q("Q3 [Adv] 어렸을 때 특별했던 휴일 추억", "d11-h3")]),
      S("Set 2", [q("Q1 [Int] 우리나라의 휴일들", "d11-h1"), q("Q2 [Adv] 어렸을 때 특별했던 휴일 추억", "d11-h3"), q("Q3 [Adv] 가장 최근 휴일에 했던 일", "d11-h4")])],
      f1415: [S("Set 3", [q("Q14 [Adv] 휴일 종류와 휴일에 사람들이 하는 일 (Q1과 동일)", "d11-h1"), q("Q15 [Adv] 휴일 관련 사람들의 우려·걱정", "d11-g6")])] },
    { name: "지형", icon: "⛰", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라의 지형적 특징", "d8-g1"), q("Q2 [Int] 사람들의 보편적인 야외 활동 (날씨 응용)", "d8-g2"), q("Q3 [Adv] 어렸을 때 지형 관련 추억 (해변)", "d8-g3")]),
      S("Set 2", [q("Q1 [Int] 우리나라의 지형적 특징", "d8-g1"), q("Q2 [Adv] 어렸을 때 가장 좋아했던 장소 (해변 묘사)", "d8-g3"), q("Q3 [Adv] 가 본 국내 장소 추억 (해변 경험)", "d3-b2")]),
      S("Set 3", [N(["Q1 [Int] 이웃 국가의 국민 성향과 전통", "neighbor"]), q("Q2 [Int] 시간이 날 때 하는 활동 (날씨)", "d8-g2"), q("Q3 [Adv] 가 본 국내 장소 추억 (해변 경험)", "d3-b2")]),
      S("Set 4", [N(["Q1 [Int] 이웃 국가의 국민 성향과 전통", "neighbor"]), q("Q2 [Adv] 어렸을 때 가장 좋아했던 장소 (해변)", "d8-g3"), q("Q3 [Adv] 지난 10년간 겪은 변화 (교통)", "d8-g4")])],
      f1415: [S("Set 5", [q("Q14 [Adv] 다른 국가와의 관계 변화", "d8-g5"), q("Q15 [Adv] 이웃 국가와의 역사적 사건과 파장", "d8-g6")])] },
    { name: "가구", icon: "🪑", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 집에 있는 가구 · 좋아하는 가구", "d8-fu1"), q("Q2 [Int] 평소 가구 사용", "d8-fu2"), q("Q3 [Adv] 어렸을 때 가구와 지금 가구 비교", "d8-fu3")]),
      S("Set 2", [q("Q1 [Int] 집에 있는 가구 · 좋아하는 가구", "d8-fu1"), q("Q2 [Adv] 어렸을 때 가구와 지금 가구 비교", "d8-fu3"), q("Q3 [Adv] 특정 가구에 생긴 문제와 해결", "d8-fu4")])] },
    { name: "건강", icon: "💪", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 건강한 사람들이 먹는 음식", "d6-f1"), q("Q2 [Int] 건강을 위해 평상시 하는 일", "d5-h2"), q("Q3 [Adv] 건강 인식·운동법 과거·현재", "d5-h5")]),
      S("Set 2", [q("Q1 [Int] 동네 건강 식품 가게", "d5-h4"), q("Q2 [Int] 건강한 사람들의 식습관 (→ 남편)", "d5-h1"), q("Q3 [Adv] 건강을 개선하려고 시도한 것", "d5-h3")]),
      S("Set 3", [q("Q1 [Int] 내가 아는 건강한 사람", "d5-h1"), q("Q2 [Adv] 건강을 위해 새로 시도해 본 경험", "d5-h3"), q("Q3 [Adv] 건강 인식·운동법 과거·현재", "d5-h5")])],
      f1415: [
      S("Set 4", [q("Q14 [Adv] 세대 간 건강 인식 과거·현재", "d5-h5"), q("Q15 [Adv] 건강 관련 최근 뉴스", "d5-h6")]),
      S("Set 5", [q("Q14 [Adv] 건강 유지 방법 과거·현재", "d5-h5"), q("Q15 [Adv] 건강 관련 최근 발생한 사건", "d5-h3", OP.h3_event)])] },
    { name: "국내여행", icon: "🧳", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 좋아하는 국내여행 장소", "d3-c1"), q("Q2 [Int] 여행 가기 전 준비 과정", "d3-c2"), q("Q3 [Adv] 여행 중 잊을 수 없는 경험", "d3-c4")]),
      S("Set 2", [q("Q1 [Int] 좋아하는 국내여행 장소", "d3-c1"), q("Q2 [Int] 여행 가기 전 준비 과정", "d3-c2"), q("Q3 [Adv] 어렸을 때 갔던 여행", "d8-g3")]),
      S("Set 3", [q("Q1 [Int] 좋아하는 국내여행 장소", "d3-c1"), q("Q2 [Adv] 어렸을 때 갔던 여행", "d8-g3"), q("Q3 [Adv] 여행 중 잊을 수 없는 경험", "d3-c4")])],
      f1415: [S("Set 4", [q("Q14 [Adv] 지난 5년간 여행이 더 어려워진 이유", "d3-q14"), q("Q15 [Adv] 여행 관련 사람들의 걱정", "d3-q15m")])] },
    { name: "해외여행", icon: "✈️", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 가 본 해외 국가·도시, 현지인", "d3-o1"), q("Q2 [Int] 해외 여행지에서 주로 하는 일", "d3-o15", OP.o15_me), q("Q3 [Adv] 처음 가 본 해외 국가·도시", "d3-o2")]),
      S("Set 2", [q("Q1 [Int] 가 본 해외 국가·도시, 현지인", "d3-o1"), q("Q2 [Adv] 처음 가 본 해외 국가·도시", "d3-o2"), q("Q3 [Adv] 해외여행 중 잊을 수 없는 경험", "d3-o3")]),
      S("Set 3", [N(["Q1 [Int] 우리나라 관광객들이 주로 가는 해외 여행지", "japan"]), q("Q2 [Adv] 어렸을 때 가 본 해외 국가 (하와이)", "d3-o2"), q("Q3 [Adv] 해외여행 중 잊을 수 없는 경험", "d3-o3")]),
      S("Set 4", [N(["Q1 [Int] 우리나라 사람들이 주로 가는 해외 국가", "japan"]), q("Q2 [Adv] 어렸을 때 가 본 해외 국가 (하와이)", "d3-o2"), q("Q3 [Adv] 우리나라 관광객들이 해외에서 하는 일", "d3-o15")])],
      f1415: [S("Set 5", [q("Q14 [Adv] 해외여행 과거·현재", "d3-q14"), q("Q15 [Adv] 해외 여행객들이 관심 갖는 것", "d3-o15", OP.o15_interest)])] },
    { name: "미용실", icon: "💇", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 평소에 가는 미용실", "d7-hs1"), q("Q2 [Adv] 받는 서비스 루틴 · 미용실 찾은 방법", "d7-hs2"), q("Q3 [Adv] 미용실 관련 기억에 남는 경험", "d7-hs3")])] },
    { name: "기술", icon: "📱", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 사람들이 보편적으로 쓰는 기술 (스마트폰)", "d11-n2"), q("Q2 [Adv] 기억에 남는 기술", "d10-t3", OP.t3_memo), q("Q3 [Adv] 출시했는데 사람들을 실망시킨 기술", "d10-t2", OP.t2_disap)]),
      S("Set 2", [q("Q1 [Int] 사람들이 보편적으로 쓰는 기술 (스마트폰)", "d11-n2"), q("Q2 [Adv] 특정 기술의 과거·현재 비교", "d10-t3"), q("Q3 [Adv] 기술 문제·적응 못 해 겪은 불편", "d10-t2")])],
      f1415: [S("Set 3", [q("Q14 [Adv] 최근 기술 한 개 자세히 (AI)", "d10-t3", OP.t3_ai), q("Q15 [Adv] 그 기술 관련 최근 뉴스", "d10-t4")])] },
    { name: "인터넷", icon: "🌐", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 사람들이 주로 인터넷으로 하는 일", "d11-n1"), q("Q2 [Int] 내가 주로 인터넷으로 하는 일", "d11-n2"), q("Q3 [Adv] 초창기 인터넷 서핑 경험", "d11-n3")]),
      S("Set 2", [q("Q1 [Int] 내가 주로 인터넷으로 하는 일", "d11-n2"), N(["Q2 [Int] 가장 좋아하는 웹사이트와 이유", "youtube"]), q("Q3 [Adv] 인터넷 서핑 과거·현재 비교", "d10-w3", OP.w3_search)]),
      S("Set 3", [q("Q1 [Int] 인터넷 할 때 쓰는 디바이스 (스마트폰)", "d11-n2"), q("Q2 [Adv] 어렸을 때 인터넷 서핑 경험", "d11-n3"), q("Q3 [Adv] 리서치 프로젝트에서 인터넷 활용", "d10-w3")]),
      S("Set 4", [N(["Q1 [Int] 인터넷에서 주로 보는 동영상 (유튜브)", "youtube"]), q("Q2 [Int] 일상적으로 인터넷에서 하는 일", "d11-n2"), N(["Q3 [Adv] 인터넷에서 기억에 남는 동영상", "video"])])],
      f1415: [
      S("Set 5", [q("Q14 [Adv] 인터넷 과거·현재 비교", "d10-w3", OP.w3_search), q("Q15 [Adv] 인터넷 관련 사람들의 우려·이슈", "d10-t4", OP.t4_inet)]),
      S("Set 6", [q("Q14 [Adv] 인터넷 관련 사람들의 우려·이슈", "d10-t4", OP.t4_inet), q("Q15 [Adv] 연령별 인터넷 이용 차이", "d11-n6")])] },
    { name: "은행", icon: "🏦", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라 보편적인 은행", "d8-b1"), q("Q2 [Int] 은행 업무와 새 계좌 개설 방법", "d8-b2"), q("Q3 [Adv] 어렸을 때 은행과 지금 은행 비교", "d8-b3")]),
      S("Set 2", [q("Q1 [Int] 우리나라 보편적인 은행", "d8-b1"), q("Q2 [Adv] 어렸을 때 은행과 지금 은행 비교", "d8-b3"), q("Q3 [Adv] 은행 업무 관련 문제와 해결", "d8-b4")])] },
    { name: "치과", icon: "🦷", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 평소에 가는 치과", "d7-dc1"), q("Q2 [Adv] 어렸을 때 · 첫 치과 방문 경험", "d7-dc2"), q("Q3 [Adv] 치과·병원 관련 기억에 남는 경험", "d7-dc3")])] },
    { name: "업무환경", icon: "💼", star: 3, basic: [
      S("Set 1", [q("Q1 [Int] 보편적인 업무환경·일하는 장소", "d10-w1"), q("Q2 [Adv] 예전·첫 업무 경험", "d10-w3"), q("Q3 [Adv] 근무환경 변화 (트렌드)", "d10-w2", OP.w2_env)])] },

    { name: "음식점", icon: "🍝", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 집 근처 가장 좋아하는 음식점", "d6-r1"), q("Q2 [Int] 가장 좋아하는 외국 음식점", "d6-r2"), N(["Q3 [Adv] 최근에 외국 음식점에 간 경험", "foreign"])]),
      S("Set 2", [q("Q1 [Int] 우리나라 보편적인 음식점", "d6-r1"), q("Q2 [Int] 음식점에 가면 하는 일 순서대로", "d6-r3"), q("Q3 [Adv] 어렸을 때 갔던 음식점", "d6-r4")]),
      S("Set 3", [q("Q1 [Int] 좋아하는 테이크아웃·배달 음식점", "d6-r2"), N(["Q2 [Adv] 배달 음식점에서 최근에 사 본 경험", "bossam"]), q("Q3 [Adv] 배달 음식으로 특별한 행사 준비", "d6-r4")])],
      f1415: [
      S("Set 4", [q("Q14 [Adv] 음식점의 건강식 메뉴 변화", "d6-r5"), q("Q15 [Adv] 체인 음식점과 지역 음식점 차이", "d6-r6")]),
      S("Set 5", [q("Q14 [Adv] 음식점과 외식 문화의 변화", "d6-r5"), q("Q15 [Adv] 사람들이 음식점에 대해 언급하는 요소", "d6-r7")]),
      S("Set 6", [q("Q14 [Adv] 배달 음식점들의 건강식 추세", "d6-r5", OP.r5_delivery), q("Q15 [Adv] 배달 음식 트렌드 변화", "d6-r8")])] },
    { name: "예약", icon: "📅", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 평소에 하는 예약 종류", "d7-ap1"), q("Q2 [Int] 예약하는 방법 구체적으로", "d7-ap2"), N(["Q3 [Adv] 어렸을 때 했던 예약 경험", "kidappt"])]),
      S("Set 2", [q("Q1 [Int] 평소에 하는 예약 종류", "d7-ap1"), q("Q2 [Adv] 어렸을 때 예약 경험 (치과)", "d7-dc2"), q("Q3 [Adv] 예약 관련 기억에 남는 경험 (미용실)", "d7-hs3")])] },
    { name: "호텔", icon: "🏨", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라 보편적인 호텔", "d8-ht1"), q("Q2 [Int] 가 본 호텔 · 도착해서 하는 일", "d8-ht2"), q("Q3 [Adv] 기억에 남는 호텔과 이유 (신라)", "d8-ht3")]),
      S("Set 2", [q("Q1 [Int] 우리나라 보편적인 호텔", "d8-ht1"), q("Q2 [Adv] 기억에 남는 호텔과 이유 (신라)", "d8-ht3"), q("Q3 [Adv] 최근 호텔에 묵었던 경험", "d8-ht2")])] },
    { name: "패션", icon: "👕", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라 사람들의 패션", "d9-fa1"), q("Q2 [Int] 좋아하는 옷과 패션 스타일", "d9-fa2", OP.fa2_style), q("Q3 [Adv] 어렸을 때 패션과 지금 패션 비교", "d9-fa3")]),
      S("Set 2", [q("Q1 [Int] 우리나라 사람들의 패션", "d9-fa1"), q("Q2 [Adv] 어렸을 때 패션과 지금 패션 비교", "d9-fa3"), q("Q3 [Adv] 옷 사러 갔던 경험 · 겪은 문제", "d9-fa4")]),
      S("Set 3", [q("Q1 [Int] 우리나라 사람들의 패션", "d9-fa1"), q("Q2 [Int] 쇼핑 습관·장소", "d9-fa2"), q("Q3 [Adv] 옷 사러 갔던 경험 · 겪은 문제", "d9-fa4")]),
      S("Set 4", [q("Q1 [Int] 우리나라 사람들의 패션", "d9-fa1"), q("Q2 [Int] 옷 사러 갈 때 하는 일", "d9-fa2"), q("Q3 [Adv] 어렸을 때 패션과 지금 패션 비교", "d9-fa3")])] },
    { name: "재활용", icon: "♻️", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라의 재활용 현황", "d9-re1"), q("Q2 [Adv] 내가 재활용하는 물건들", "d9-re2"), q("Q3 [Adv] 재활용 관련 기억에 남는 에피소드", "d9-re3")]),
      S("Set 2", [q("Q1 [Int] 우리나라의 재활용 현황", "d9-re1"), q("Q2 [Int] 환경을 위해 하는 일", "d9-re2"), q("Q3 [Adv] 어렸을 때 했던 재활용 방법", "d9-re4", OP.re4_kid)]),
      S("Set 3", [q("Q1 [Int] 내가 재활용하는 물건들", "d9-re2"), q("Q2 [Int] 어렸을 때 했던 재활용 방법", "d9-re4", OP.re4_kid), q("Q3 [Adv] 재활용 관련 문제가 발생했던 경험", "d9-re3")])],
      f1415: [
      S("Set 4", [q("Q14 [Adv] 재활용 수거·처리 방법 과거·현재", "d9-re4"), q("Q15 [Adv] 재활용·환경 뉴스", "d9-re5")]),
      S("Set 5", [q("Q14 [Adv] 재활용 인식 과거·현재", "d9-re4"), q("Q15 [Adv] 재활용·환경 최근 뉴스", "d9-re5")])] },
    { name: "산업", icon: "🏭", star: 0, basic: [
      S("Set 1 ★", [q("Q1 [Int] 우리나라에 잘 알려진 산업 분야", "d10-i1"), q("Q2 [Int] 그 산업에서 잘 알려진 기업", "d10-i2"), q("Q3 [Adv] 기업 과거·현재 · 기대에 못 미친 제품", "d10-i3")]),
      S("Set 2", [q("Q1 [Int] 우리나라에 잘 알려진 산업", "d10-i1"), q("Q2 [Int] 그 산업에서 생활에 자주 쓰는 제품 (기술)", "d10-t1"), q("Q3 [Adv] 그 산업의 저명한 기업", "d10-i2")]),
      S("Set 3", [q("Q1 [Int] 젊은이들이 들어가고 싶어 하는 기업", "d10-i2", OP.i2_young), q("Q2 [Int] 진로를 위해 하는 노력", "d10-i4"), N(["Q3 [Adv] 사람들이 매력을 느끼는 기업·업계", "aiind"])])],
      f1415: [
      S("Set 4 ★", [q("Q14 [Adv] 관심 있는 업계 3년 전과 비교", "d10-i2", OP.i2_3y), q("Q15 [Adv] 그 업종에서 기대에 못 미친 상품·서비스", "d10-i3")]),
      S("Set 5", [q("Q14 [Adv] 진로를 위한 노력 5년 전과 비교", "d10-i4"), N(["Q15 [Adv] 사람들이 관심을 갖는 업계", "aiind"])])] },
    { name: "모임", icon: "🎪", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 사는 지역에서 진행되는 모임", "d11-g1"), q("Q2 [Adv] 참석했던 모임에서 있었던 일", "d11-g2"), q("Q3 [Adv] 참석했던 모임에서 기억나는 경험", "d11-g3")]),
      S("Set 2", [q("Q1 [Int] 동네 커뮤니티 이벤트·페스티벌", "d11-g1"), q("Q2 [Adv] 최근 휴일 파티에서 했던 일", "d11-g2", OP.g2_buddha), q("Q3 [Adv] 특별한 기억에 남는 경험", "d11-g3")])],
      f1415: [
      S("Set 3", [q("Q14 [Adv] 과거와 현재 커뮤니티 이벤트 비교", "d11-g4"), q("Q15 [Adv] SNS로 이벤트 찾기와 SNS의 영향", "d11-g5")]),
      S("Set 4", [q("Q14 [Adv] 작은 마을과 대도시 모임 비교", "d11-g4", OP.g4_city), q("Q15 [Adv] 모임 관련 사람들의 우려", "d11-g6")])] },
    { name: "교통", icon: "🚌", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라 사람들 교통수단", "d12-t1"), q("Q2 [Int] 내가 자주 이용하는 교통수단", "d12-t2"), q("Q3 [Adv] 어렸을 때의 교통수단 (짧게)", "d12-t3", OP.t3_short)]),
      S("Set 2", [q("Q1 [Int] 우리나라 사람들 교통수단", "d12-t1"), q("Q2 [Adv] 어렸을 때 사람들의 교통수단 (과거 강조)", "d12-t3", OP.t3_past), q("Q3 [Adv] 교통편 사용 중 겪은 문제", "d12-t4")])] },
    { name: "여가시간", icon: "🌳", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 사람들이 자유시간에 가는 장소", "d12-fq1"), q("Q2 [Adv] 내 자유시간 과거·현재 비교", "d12-f1"), q("Q3 [Adv] 최근 자유시간에 한 일", "d12-fq3")]),
      S("Set 2", [q("Q1 [Int] 사람들이 자유시간에 가는 장소", "d12-fq1"), q("Q2 [Int] 사람들이 자유시간에 하는 일", "d12-fq2"), q("Q3 [Adv] 내 자유시간 과거·현재 비교", "d12-f1")]),
      S("Set 3", [q("Q1 [Int] 사람들이 자유시간에 하는 일", "d12-fq2"), q("Q2 [Adv] 내 자유시간 과거·현재 비교", "d12-f1"), q("Q3 [Adv] 최근 자유시간에 한 일", "d12-fq3")])] },
    { name: "가족·친구", icon: "👨‍👩‍👦", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 자주 보는 가족·친구 (→ 건강한 사람)", "d5-h1"), q("Q2 [Int] 만나면 주로 하는 일", "d12-fv1"), q("Q3 [Int] 최근에 같이 한 일", "d12-fv3")]),
      S("Set 2", [q("Q1 [Int] 자주 보는 가족·친구", "d5-h1"), q("Q2 [Int] 최근에 같이 한 일", "d12-fv3"), q("Q3 [Int] 함께 보낸 특별한 이벤트·휴일 (설날 피자)", "d6-r4")]),
      S("Set 3", [q("Q1 [Int] 자주 보는 가족·친구", "d5-h1"), q("Q2 [Int] 최근에 같이 한 일", "d12-fv3"), q("Q3 [Int] 집에 최근 방문했던 경험 (→ 만나면 하는 일)", "d12-fv1")]),
      S("Set 4", [q("Q1 [Int] 가족·친구 집에 방문해서 하는 일 (카페)", "d12-fv3"), q("Q2 [Int] 어렸을 때 방문했던 경험 (설날)", "d12-fv2"), q("Q3 [Int] 최근에 방문했던 경험 (학교 친구)", "d12-fv1")])],
      f1415: [S("Set 5", [q("Q14 [Int] 가족·친구 2명 비교", "d12-ff1"), q("Q15 [Int] 가족·친구와의 대화 주제 (영화 15번 그대로)", "d12-fm15")])] },
    { name: "카페", icon: "☕", star: 0, basic: [
      S("Set 1", [q("Q1 자주 가는 커피숍", "d4-k1"), q("Q2 카페에 가서 하는 일 · 자주 가는 이유", "d4-k2"), q("Q3 가장 기억에 남는 카페 에피소드", "d4-k4")])],
      f1415: [S("Set 2", [q("Q14 카페 현재와 과거 차이", "d4-k3"), q("Q15 카페가 사회에 미치는 영향 · 평가할 때 언급하는 이슈", "d4-k5")])] },
    { name: "영화", icon: "🎬", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 가장 좋아하는 영화 장르", "d2-mv1"), q("Q2 [Int] 누구와 보러 가고 전후로 하는 일", "d2-mv2", OP.mv2_routine), q("Q3 [Adv] 최근 영화관에 가서 전후로 했던 일", "d2-mv2")]),
      S("Set 2", [q("Q1 [Int] 가장 좋아하는 영화 장르", "d2-mv1"), q("Q2 [Adv] 최근 영화관에 가서 전후로 했던 일", "d2-mv2"), q("Q3 [Adv] 기억에 남는 영화와 재미있었던 이유", "d2-mv3", OP.mv3_memo)]),
      S("Set 3", [q("Q1 [Int] 가장 좋아하는 영화 장르", "d2-mv1"), q("Q2 [Adv] 최근 영화관에 가서 전후로 했던 일", "d2-mv2"), q("Q3 [Adv] 좋아하는 배우에 관한 최근 뉴스", "d2-mv3")])],
      f1415: [S("Set 4", [q("Q14 [Adv] 영화 작품들의 과거·현재 변화", "d2-mv14"), q("Q15 [Adv] 친구들과 이야기하는 영화 토픽", "d2-mv15")])] },
    { name: "해변", icon: "🏖", star: 0, basic: [
      S("Set 1", [q("Q1 해변 묘사", "d3-b1"), q("Q2 최근 경험", "d3-b2"), q("Q3 기억에 남는 에피소드", "d3-b3")])] }
  ];

  /* 롤플레이: v1 Day14 세트를 그대로 (★5 = 세트 번호) */
  const RP_STAR5 = [1, 2, 3, 8, 9, 10, 13, 20];

  window.V2SETS = { T, RP_STAR5, PEND: P };
})();
