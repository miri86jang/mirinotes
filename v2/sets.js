/* 미리노트 v2 — 세트 구성 (강사 강의안 'Set별 출제 질문' 사진 기준, 2026-12-10)
   카드 내용·음성은 v1(../index.html) 원본 카드를 그대로 씀. 여기엔 '어느 카드를 어느 세트 몇 번에' + 세트용 메모만.
   q(질문, 카드id, 메모) · 카드id가 null이면 🆕 준비 중 자리
   메모 ops: {at:i, m:'문장 앞부분', x:1} 취소선 / {at:i, m, to:'새 문장'} 취소선 + 아래 파란 글씨 / {before:i 또는 after:i, add:'새 문장'} 파란 글씨 끼워 넣기
   (i = 카드 스크립트의 문장 번호, 0부터. m은 v1 문장이 바뀌었는지 확인용) */
(function () {
  const q = (k, id, ops, pend) => ({ k, id, ops, pend });
  const S = (label, qs) => ({ label, qs });
  const FAVROOM = [{ at: 0, m: "Well, when I think about my home", to: "My favorite room is definitely the kitchen." }];   // 2026-12-25 '가장 좋아하는 방' 질문일 때만 첫 문장 = 부엌

  /* ===== 세트용 메모 ===== */
  const OP = {
    g6_holiday: [   // (2026-12-12) 명절 Set3 Q15: 동네 행사 → 명절 버전
      { at: 0, m: "When people organize", to: "During major holidays in Korea, one big concern is parking." },
      { at: 2, m: "So when a local festival", to: "So when a big holiday like Lunar New Year or Chuseok comes around, a lot of people drive to visit their families or go to popular spots." },
      { at: 9, m: "I think local governments", to: "I think local governments should provide temporary parking spaces during the holidays." },
      { at: 10, m: "They should also", to: "They should also encourage people to use public transportation to prevent these problems." },
      { upOnly: ["one big concern", "comes around", "might have trouble getting through", "not to mention", "to prevent these problems"] }],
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
    t3_ai: [
      { at: 0, m: "Technology has changed", to: "One recent technology I find amazing is AI, especially ChatGPT." },
      { at: 3, m: "In the past", x: 1 }],
    w3_search: [{ before: 0, add: "I think the way people search for information online has changed a lot over the years." }],
    t4_inet: [{ before: 0, add: "One big concern people have about the internet is addiction, especially among young people." }],
    g2_buddha: [{ at: 2, m: "Last month", to: "On Buddha's Birthday, which is a public holiday in Korea, we decided to check out a well-known temple food restaurant." }],
    g4_city: [
      { at: 0, m: "I think community", to: "I think community events in small towns and big cities are quite different." },
      { at: 1, m: "Back in the day", to: "In small towns, community gatherings are mostly for people in the same neighborhood." },
      { at: 2, m: "Simply because", to: "Simply because everyone knows their neighbors well." },
      { at: 3, m: "People met", to: "People meet up on holidays, share meals, and catch up on each other's lives." },
      { at: 4, m: "But these days", to: "But in big cities, people don't really know their neighbors, so online communities are really popular." },
      { at: 9, m: "Overall", to: "Overall, small towns feel closer, but big cities give people more ways to make friends." }],
    t3_short: [
      { at: 1, m: "Now, it's", to: "Now, it's much faster and more convenient." },
      { at: 7, m: "The downside", x: 1 }, { at: 8, m: "Train, bus", x: 1 }, { at: 9, m: "Even though", x: 1 }],
    t3_past: [
      { at: 1, m: "Now, it's", x: 1 },
      { after: 3, add: "Back then, most people took regular trains or buses to travel far." },
      { at: 7, m: "The downside", x: 1 }, { at: 8, m: "Train, bus", x: 1 }, { at: 9, m: "Even though", x: 1 }],
    o15_me: [{ after: 1, add: "Actually, I'm in the same boat." }],   // 2026-12-17 미리버전 전체 다시 쓰기 → 원래 카드 + 한 줄로 단순하게 (Set 1·6)
    b3_danang: [{ at: 0, m: "I still remember", to: "I still remember my last trip to Da Nang, Vietnam." }],   // 2026-12-15 해외여행 잊을 수 없는 경험 = 파라다이스 식중독(해운대 → 다낭)
    q14_harder: [{ after: 0, add: "Most people say traveling has become more difficult, but honestly, I don't really agree." }],   // 2026-12-17 어려워졌다 질문용 반대 의견 한 줄
    c5_danang: [   // 2026-12-14 최근 여행 공용 카드(고성) → 해외 버전: 4군데만 바꿈
      { at: 0, m: "The last real trip", to: "The last real trip I took was to Da Nang with my husband." },
      { at: 2, m: "We drove", to: "We flew there, and it took about five hours." },
      { at: 5, m: "We were so tired", to: "We were so tired from the long flight that we crashed right away." }],
    o15_interest: [{ before: 0, add: "When Korean travelers go abroad, what they care about the most is food." }],
    mv2_routine: [{ at: 4, m: "Speaking of", x: 1 }, { at: 5, m: "Following", x: 1 }, { at: 6, m: "But what", x: 1 }, { at: 7, m: "Afterwards", x: 1 }, { at: 8, m: "Looking back", x: 1 }],
    g3_geo: [   // 지형 세트용: 분위기·호텔·카페 빼고 지형 특징 넣기 (2026-12-11)
      { at: 0, m: "When I was a kid", to: "When I was a kid, I often visited Haeundae Beach in Busan with my family in the summer." },
      { at: 2, m: "What I loved most", to: "What I loved most about Haeundae was its breathtaking coastal scenery." },
      { at: 3, m: "The area was", to: "The beach was huge, with soft white sand." },
      { at: 4, m: "On top of that", to: "In front of it, there was the deep blue ocean with clear water and calm waves." },
      { after: 4, add: "Off to the side, you could see a small green island covered in pine trees." },
      { up: ["breathtaking coastal scenery", "a small green island covered in pine trees"] }],
    g1_korea: [{ before: 0, add: "In Korea, people have all kinds of gatherings. For example, we get together with family on holidays like Chuseok. On weekends, a lot of people hang out with friends or family. These days, one of the most popular things to do is going to a night market." }],   // 모임 S1 Q1 '우리나라 모임' 버전 (2026-12-11, v2.1.5에서 빠졌던 것 복구)
    mv3_memo: [{ before: 0, add: "The most memorable movie for me is Spider-Man, because I watched it again after some big news about Tom Holland." }]
  };
  const P = {   // 🆕 준비 중 (v1에 카드가 생기면 id를 채우면 됨)
    foreign: "최근 외국 음식점 (이탈리안 · 가족)", bossam: "배달 경험 (보쌈)", kidappt: "어릴 때 예약 (치과)",
    youtube: "좋아하는 웹사이트 (유튜브)", video: "기억에 남는 동영상 (육아)", aiind: "매력 느끼는 업계 (AI)",
    japan: "한국인이 자주 가는 해외 여행지 (일본)", neighbor: "이웃 국가 국민 성향·전통"
  };
  const N = k => q(k[0], null, null, P[k[1]]);

  /* ===== 주제 (순서 = 화면 순서 = 출제빈도순, star 1 = 선택주제(서베이) ★ / 0.5 = 자주 나오는 돌발 ☆ / 0 = 돌발) ===== */
  const T = [
    { name: "음악", icon: "🎵", star: 1, basic: [
      S("Set 1", [q("Q1 [Int] 좋아하는 음악 장르와 가수", "d2-mu1"), q("Q2 [Int] 음악을 듣는 장소와 시간", "d2-mu2"), q("Q3 [Adv] 음악을 좋아하게 된 계기와 취향 변화", "d2-mu3")]),
      S("Set 2", [q("Q1 [Int] 좋아하는 음악 장르, 가수", "d2-mu1"), q("Q2 [Adv] 음악을 좋아하게 된 계기, 취향 변화", "d2-mu3"), q("Q3 [Adv] 라이브 음악을 들었던 경험", "d2-mu4")])],
      f1415: [S("Set 3", [q("Q14 [Adv] 다른 종류의 2가지 음악 비교", "d2-mu14"), q("Q15 [Adv] 요즘 관심을 끄는 새로운 음악 기기", "d2-mu15")])] },
    { name: "집", icon: "🏠", star: 1, basic: [
      S("Set 2", [q("Q1 [Int] 집에서 가장 좋아하는 방", "d1-c1", FAVROOM), q("Q2 [Int] 집에서 하는 집안일", "d1-c2"), q("Q3 [Adv] 어렸을 때 살던 집과 지금 집 비교", "d1-c3")]),
      S("Set 3", [q("Q1 [Int] 집에서 가장 좋아하는 방", "d1-c1", FAVROOM), q("Q2 [Adv] 어렸을 때 살던 집과 지금 집 비교", "d1-c3"), q("Q3 [Adv] 집에 준 변화 중 하나 자세히 (가전제품 비교)", "d1-q14c")]),
      S("Set 4", [q("Q1 [Int] 집에서 가장 좋아하는 방", "d1-c1", FAVROOM), q("Q2 [Adv] 어렸을 때 살던 집과 동네", "d1-c3"), q("Q3 [Adv] 집에서 가족들과 있었던 추억 (집에서 휴가에서)", "d4-s3")]),
      S("Set 5", [q("Q1 [Int] 현재 살고 있는 집", "d1-c1"), q("Q2 [Int] 집에서 주중/주말 일과", "d1-c2"), q("Q3 [Adv] 집에 생겼던 여러 문제점", "d1-c4b")]),
      S("Set 6 ★", [q("Q1 [Int] 현재 살고 있는 집", "d1-c1"), q("Q2 [Adv] 집에 생겼던 여러 문제점", "d1-c4b"), q("Q3 [Adv] 문제 하나 자세히 · 대처 방법", "d1-c6")])],
      f1415: [
      S("Set 7", [q("Q14 [Adv] 집 문제를 부모님과 내가 해결하는 방법 차이", "d1-q14b"), q("Q15 [Adv] 집을 구할 때 사람들이 겪는 문제", "d1-q15")]),
      S("Set 8", [q("Q14 [Adv] 지난 5~10년간 우리나라 주택 변화", "d1-c3"), q("Q15 [Adv] 주택 시장 문제 관련 뉴스", "d1-q15")]),
      S("Set 9", [q("Q14 [Adv] 새 가전제품이 가사노동에 가져온 변화", "d1-q14c"), q("Q15 [Adv] 생활에 유용한 가전제품 세부 묘사", "d1-q15b")])] },
    { name: "집에서 휴가", icon: "🛋", star: 1, basic: [
      S("Set 1", [q("Q1 [Int] 집에서 보내는 휴가 중 만나고 싶은 사람 (→ 나만의 시간)", "d4-s1"), q("Q2 [Int] 휴가 때 만나는 사람들과 하고 싶은 일 (→ 친구 만나기)", "d4-s2"), q("Q3 [Adv] 지난번 휴가 때 했던 일", "d4-s3")]),
      S("Set 2", [q("Q1 [Int] 집에서 보내는 휴가 중 만나고 싶은 사람", "d4-s2"), q("Q2 [Adv] 지난번 휴가 때 했던 일", "d4-s3"), q("Q3 [Adv] 집에서 보낸 휴가 중 기억에 남는 경험", "d4-s4")])],
      f1415: [S("Set 3", [q("Q14 [Adv] 사람들이 휴가를 보내는 방법 과거·현재", "d4-s5"), q("Q15 [Adv] 휴가가 중요하다고 생각하는 이유", "d4-s6")])] },

    { name: "음식", icon: "🥗", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 건강 식품 종류와 건강에 좋은 이유", "d6-f1"), q("Q2 [Int] 건강 식품 구매 및 조리 방법 (→ 대표 음식 김치)", "d6-f2"), q("Q3 [Adv] 건강 식품을 먹게 된 계기 (건강검진)", "d6-f3")]),
      S("Set 2", [q("Q1 [Int] 건강 식품 종류와 건강에 좋은 이유", "d6-f1"), q("Q2 [Adv] 건강 식품을 먹게 된 계기", "d6-f3"), q("Q3 [Adv] 건강 식품을 최근에 먹어 본 경험 (사찰음식)", "d6-r3")]),
      S("Set 3", [q("Q1 [Int] 우리나라 대표 음식", "d6-f2"), q("Q2 [Int] 본인이 먹는 일상 음식", "d6-f1"), q("Q3 [Adv] 음식 관련 기억에 남는 경험 (파라다이스 호텔)", "d3-b3")])],
      f1415: [S("Set 4", [q("Q14 [Adv] 20년간 사람들의 식품 구매 방식 변화", "d6-f5"), q("Q15 [Adv] 식품 오염 사건 관련 뉴스", "d6-f6")])] },
    { name: "날씨", icon: "☀️", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라 날씨와 계절", "d7-se1"), q("Q2 [Int] 오늘의 날씨", "d7-se2"), q("Q3 [Adv] 극단적 날씨 경험 (제주 결항)", "d8-ht3")]),
      S("Set 2", [q("Q1 [Int] 우리나라 날씨와 계절", "d7-se1"), q("Q2 [Int] 오늘의 날씨", "d7-se2"), q("Q3 [Adv] 어렸을 때 날씨와 최근 날씨 비교", "d7-se3")]),
      S("Set 3", [q("Q1 [Int] 우리나라 날씨와 계절", "d7-se1"), q("Q2 [Adv] 어렸을 때 날씨와 최근 날씨 비교", "d7-se3"), q("Q3 [Adv] 극단적 날씨 경험 (제주 결항)", "d8-ht3")])],
      f1415: [S("Set 4", [q("Q14 [Adv] 우리나라의 기후 변화", "d7-se3"), q("Q15 [Adv] 날씨 관련 최근 뉴스", "d7-se4")])] },
    { name: "명절", icon: "🧧", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라의 휴일들", "d11-h1"), q("Q2 [Int] 휴일 하나 골라 사람들이 하는 일", "d11-h2"), q("Q3 [Adv] 어렸을 때 특별했던 휴일 추억", "d11-h3")]),
      S("Set 2", [q("Q1 [Int] 우리나라의 휴일들", "d11-h1"), q("Q2 [Adv] 어렸을 때 특별했던 휴일 추억", "d11-h3"), q("Q3 [Adv] 가장 최근 휴일에 했던 일", "d11-h4")])],
      f1415: [S("Set 3", [q("Q14 [Adv] 휴일 종류와 휴일에 사람들이 하는 일 (Q1과 동일)", "d11-h1"), q("Q15 [Adv] 휴일 관련 사람들의 우려·걱정", "d11-g6", OP.g6_holiday)])] },
    { name: "지형", icon: "⛰", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라의 지형적 특징", "d8-g1"), q("Q2 [Int] 사람들의 보편적인 야외 활동 (날씨 응용)", "d8-g2"), q("Q3 [Adv] 어렸을 때 지형 관련 추억 (해변)", "d8-g3", OP.g3_geo)]),
      S("Set 2", [q("Q1 [Int] 우리나라의 지형적 특징", "d8-g1"), q("Q2 [Adv] 어렸을 때 가장 좋아했던 장소 (해변 묘사)", "d8-g3", OP.g3_geo), q("Q3 [Adv] 가 본 국내 장소 추억 (제부도)", "d3-b2")]),
      S("Set 3", [q("Q1 [Int] 이웃 국가의 국민 성향과 전통", "d8-g7"), q("Q2 [Int] 시간이 날 때 하는 활동 (날씨)", "d8-g2"), q("Q3 [Adv] 가 본 국내 장소 추억 (제부도)", "d3-b2")]),
      S("Set 4", [q("Q1 [Int] 이웃 국가의 국민 성향과 전통", "d8-g7"), q("Q2 [Adv] 어렸을 때 가장 좋아했던 장소 (해변)", "d8-g3", OP.g3_geo), q("Q3 [Adv] 지난 10년간 겪은 변화 (교통)", "d8-g4")])],
      f1415: [S("Set 5", [q("Q14 [Adv] 다른 국가와의 관계 변화", "d8-g5"), q("Q15 [Adv] 이웃 국가와의 역사적 사건과 파장", "d8-g6")])] },
    { name: "가구", icon: "🪑", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 집에 있는 가구 · 좋아하는 가구", "d8-fu1"), q("Q2 [Int] 평소 가구 사용", "d8-fu2"), q("Q3 [Adv] 어렸을 때 가구와 지금 가구 비교", "d8-fu3")]),
      S("Set 2", [q("Q1 [Int] 집에 있는 가구 · 좋아하는 가구", "d8-fu1"), q("Q2 [Adv] 어렸을 때 가구와 지금 가구 비교", "d8-fu3"), q("Q3 [Adv] 특정 가구에 생긴 문제와 해결", "d8-fu4")])] },
    { name: "건강", icon: "💪", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 건강한 사람들이 먹는 음식", "d6-f1"), q("Q2 [Int] 건강을 위해 평상시 하는 일", "d5-h2"), q("Q3 [Adv] 건강 인식·운동법 과거·현재", "d5-h5")]),
      S("Set 2", [q("Q1 [Int] 동네 건강 식품 가게", "d5-h4"), q("Q2 [Int] 건강한 사람들의 식습관 (→ 남편)", "d5-h1"), q("Q3 [Adv] 건강을 개선하려고 시도한 것", "d5-h3")]),
      S("Set 3", [q("Q1 [Int] 내가 아는 건강한 사람", "d5-h1"), q("Q2 [Adv] 건강을 위해 새로 시도해 본 경험", "d5-h3"), q("Q3 [Adv] 건강 인식·운동법 과거·현재", "d5-h5")])],
      f1415: [
      S("Set 4", [q("Q14 [Adv] 세대 간 건강 인식 과거·현재", "d5-h5"), q("Q15 [Adv] 건강 관련 최근 뉴스", "d5-h6")]),
      S("Set 5", [q("Q14 [Adv] 건강 유지 방법 과거·현재", "d5-h5"), q("Q15 [Adv] 건강 관련 최근 발생한 사건", "d5-h3", OP.h3_event)])] },
    { name: "국내여행", icon: "🧳", star: 1, basic: [
      S("Set 1", [q("Q1 [Int] 좋아하는 국내여행 장소 (해운대)", "d3-b1"), q("Q2 [Int] 여행 가기 전 준비 과정", "d3-c2"), q("Q3 [Adv] 여행 중 잊을 수 없는 경험", "d3-c4")]),
      S("Set 2", [q("Q1 [Int] 좋아하는 국내여행 장소 (해운대)", "d3-b1"), q("Q2 [Int] 여행 가기 전 준비 과정", "d3-c2"), q("Q3 [Adv] 어렸을 때 갔던 여행", "d8-g3")]),
      S("Set 3", [q("Q1 [Int] 좋아하는 국내여행 장소 (해운대)", "d3-b1"), q("Q2 [Adv] 어렸을 때 갔던 여행", "d8-g3"), q("Q3 [Adv] 여행 중 잊을 수 없는 경험", "d3-c4")]),
      S("Set 5 · 최근 여행", [q("Q1 [Int] 좋아하는 국내여행 장소 (해운대)", "d3-b1"), q("Q2 [Int] 여행 가기 전 준비 과정", "d3-c2"), q("Q3 [Adv] 최근 다녀온 여행 (고성 1·2·3일)", "d3-c5")])],
      f1415: [S("Set 4", [q("Q14 [Adv] 지난 5년간 여행이 더 어려워진 이유", "d3-q14", OP.q14_harder), q("Q15 [Adv] 여행 관련 사람들의 걱정", "d3-q15m")])] },
    { name: "해외여행", icon: "✈️", star: 1, basic: [
      S("Set 1", [q("Q1 [Int] 가 본 해외 국가·도시, 현지인", "d3-o1"), q("Q2 [Int] 해외 여행지에서 주로 하는 일", "d3-o15", OP.o15_me), q("Q3 [Adv] 처음 가 본 해외 국가·도시", "d3-o2")]),
      S("Set 2", [q("Q1 [Int] 가 본 해외 국가·도시, 현지인", "d3-o1"), q("Q2 [Adv] 처음 가 본 해외 국가·도시", "d3-o2"), q("Q3 [Adv] 해외여행 중 잊을 수 없는 경험 (다낭 파라다이스)", "d3-b3", OP.b3_danang)]),
      S("Set 3", [q("Q1 [Int] 우리나라 관광객들이 주로 가는 해외 여행지", "d3-o4"), q("Q2 [Adv] 어렸을 때 가 본 해외 국가 (중국)", "d3-o2"), q("Q3 [Adv] 해외여행 중 잊을 수 없는 경험 (다낭 파라다이스)", "d3-b3", OP.b3_danang)]),
      S("Set 4", [q("Q1 [Int] 우리나라 사람들이 주로 가는 해외 국가", "d3-o4"), q("Q2 [Adv] 어렸을 때 가 본 해외 국가 (중국)", "d3-o2"), q("Q3 [Adv] 우리나라 관광객들이 해외에서 하는 일", "d3-o15")]),
      S("Set 6 · 최근 여행", [q("Q1 [Int] 가 본 해외 국가·도시, 현지인", "d3-o1"), q("Q2 [Int] 해외 여행지에서 주로 하는 일", "d3-o15", OP.o15_me), q("Q3 [Adv] 최근 다녀온 해외여행 (다낭 1·2·3일)", "d3-c5", OP.c5_danang)])],
      f1415: [S("Set 5", [q("Q14 [Adv] 해외여행 과거·현재", "d3-q14"), q("Q15 [Adv] 해외 여행객들이 관심 갖는 것", "d3-o15", OP.o15_interest)])] },
    { name: "미용실", icon: "💇", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 평소에 가는 미용실", "d7-hs1"), q("Q2 [Adv] 받는 서비스 루틴 · 미용실 찾은 방법", "d7-hs2"), q("Q3 [Adv] 미용실 관련 기억에 남는 경험", "d7-hs3")])] },
    { name: "기술", icon: "📱", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 사람들이 보편적으로 쓰는 기술 (스마트폰)", "d11-n2"), q("Q2 [Adv] 기억에 남는 기술", "d10-t3", OP.t3_memo), q("Q3 [Adv] 출시했는데 사람들을 실망시킨 기술 (사이버 보안)", "d10-i3")]),
      S("Set 2", [q("Q1 [Int] 사람들이 보편적으로 쓰는 기술 (스마트폰)", "d11-n2"), q("Q2 [Adv] 특정 기술의 과거·현재 비교", "d10-t3"), q("Q3 [Adv] 기술 문제·적응 못 해 겪은 불편", "d10-t2")])],
      f1415: [S("Set 3", [q("Q14 [Adv] 최근 기술 한 개 자세히 (AI)", "d10-t3", OP.t3_ai), q("Q15 [Adv] 그 기술 관련 최근 뉴스", "d10-t4")])] },
    { name: "인터넷", icon: "🌐", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 사람들이 주로 인터넷으로 하는 일", "d11-n1"), q("Q2 [Int] 내가 주로 인터넷으로 하는 일", "d11-n2"), q("Q3 [Adv] 초창기 인터넷 서핑 경험", "d11-n3")]),
      S("Set 2", [q("Q1 [Int] 내가 주로 인터넷으로 하는 일", "d11-n2"), q("Q2 [Int] 가장 좋아하는 웹사이트와 이유", "d11-n7"), q("Q3 [Adv] 인터넷 서핑 과거·현재 비교", "d10-w3", OP.w3_search)]),
      S("Set 3", [q("Q1 [Int] 인터넷 할 때 쓰는 디바이스 (스마트폰)", "d11-n2"), q("Q2 [Adv] 어렸을 때 인터넷 서핑 경험", "d11-n3"), q("Q3 [Adv] 리서치 프로젝트에서 인터넷 활용", "d10-w3")]),
      S("Set 4", [q("Q1 [Int] 인터넷에서 주로 보는 동영상 (유튜브)", "d11-n7"), q("Q2 [Int] 일상적으로 인터넷에서 하는 일", "d11-n2"), q("Q3 [Adv] 인터넷에서 기억에 남는 동영상", "d11-n8")])],
      f1415: [
      S("Set 5", [q("Q14 [Adv] 인터넷 과거·현재 비교", "d10-w3", OP.w3_search), q("Q15 [Adv] 인터넷 관련 사람들의 우려·이슈", "d10-t4", OP.t4_inet)]),
      S("Set 6", [q("Q14 [Adv] 인터넷 관련 사람들의 우려·이슈", "d10-t4", OP.t4_inet), q("Q15 [Adv] 연령별 인터넷 이용 차이", "d11-n6")])] },
    { name: "은행", icon: "🏦", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라 보편적인 은행", "d8-b1"), q("Q2 [Int] 은행 업무와 새 계좌 개설 방법", "d8-b2"), q("Q3 [Adv] 어렸을 때 은행과 지금 은행 비교", "d8-b3")]),
      S("Set 2", [q("Q1 [Int] 우리나라 보편적인 은행", "d8-b1"), q("Q2 [Adv] 어렸을 때 은행과 지금 은행 비교", "d8-b3"), q("Q3 [Adv] 은행 업무 관련 문제와 해결", "d8-b4")])] },
    { name: "치과", icon: "🦷", star: 0.5, basic: [
      S("Set 1", [q("Q1 [Int] 평소에 가는 치과", "d7-dc1"), q("Q2 [Adv] 어렸을 때 · 첫 치과 방문 경험", "d7-dc2"), q("Q3 [Adv] 치과·병원 관련 기억에 남는 경험", "d7-dc3")])] },
    { name: "업무환경", icon: "💼", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 보편적인 업무환경·일하는 장소", "d10-w1"), q("Q2 [Adv] 예전·첫 업무 경험", "d10-w3"), q("Q3 [Adv] 근무환경 변화 (트렌드)", "d10-w2", OP.w2_env)])],
      f1415: [S("Set 2", [q("Q14 [Adv] 업무환경 과거·현재 (자율출퇴근·재택)", "d10-w1"), q("Q15 [Adv] 직업 변화·새 직업 (AI 엔지니어·데이터 사이언티스트)", "d10-w2")])] },   // (2.6.19) 강사 빈출 메모: 1번 묘사 = 14, 2번 = 15

    { name: "음식점", icon: "🍝", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 집 근처 가장 좋아하는 음식점", "d6-r1"), q("Q2 [Int] 가장 좋아하는 외국 음식점", "d6-r2"), q("Q3 [Adv] 최근에 외국 음식점에 간 경험", "d6-r9")]),
      S("Set 2", [q("Q1 [Int] 우리나라 보편적인 음식점", "d6-r1"), q("Q2 [Int] 음식점에 가면 하는 일 순서대로", "d6-r3"), q("Q3 [Adv] 어렸을 때 갔던 음식점", "d6-r4")]),
      S("Set 3", [q("Q1 [Int] 좋아하는 테이크아웃·배달 음식점", "d6-r2"), q("Q2 [Adv] 배달 음식점에서 최근에 사 본 경험", "d6-r10"), q("Q3 [Adv] 배달 음식으로 특별한 행사 준비", "d6-r4")])],
      f1415: [
      S("Set 4", [q("Q14 [Adv] 음식점의 건강식 메뉴 변화", "d6-r5"), q("Q15 [Adv] 체인 음식점과 지역 음식점 차이", "d6-r6")]),
      S("Set 5", [q("Q14 [Adv] 음식점과 외식 문화의 변화", "d6-r5"), q("Q15 [Adv] 사람들이 음식점에 대해 언급하는 요소", "d6-r7")]),
      S("Set 6", [q("Q14 [Adv] 배달 음식점들의 건강식 추세", "d6-r5", OP.r5_delivery), q("Q15 [Adv] 배달 음식 트렌드 변화", "d6-r8")])] },
    { name: "예약", icon: "📅", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 평소에 하는 예약 종류", "d7-ap1"), q("Q2 [Int] 예약하는 방법 구체적으로", "d7-ap2"), q("Q3 [Adv] 어렸을 때 했던 예약 경험", "d7-ap3")]),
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
      S("Set 3", [q("Q1 [Int] 젊은이들이 들어가고 싶어 하는 기업", "d10-i2", OP.i2_young), q("Q2 [Int] 진로를 위해 하는 노력", "d10-i4"), q("Q3 [Adv] 사람들이 매력을 느끼는 기업·업계", "d10-i5")])],
      f1415: [
      S("Set 4 ★", [q("Q14 [Adv] 관심 있는 업계 3년 전과 비교", "d10-i2", OP.i2_3y), q("Q15 [Adv] 그 업종에서 기대에 못 미친 상품·서비스", "d10-i3")]),
      S("Set 5", [q("Q14 [Adv] 진로를 위한 노력 5년 전과 비교", "d10-i4"), q("Q15 [Adv] 사람들이 관심을 갖는 업계", "d10-i5")])] },
    { name: "모임", icon: "🎪", star: 0, basic: [
      S("Set 1", [q("Q1 [Int] 우리나라 사람들의 모임 종류", "d11-g1", OP.g1_korea), q("Q2 [Adv] 참석했던 모임에서 있었던 일", "d11-g2"), q("Q3 [Adv] 참석했던 모임에서 기억나는 경험", "d11-g3")]),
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
    { name: "카페", icon: "☕", star: 1, basic: [
      S("Set 1", [q("Q1 자주 가는 커피숍", "d4-k1"), q("Q2 카페에 가서 하는 일 · 자주 가는 이유", "d4-k2"), q("Q3 가장 기억에 남는 카페 에피소드", "d4-k4")])],
      f1415: [S("Set 2", [q("Q14 카페 현재와 과거 차이", "d4-k3"), q("Q15 카페가 사회에 미치는 영향 · 평가할 때 언급하는 이슈", "d4-k5")])] },
    { name: "영화", icon: "🎬", star: 1, basic: [
      S("Set 1", [q("Q1 [Int] 가장 좋아하는 영화 장르", "d2-mv1"), q("Q2 [Int] 누구와 보러 가고 전후로 하는 일", "d2-mv2b"), q("Q3 [Adv] 최근 영화관에 가서 전후로 했던 일", "d2-mv2")]),
      S("Set 2", [q("Q1 [Int] 가장 좋아하는 영화 장르", "d2-mv1"), q("Q2 [Adv] 최근 영화관에 가서 전후로 했던 일", "d2-mv2"), q("Q3 [Adv] 기억에 남는 영화와 재미있었던 이유", "d2-mv3", OP.mv3_memo)]),
      S("Set 3", [q("Q1 [Int] 가장 좋아하는 영화 장르", "d2-mv1"), q("Q2 [Adv] 최근 영화관에 가서 전후로 했던 일", "d2-mv2"), q("Q3 [Adv] 좋아하는 배우에 관한 최근 뉴스", "d2-mv3")])],
      f1415: [S("Set 4", [q("Q14 [Adv] 영화 작품들의 과거·현재 변화", "d2-mv14"), q("Q15 [Adv] 친구들과 이야기하는 영화 토픽", "d2-mv15")])] },
    { name: "해변", icon: "🏖", star: 1, basic: [
      S("Set 1", [q("Q1 해변 묘사", "d3-b1"), q("Q2 최근 경험 (제부도 당일치기)", "d3-b2"), q("Q3 기억에 남는 에피소드", "d3-b3")])] }
  ];

  /* 롤플레이: v1 Day14 세트를 그대로 (★ = 선택주제(서베이) 롤플레이 세트 번호 · 2026-12-15) */
  const RP_STAR5 = [1, 2, 3, 4, 8, 9, 13];
  const RP_HALF = [10, 12, 15, 17, 18, 20];   // ☆ 자주 나오는 돌발 롤플레이 (가구·병원미용실·헬스장·은행·인터넷·잡지 인터뷰)

  /* 📚 주제별 보기: 롤플레이 세트(번호) → 같이 묶을 기본 주제 이름. [] = 따로 자기 이름으로 표시 */
  const RP_TOPIC = { 1: ["집"], 2: ["집"], 3: ["음악"], 4: ["해변"], 5: ["모임"], 6: ["재활용"], 7: ["기술"], 8: ["지형", "국내여행"], 9: ["해외여행"], 10: ["가구"],
    11: ["예약"], 12: ["미용실", "치과"], 13: ["카페", "음식점"], 14: ["패션"], 15: ["건강"], 16: ["호텔"], 17: ["은행"], 18: ["인터넷"], 19: ["업무환경", "산업"], 20: [], 21: ["교통"], 22: [] };
  /* (2.6.20) 📚 주제별 롤플레이 — 카드 하나씩 주제 배정 (2026-12-18 확정). 세트 번호 → { 기본 주제, 카드별 주제 }
     주제별 보기에서는 그 주제에 배정된 카드만 모아서 보여 줌 (롤플레이 탭은 세트 통째로 그대로) */
  const PARTY = ["모임", "가족·친구"], TRIP2 = ["국내여행", "해외여행"], SHOP = ["건강", "음식", "음식점"], SHOPF = ["패션", "건강", "음식", "음식점"];
  const RP_CARD = {
    1: { all: ["집"] },
    2: { all: ["집"], c: { "d14-xmas": PARTY } },
    3: { all: ["음악"], c: { "d14-desk": ["음악", "가구"], "d14-phone": ["음악", "기술"] } },
    4: { all: ["해변"], c: { "s04-a2": ["공원", "해변", "국내여행"], "s04-b2": ["공원", "해변", "국내여행"], "s04-b3": ["공원", "해변", "국내여행"], "s04-c1": PARTY } },
    5: { all: PARTY, c: { "s05-a1": ["명절", ...PARTY], "s05-b1": ["명절", ...PARTY] } },
    6: { all: ["재활용"] },
    7: { all: ["기술"], c: { "s07-a3": ["기술", "해외여행"] } },
    8: { all: TRIP2, c: { "s08-a1": ["지형", "해외여행"], "s08-b1": ["지형", "해외여행"], "d14-la": ["지형", "해외여행"],
         "s08-a3": ["국내여행", "교통"], "s08-b3": ["국내여행", "교통"], "d14-train": ["해외여행", "교통"], "d14-jeju": ["국내여행", "날씨", "호텔"] } },
    9: { all: ["해외여행", "교통"], c: { "d14-rent": ["교통", "국내여행"] } },
    10: { all: ["가구"] },
    11: { all: ["영화", "음악"] },
    12: { all: ["미용실", "예약"], c: { "s12-a1": ["예약", "치과"], "s12-b1": ["예약", "치과"], "s12-a2": ["건강"], "s12-b2": ["건강"] } },
    13: { all: ["음식점"], c: { "s13-a1": ["카페"], "s13-b1": ["카페"], "s13-b2": ["음식점", "업무환경"] } },
    14: { all: SHOP, c: { "s14-a2": SHOPF, "s14-a3": SHOPF, "s14-a5": SHOPF, "s14-b3": SHOPF, "d14-lost": SHOPF } },
    15: { all: ["건강"] },
    16: { all: ["호텔"], c: { "s16-a1": ["호텔", "날씨"], "s16-b1": ["날씨", "패션"], "s16-b3": ["업무환경"], "s16-c1": ["호텔", "날씨"] } },
    17: { all: ["은행"] },
    18: { all: ["인터넷"], c: { "s18-a2": ["인터넷", "해외여행"] } },
    19: { all: ["업무환경"] },
    20: { all: ["영화"] },
    21: { all: ["교통"] },
    22: { all: [], c: { "s22-a1": ["여가시간"], "s22-a2": ["집"], "s22-a3": ["모임"] } }
  };
  /* 파란 글씨(세트용 메모) 문장의 한글 해석 — 학습·길게 누르기에서 보임. 새 메모를 넣으면 여기에 한 줄씩 추가 (문장 단위) */
  const KO = {
      "My favorite room is definitely the kitchen.": "제가 가장 좋아하는 방은 단연 부엌이에요.",
      "The last real trip I took was to Da Nang with my husband.": "마지막으로 제대로 간 여행은 남편과 간 다낭이에요.",
      "We flew there, and it took about five hours.": "비행기로 갔는데 5시간 정도 걸렸어요.",
      "We were so tired from the long flight that we crashed right away.": "오래 비행해서 너무 피곤해서 바로 뻗었어요.",
      "When I travel abroad, food comes first for me.": "해외여행을 가면 저는 음식이 1순위예요.",
      "Before the trip, I look up good local restaurants on Google Maps.": "여행 가기 전에 구글맵으로 현지 맛집을 찾아봐요.",
      "I make a list, and I try them one by one during the trip.": "리스트를 만들어서 여행 중에 하나씩 가 봐요.",
      "But I don't like a busy schedule.": "그런데 빡빡한 일정은 싫어요.",
      "I like to slow down and live like a local.": "천천히 현지인처럼 지내는 걸 좋아해요.",
      "I often walk around a local market.": "현지 시장을 자주 걸어 다녀요.",
      "Sometimes I even go to a library just to soak up the vibe.": "가끔은 분위기를 느끼려고 도서관에도 가요.",
      "I also love going to cafés.": "카페 가는 것도 정말 좋아해요.",
      "I just relax there with a cup of coffee.": "커피 한 잔 마시면서 그냥 쉬어요.",
      "That way, I can see how people really live there.": "그러면 그곳 사람들이 실제로 어떻게 사는지 보여요.",
      "As for famous tourist spots, I only stop by for a short time.": "유명한 관광지는 잠깐만 들러요.",
      "Sometimes I skip them completely.": "아예 안 갈 때도 있어요.",
      "All in all, for me, traveling is not about sightseeing.": "결국 저에게 여행은 관광이 아니에요.",
      "It's about enjoying local food and everyday life.": "현지 음식과 일상을 즐기는 거예요.",
      "Korea is a peninsula, so it has a lot of beautiful beaches.": "한국은 반도라서 아름다운 해변이 많아요.",
      "I have a great memory of a day at the beach.": "해변에서 보낸 하루에 대한 좋은 추억이 있어요.",
      "During major holidays in Korea, one big concern is parking.": "한국의 큰 명절에는 주차가 큰 걱정거리 중 하나예요.",
      "So when a big holiday like Lunar New Year or Chuseok comes around, a lot of people drive to visit their families or go to popular spots.": "그래서 설날이나 추석 같은 큰 명절이 오면, 많은 사람이 가족을 만나러 가거나 인기 있는 곳에 가려고 차를 몰고 나와요.",
      "I think local governments should provide temporary parking spaces during the holidays.": "지자체가 명절 동안 임시 주차 공간을 마련해야 한다고 생각해요.",
      "They should also encourage people to use public transportation to prevent these problems.": "이런 문제를 막으려면 사람들이 대중교통을 이용하도록 권장해야 해요.",
      "Something happened to me a couple of years ago that really changed my health habits.": "2년쯤 전에 제 건강 습관을 완전히 바꾼 일이 있었어요.",
      "I think delivery food in Korea has changed a lot over the years.": "한국의 배달 음식은 몇 년 사이에 많이 바뀐 것 같아요.",
      "Back in the day, most delivery places didn't have any healthy options.": "예전에는 대부분의 배달 음식점에 건강한 메뉴가 전혀 없었어요.",
      "That's why a lot of delivery places now have healthy menus.": "그래서 요즘은 많은 배달 음식점에 건강한 메뉴가 있어요.",
      "These days, delivery apps have lots of healthy options, like salads and grain bowls.": "요즘 배달 앱에는 샐러드나 곡물 볼 같은 건강한 메뉴가 많아요.",
      "At the end of the day, delivery food in Korea is much healthier than before, so people can enjoy it without feeling guilty.": "결국 한국 배달 음식은 예전보다 훨씬 건강해져서, 사람들이 죄책감 없이 즐길 수 있어요.",
      "I'm not really into fashion, so I usually go for comfortable clothes.": "저는 패션에 별로 관심이 없어서 주로 편한 옷을 골라요.",
      "These days, comfortable and practical clothes are my style.": "요즘은 편하고 실용적인 옷이 제 스타일이에요.",
      "When I was a kid, there wasn't really any recycling.": "제가 어렸을 때는 재활용이라는 게 거의 없었어요.",
      "We just put everything in one trash bag, and that was it.": "그냥 모든 걸 쓰레기봉투 하나에 넣으면 끝이었어요.",
      "Many young people in Korea want to work at Samsung Electronics or SK Hynix.": "한국의 많은 젊은이들이 삼성전자나 SK하이닉스에서 일하고 싶어 해요.",
      "I'm interested in the semiconductor industry because I work in it.": "저는 반도체 업계에서 일하고 있어서 그 업계에 관심이 있어요.",
      "Three years ago, the industry went through a major downturn, and their profits dropped a lot.": "3년 전에 업계가 큰 불황을 겪어서 이익이 많이 떨어졌어요.",
      "The way people work has changed a lot in recent years, mainly because of technology.": "최근 몇 년 사이 사람들이 일하는 방식이 많이 바뀌었는데, 주로 기술 때문이에요.",
      "Most people say traveling has become more difficult, but honestly, I don't really agree.": "다들 여행이 더 어려워졌다고 하는데, 솔직히 저는 잘 동의가 안 돼요.",
      "Actually, I'm in the same boat.": "사실 저도 마찬가지예요.",
      "The most famous people I've ever seen in person were Blackpink, at a concert last year in Los Angeles.": "제가 직접 본 사람 중 제일 유명한 사람은 블랙핑크예요. 작년에 LA 콘서트에서요.",
      "The most memorable technology for me is ChatGPT.": "저에게 가장 기억에 남는 기술은 ChatGPT예요.",
      "When Apple released the new Siri with AI, a lot of people, including me, were really disappointed.": "애플이 AI를 넣은 새 시리를 내놨을 때, 저를 포함해 많은 사람이 정말 실망했어요.",
      "One recent technology I find amazing is AI, especially ChatGPT.": "요즘 제가 놀랍다고 느끼는 기술은 AI, 특히 ChatGPT예요.",
      "I think the way people search for information online has changed a lot over the years.": "사람들이 온라인에서 정보를 찾는 방식이 몇 년 사이에 많이 바뀐 것 같아요.",
      "One big concern people have about the internet is addiction, especially among young people.": "사람들이 인터넷에 대해 크게 걱정하는 것 중 하나는 중독, 특히 젊은 사람들의 중독이에요.",
      "On Buddha's Birthday, which is a public holiday in Korea, we decided to check out a well-known temple food restaurant.": "한국 공휴일인 부처님 오신 날에 우리는 유명한 사찰음식 식당에 가 보기로 했어요.",
      "I think community events in small towns and big cities are quite different.": "작은 마을과 대도시의 지역 행사는 꽤 다른 것 같아요.",
      "In small towns, community gatherings are mostly for people in the same neighborhood.": "작은 마을에서는 지역 모임이 주로 같은 동네 사람들을 위한 거예요.",
      "That's because everyone is familiar with their neighbors.": "모두가 이웃과 잘 아는 사이라서 그래요.",
      "People get together for holiday celebrations, share meals, and catch up with one another.": "사람들은 명절을 같이 보내고, 식사를 나누고, 서로 근황을 이야기해요.",
      "But in big cities, people don't really know their neighbors, so online communities are really popular.": "하지만 대도시에서는 이웃을 잘 몰라서 온라인 커뮤니티가 정말 인기예요.",
      "All in all, small towns feel closer, but big cities give people more ways to make friends.": "결국 작은 마을은 더 끈끈하고, 대도시는 친구를 사귈 방법이 더 많아요.",
      "Now, it's much faster and more convenient.": "지금은 훨씬 빠르고 편리해요.",
      "Back then, most people took regular trains or buses to travel far.": "그때는 대부분 일반 기차나 버스를 타고 멀리 다녔어요.",
      "When I travel abroad, I'm pretty much like most Koreans.": "해외여행을 가면 저도 대부분의 한국 사람들과 비슷해요.",
      "I'm serious about food.": "저는 음식에 진심이에요.",
      "I tend to plan my whole trip around local food.": "현지 음식을 중심으로 여행 전체를 계획하는 편이에요.",
      "For example, I scout out popular local spots on Google Maps in advance and make a list of must-visit restaurants.": "예를 들어, 구글맵으로 인기 있는 현지 맛집을 미리 찾아보고 꼭 가야 할 식당 리스트를 만들어요.",
      "Then, during the trip, I make it a point to check out those places one by one.": "그리고 여행 중에 그 식당들을 하나씩 꼭 가 봐요.",
      "Other than that, I like to slow down and enjoy the trip like a local.": "그 외에는 천천히 현지인처럼 여행을 즐기는 걸 좋아해요.",
      "I often walk around a nearby market, or I go to a local library just to soak up the vibe.": "근처 시장을 자주 걸어 다니거나, 그냥 분위기를 느끼러 동네 도서관에 가기도 해요.",
      "On top of that, I enjoy hitting up trendy cafés and taking photos for social media.": "게다가 요즘 뜨는 카페에 가서 SNS용 사진 찍는 것도 좋아해요.",
      "As for tourist spots, I only stop by for a short time, and sometimes I skip them completely.": "관광지는 잠깐만 들르고, 아예 안 갈 때도 있어요.",
      "All in all, for me, traveling isn't just about sightseeing.": "결국 저에게 여행은 그냥 관광이 아니에요.",
      "It's much more about local food and culture.": "현지 음식과 문화가 훨씬 더 중요해요.",
      "When Korean travelers go abroad, what they care about the most is food.": "한국 여행객들이 해외에 가면 가장 신경 쓰는 건 음식이에요.",
      "When I was a kid, I often visited Haeundae Beach in Busan with my family in the summer.": "어렸을 때 여름이면 가족과 부산 해운대에 자주 갔어요.",
      "What I loved most about Haeundae was its breathtaking coastal scenery.": "해운대에서 제가 가장 좋아했던 건 숨 막히게 멋진 해안 풍경이었어요.",
      "The beach was huge, with soft white sand.": "해변이 엄청 넓었고, 모래는 부드럽고 하얬어요.",
      "In front of it, there was the deep blue ocean with clear water and calm waves.": "그 앞에는 맑은 물과 잔잔한 파도의 짙푸른 바다가 있었어요.",
      "Off to the side, you could see a small green island covered in pine trees.": "옆쪽으로는 소나무로 덮인 작은 초록 섬이 보였어요.",
      "By late afternoon, we went for a walk on a coastal trail at the end of the beach.": "늦은 오후에는 해변 끝에 있는 해안 산책로를 걸었어요.",
      "On one side, there were rocky cliffs, and the waves crashed against the rocks below.": "한쪽에는 바위 절벽이 있었고, 아래로 파도가 바위에 부딪혔어요.",
      "On the other side, we could see green mountains right behind the city.": "다른 쪽으로는 도시 바로 뒤에 있는 초록 산이 보였어요.",
      "The most memorable movie for me is Spider-Man, because I watched it again after some big news about Tom Holland.": "저에게 가장 기억에 남는 영화는 스파이더맨이에요. 톰 홀랜드에 관한 큰 뉴스를 보고 다시 봤거든요.",
      "In Korea, people have all kinds of gatherings.": "한국에서는 사람들이 온갖 종류의 모임을 해요.",
      "For example, we get together with family on holidays like Chuseok.": "예를 들어, 추석 같은 명절에는 가족끼리 모여요.",
      "On weekends, a lot of people hang out with friends or family.": "주말에는 많은 사람이 친구나 가족과 시간을 보내요.",
      "These days, one of the most popular things to do is going to a night market.": "요즘 가장 인기 있는 것 중 하나는 야시장에 가는 거예요."
  };
  /* (2.6.13) 📖 경험 모음 — 문제·경험 이야기를 쓰는 곳별로 한데 모음 (원본 카드 복사 · 음성도 원본 그대로) · 모의테스트에는 안 넣음 */
  T.push({ name: "경험 모음", icon: "📖", star: 0, nomock: 1, basic: [
    S("Set 1 · 집·물건 고장 (집·집휴가·가구·기기·재활용)", [q("세탁기 고장", "d1-c6"), q("집 문제 여러 개", "d1-c4b"), q("집휴가 중 사고", "d4-s4"), q("가구 조립", "d8-fu4"), q("새 휴대폰", "d14-phone"), q("엘리베이터 고장 (재활용)", "d9-re3")]),
    S("Set 2 · 결제·쇼핑·식당 (카페·쇼핑·은행·식당)", [q("삼성페이 결제 실패", "d4-k4"), q("은행 앱 문제", "d8-b4"), q("쇼핑 중 분실", "d9-fa4"), q("사찰음식 주문 실수", "d6-f4")]),
    S("Set 3 · 여행·교통 (여행·호텔·날씨·해변·교통)", [q("제주 태풍 결항", "d8-ht3"), q("해운대 에피소드", "d3-b3"), q("기차표 분실", "d14-train"), q("중국 화산·북한 음식점", "d3-o3"), q("첫 해외여행 (중국)", "d3-o2"), q("LA 지형", "d14-la"), q("제주 렌트", "d14-rent"), q("크리스마스 폭설", "d12-t4"), q("눈 오는 날 지하철", "dz-subway"), q("버스 사고", "dz-bus"), q("회사 5부제 주차", "d14-park")]),
    S("Set 4 · 모임·특별한 경험 (모임·명절·음악·셀럽)", [q("크리스마스 파티", "d11-g3"), q("어린 시절 설날", "d11-h3"), q("LA 콘서트", "d2-mu4"), q("비행기에서 만난 정치인", "d14-celeb")]),
    S("Set 5 · 건강·미용·기술 (건강·치과·미용실·기술·인터넷)", [q("건강검진", "d5-h3"), q("첫 치과", "d7-dc2"), q("헤어스타일 불만족", "d7-hs3"), q("Siri 기술 문제", "d10-t2"), q("AI 앱 만든 프로젝트", "d11-n4")])] });
  /* (2.6.19) 🔥 시험 전 꼭 — 경험 하나로 여러 주제를 막는 카드 5개 (원본 카드 복사 · 음성도 원본 그대로) · 모의테스트에는 안 넣음 · 맨 앞 */
  T.push({ name: "시험 전 꼭", icon: "🔥", star: 0, nomock: 1, basic: [
    S("Set 1 · 경험 하나로 여러 주제 막기", [
      q("설날 피자 — 명절·음식점·가족·모임 기억에 남는 경험", "d6-r4"),
      q("마라탕 — 음식점·외국 음식·배달 음식", "d6-r2"),
      q("가구 조립 문제 — 가구·패션(티셔츠로)·물건 고장·롤플레이 Q13", "d8-fu4"),
      q("건강검진 — 건강·음식·치과 Q3 대체", "d5-h3"),
      q("사이버 보안 — 산업·기술·인터넷 우려·실망시킨 기술", "d10-i3")])] });
  /* (2.6.19) 스크립트 맨 아래 비상용 메모 (원본 카드 id 기준 · 음성·채점에는 안 들어감) */
  const SOS = {
    "d5-h6": "위고비가 기억 안 나면 → 식중독(김밥) 이야기로 끝까지. 중간에 주제 바꾸지 말기",
    "d9-fa4": "기억 안 나면 → 가구 조립 문제 이야기를 티셔츠로 바꿔 쓰기: I bought a T-shirt online."
  };
  /* (2.3.0) 기출 빈도 순서 (2026-12-14, 시험 후기 21세트 + 강의안 6-6 10세트)
     주제 BEST 7: 집 · 음악 · 국내여행 · 해외여행 · 영화 · 기술 · 재활용 · 해변 · 지형 → 나머지도 나온 횟수 순 */
  const TOPIC_ORDER = ["집", "음악", "국내여행", "해외여행", "영화", "기술", "재활용", "해변", "지형",
    "날씨", "가족·친구", "치과", "명절", "업무환경", "카페", "집에서 휴가", "음식", "인터넷", "음식점", "모임", "미용실",
    "여가시간", "가구", "은행", "교통", "건강", "산업", "호텔", "예약", "패션"];
  const oi = t => { if (t.name === "시험 전 꼭") return -1; const i = TOPIC_ORDER.indexOf(t.name); return i < 0 ? 999 : i; };
  T.sort((a, b) => oi(a) - oi(b));
  /* 롤플레이 BEST 5: ①약속·파티 ②여행·교통(여행·호텔·렌터카) ③MP3 ④집·친척집 ⑤재활용·병원미용실·셀럽 → 나머지 */
  const RP_ORDER = [5, 8, 16, 9, 3, 1, 2, 6, 12, 20, 13, 4, 18, 11, 19, 10, 17, 14, 15, 22, 7, 21];
  window.V2SETS = { T, RP_STAR5, RP_HALF, RP_TOPIC, RP_CARD, RP_ORDER, PEND: P, KO, SOS };
})();

/* ===== 세트 자리별 영어 질문 — 강사 MP3 질문으로 맞춤 (2026-12-10, '강사_mp3질문_모음' 기준)
   카드 원래 질문과 뜻이 다른 자리만 적음. 키 = "주제|Set 번호|Q번호" (여러 키는 / 로)
   ※ (MP3 없음) = 강사 MP3에 비슷한 질문이 없어 강의안 사진 질문을 그대로 둔 자리 ===== */
(function () {
  const EN = {
    "국내여행|5|Q1": "Tell me about some of the places you like to travel to and why you like going there.",   // (S1 Q1과 같은 뜻)
    "국내여행|5|Q3": "Tell me about the most recent trip you took. Where did you go, and who did you go with? What did you do each day? Tell me everything from the beginning to the end.",   // (MP3 없음)
    "해외여행|6|Q1": "You indicated in the survey that you travel internationally. Could you describe for me one of the countries you've visited? What did it look like? And what were the people like there?",
    "해외여행|6|Q2": "Talk about the things that you typically do when you visit another country or overseas city.",
    "해외여행|6|Q3": "Tell me about the most recent trip you took to another country. Where did you go, and who did you go with? What did you do each day? Tell me everything from the beginning to the end.",   // (MP3 없음)
    "음악|1|Q2": "When and where do you usually listen to music? Do you listen to music while doing other things, like commuting or working out? Tell me about your typical music-listening routine.",
    "집|2/3/4|Q1": "I would like to know where you live. Talk about the different rooms in your home. Tell me about your favorite room in your home. What does it look like?",
    "집|3|Q3": "Sometimes we want to change something in our home, maybe get new furniture or do some painting or decorating. Tell me about one change that you made in your home. Tell me why you decided to make that change and everything you had to do to make that change happen.",
    "집|4|Q2": "Describe the home you lived in as a child. How was it different from the home you live in now?",
    "집|4|Q3": "Talk about a special memory you had at home with your family members. Perhaps, you had guests over or had a party of some sort. Tell me about that experience in detail.",
    "집|5|Q2": "What is your normal routine at home? Do you do housework every day? What do you usually do on weekdays and what do you do on weekends?",
    "집|8|Q14": "Homes have changed quite a lot over the years. How were they five to ten years ago and how are they now? What are the biggest characteristics of homes people live in now?",
    "집|8|Q15": "Homes are in the news quite often because of problems in the housing market. Perhaps, there are too many people who are looking for homes, or, there are too many homes out on the market. Talk about the news you remember watching about homes. How do people deal with that issue?",
    "집에서 휴가|1|Q1": "You indicated that you take vacations at home. Who are the people you would like to see and spend time with on your vacation?",
    "집에서 휴가|1|Q2": "Describe some of the things that you would like to do with people you visit or see during your vacation.",
    "음식|1|Q2": "How do you shop for healthy food? What kinds of things do you have to do to cook healthy food?",
    "음식|2|Q3": "When was the last time you had some healthy food? Who was it with and how did you feel? What was special about that experience?",
    "음식|3|Q1": "What is a popular dish in your country? What is special about the dish? Please describe that dish in detail.",
    "음식|3|Q2": "What do you eat on a regular day? Tell me everything that you eat in detail.",
    "음식|3|Q3": "Tell me about a memorable experience you had while eating something. It could be good or bad. What happened? Why was it so memorable or special? Tell me everything with lots of details.",
    "음식|4|Q14": "How has food shopping changed over the last 20 years? What are the changes in how people buy their food? Describe those changes in as much detail as possible.",
    "날씨|1/2|Q2": "How is the weather today at where you are? Is it cold? Is it warm? Talk about today's weather in detail.",
    "날씨|1|Q3/날씨|3|Q3": "I would like to now hear about a memorable incident you had due to weather conditions. What happened and how did you deal with the situation? What made it so special?",
    "날씨|2|Q3/날씨|3|Q2": "How has the weather changed over the years? What do you think causes climate change? How has it affected people's lives?",
    "날씨|4|Q14": "How has the weather changed over the years? What do you think causes climate change? How has it affected people's lives?",
    "명절|1/2|Q1": "What are some holidays in your country? What do people do during these holidays? What is special about them?",
    "명절|1|Q2": "Tell me about some popular holidays in your country. Where do people typically celebrate these holidays? What kinds of things do they do to celebrate?",
    "명절|3|Q14": "What are some holidays in your country? What do people do during these holidays? What is special about them?",
    "명절|3|Q15": "What are some issues or concerns people have regarding holidays? What do people do to address those issues or concerns?",
    "지형|2|Q3/지형|3|Q3": "People often have memorable or moving experiences when they explore their country's geography. You might have climbed a famous mountain, or might have swum at a beautiful beach. Tell me a memorable story of when you visited a natural place in your country.",
    "지형|3|Q2": "Tell me about the outdoor activities that are popular in your country. Do people go hiking, bike, or swim? What do people typically do outdoors?",
    "가구|1|Q2": "Tell me about how you use your furniture on a typical day. What kinds of things do you do with your furniture?",
    "건강|1|Q1": "Many people try to eat healthy these days. What kinds of foods are healthy and why are they healthy for us?",
    "건강|1|Q2": "What do you usually do to stay healthy? Tell me about your daily habits for your health.",   // (MP3 없음)
    "건강|1|Q3/건강|3|Q3": "Different generations have different views on what is healthy. Some generations think people have to be skinny in order to be healthy, while others believe people must be muscular. What did your parents' generation think people have to be like to be healthy? How does that compare to what your generation believe?",
    "건강|2|Q3": "Have you ever changed a habit or a certain lifestyle for your health? Maybe you started to work out, or started to eat healthy. Tell me about that change you made.",
    "건강|5|Q14": "Different generations have different views on what is healthy. Some generations think people have to be skinny in order to be healthy, while others believe people must be muscular. What did your parents' generation think people have to be like to be healthy? How does that compare to what your generation believe?",
    "건강|5|Q15": "Tell me about something related to health that happened recently. What happened, and how did it affect people?",   // (MP3 없음)
    "국내여행|1|Q1/국내여행|2|Q1/국내여행|3|Q1": "Tell me about some of the places you like to travel and why you like going there.",   // (2026-12-13) 카드는 해변 콤보1(해운대)이라 질문은 국내여행 질문으로 고정
    "국내여행|2|Q3/국내여행|3|Q2": "Tell me about some of the trips that you took in your youth. Where did you go? Who did you go with? And what did you do or see during those early trips?",
    "국내여행|4|Q14": "You indicated in the survey that you travel domestically. People say that traveling has become more difficult in the past five years. Tell me about the types of changes you have observed while traveling, and talk about how these changes have affected travelers.",
    "해외여행|1/2|Q1": "You indicated in the survey that you travel internationally. Could you describe for me one of the countries you've visited? What did it look like? And what were the people like there?",
    "해외여행|1|Q2": "Talk about the things that you typically do when you visit another country or overseas city.",
    "해외여행|4|Q3": "What do tourists from your country usually do when they travel abroad?",   // (MP3 없음)
    "해외여행|5|Q14": "How has traveling to other countries changed over the years? Describe what traveling was like in the past and what changes you have seen.",   // (MP3 없음)
    "해외여행|5|Q15": "When people travel abroad, what are they interested in doing or seeing? Why are these things important to travelers?",   // (MP3 없음)
    "기술|1/2|Q1": "What kinds of technology do people typically use in your country? Do people use computers, cell phones, or handheld devices? What are some common forms of technology that people use?",
    "기술|1|Q2": "Tell me about a memorable piece of technology. Why was it so memorable?",   // (MP3 없음)
    "기술|1|Q3": "Tell me about an incident that occurred in the industry you follow. Perhaps a game company released a new game, but the public was disappointed about it. Or perhaps a company released a new device, but it didn't meet people's expectations. What was the incident and how did your community react to the incident?",
    "기술|3|Q14": "Tell me about one recent technology in detail. What is it, and how has it changed people's lives?",   // (MP3 없음)
    "인터넷|2|Q3": "How has the way you surf the internet changed compared to the past?",   // (MP3 없음)
    "인터넷|3|Q1": "What piece of technology do you use most often? Do you use computers or mobile phones? Tell me about the most typical type of technology you use every day.",
    "인터넷|3|Q3": "Tell me about when you used the internet to get a project done. What was the project about? How did the internet help you do that project?",
    "인터넷|4|Q1": "What kinds of videos do you usually watch online? Tell me about them.",   // (MP3 없음)
    "인터넷|5|Q14": "How has the internet changed over the years? What was it like in the past, and what is it like now?",   // (MP3 없음)
    "인터넷|5|Q15/인터넷|6|Q14": "What kinds of concerns do people have about internet use nowadays? They could be about issues regarding safety, privacy, or security. How have these concerns affected people's lives?",
    "은행|1/2|Q1": "Let's talk about the bank you go to frequently. How is the bank set up? What do you see when you walk into the bank? Describe the place in detail.",
    "은행|1|Q2": "Now tell me about the process of opening a new bank account. Describe the whole procedure starting with when you first step into the bank.",
    "은행|2|Q3": "Sometimes, problems can arise when you are at the bank. Tell me in detail about a problem you had that involved your bank. Maybe the bank was closed, or perhaps the bank might have made some kind of problem. Tell me about how you solved that problem.",
    "업무환경|1|Q1": "Can you describe common work places in your country? What are they like?",   // (MP3 없음)
    "업무환경|1|Q2": "Could you tell me about your early work experience? What kind of work did you do back then? What were your responsibilities?",   // (MP3 없음)
    "업무환경|1|Q3": "Many professions have changed over the years. What are the latest trends in professions compared to the past? Perhaps it has to do with the development of technology such as AI.",   // (MP3 없음)
    "음식점|6|Q14": "Many fast-food, takeout, or delivery restaurants are now offering healthy choices. Why do you think this change has come about in recent years? Was it a result of consumer pressure, market forces, or something else?",
    "예약|1|Q2": "What kinds of things do you do when you make appointments? Tell me what you exactly do when you make these appointments.",
    "예약|2|Q2": "Talk about an appointment you made as a child. What was the appointment for? Was it for a doctor, a dentist, or a new school? What did you actually do and what happened when you got to your appointment?",
    "예약|2|Q3": "Unexpected things can happen when you make an appointment. Talk about a memorable incident related to an appointment. What exactly happened and how did you deal with the situation?",
    "호텔|1|Q2": "Tell me what you typically do when you go to a hotel. What do you do first, second, etc.? When do you usually stay at hotels?",
    "호텔|1|Q3/호텔|2|Q2": "People often have memories of beautiful or interesting hotels. Tell me about a hotel that you remember for some reason. Where was it located? What was it like? Describe it for me in as much detail as possible.",
    "호텔|2|Q3": "When was the last time you stayed at a hotel? Where were you, why were you there, and what did you do there? Tell me the whole story from beginning to end.",
    "패션|1|Q2": "What kinds of clothes do you like to wear personally? What kind of fashion style do you like? What are you wearing today?",
    "패션|1|Q3/패션|2|Q2/패션|4|Q3": "Fashion styles are always changing. Tell me about the kinds of clothes that were popular when you were younger. How are they different from what is popular now?",
    "패션|2|Q3/패션|3|Q3": "Tell me about the last time you bought a new piece of clothing. What did you need and where did you find it? Were there any challenges or problems? Give me all the details of the story.",
    "패션|3|Q2": "Tell me about your shopping habits. Where do you usually shop for clothes?",   // (MP3 없음)
    "패션|4|Q2": "What do you usually do when you go shopping for clothes?",   // (MP3 없음)
    "재활용|1|Q2/재활용|3|Q1": "Recycling is a common practice in many places. Tell me about all the different kinds of items that you recycle.",
    "재활용|2|Q2": "What do you do to protect the environment?",   // (MP3 없음)
    "재활용|2|Q3/재활용|3|Q2": "Tell me what recycling was like when you were a child. Was there a particular place to which you took out the recyclables? Describe what it was like, and what you did in detail.",
    "재활용|4|Q14": "The handling of recycling materials has changed over the years. Tell me how the collection of recycling materials used to be in the past, and how it has changed over the years.",
    "재활용|5|Q14": "How have people's attitudes toward recycling changed over the years?",   // (MP3 없음)
    "산업|1|Q3": "When this company introduced its most important products, were they successful right away? Describe to me the challenges this company faced, and how the company was able to succeed. Tell me in as much detail as you can.",
    "산업|2|Q2": "Tell me about a product from that industry that you often use in your daily life.",   // (MP3 없음)
    "산업|3|Q1": "What kinds of companies do young people in your country want to work for? Why do they want to work for those companies?",
    "산업|4|Q14": "Tell me about an industry you are interested in. How has it changed compared to three years ago?",   // (MP3 없음)
    "산업|4|Q15": "Tell me about an incident that occurred in the industry you follow. Perhaps a game company released a new game, but the public was disappointed about it. Or perhaps a company released a new device, but it didn't meet people's expectations. What was the incident and how did your community react to the incident?",
    "산업|5|Q14": "What do people do to improve themselves professionally? Do they get a general education? Do they receive specific training at companies? Or, do they go through training from a younger age? And, how has this changed over the last five years?",
    "모임|1|Q1": "Tell me about the different kinds of gatherings people have in your country. What do people usually do when they get together?",   // (사용자 지정)
    "모임|2|Q1": "Tell me about the community events or festivals in your neighborhood.",   // (MP3 없음)
    "모임|2|Q2": "Tell me about the last holiday party or celebration that you attended. Give me lots of details about what happened. Who was there with you? Tell me about what you did from beginning to end.",
    "모임|4|Q14": "Gatherings and celebrations in small towns are often different from those in big cities. Tell me about some of the similarities and differences between the celebrations people have in small towns and in big cities in your country.",
    "가족·친구|1/2/3|Q1": "Describe a family member or a friend you have. What is he or she like? What is special about that person?",
    "가족·친구|1|Q2": "Tell me about what you commonly do with your friends or family members when you get together with them.",
    "가족·친구|1|Q3/가족·친구|2|Q2/가족·친구|3|Q2": "Talk about what you did with your family members or friends recently. Tell me about the activities you did with them.",
    "가족·친구|2|Q3": "Tell me about a special event or holiday you spent with your family or friends.",   // (MP3 없음)
    "가족·친구|3|Q3/가족·친구|4|Q3": "Talk about a time when you visited a friend or a family member recently. What did you do when you visited them? What was memorable about that visit? Tell me everything from beginning to end.",
    "가족·친구|4|Q1": "Tell me about visiting a friend's or a family member's house. What do you normally do when you go there?",
    "가족·친구|5|Q14": "Describe two different friends or family members. Describe each of them in as much detail as you can. And then, tell me about the things they have in common, and the differences between them.",
    "영화|1|Q2": "Who do you usually go to the movies with? What do you do before and after the movie?",   // (MP3 없음)
    "영화|1|Q3/영화|2|Q2/영화|3|Q2": "Tell me about when you went to the movies recently. Who did you go with and how was that day? What did you do before the movie, and what did you do after?",
    "영화|2|Q3": "What was a memorable movie that you watched in the past? What was it about? What was special about that movie?"
  };
  const map = {};
  Object.keys(EN).forEach(k => k.split("/").reduce((acc, part) => {   // "주제|1/2|Q1" 또는 "주제|1|Q3/주제|3|Q3"
    const seg = part.split("|");
    if (seg.length === 3) { acc.topic = seg[0]; acc.q = seg[2]; map[`${seg[0]}|${seg[1]}|${seg[2]}`] = EN[k]; }
    else if (seg.length === 1 && acc.topic) { map[`${acc.topic}|${seg[0]}|${acc.q}`] = EN[k]; }
    return acc;
  }, {}));
  /* "집|2/3/4|Q1" 같은 꼴: 가운데 칸의 / 를 위 reduce가 나눠 처리 → 남은 조각 보정 */
  Object.keys(EN).forEach(k => { const m = k.match(/^([^|/]+)\|([\d/]+)\|(Q\d+)$/); if (m) m[2].split("/").forEach(n => { map[`${m[1]}|${n}|${m[3]}`] = EN[k]; }); });
  window.V2SETS.T.forEach(t => ["basic", "f1415"].forEach(tab => (t[tab] || []).forEach(s => {
    const no = (s.label.match(/\d+/) || [""])[0];
    s.qs.forEach(x => { const qn = x.k.split(" ")[0], e = map[`${t.name}|${no}|${qn}`]; if (e) x.en = e; });
  })));
  window.V2SETS.EN_MAP = map;
})();
