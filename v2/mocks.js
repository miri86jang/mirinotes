/* 미리노트 v2 — 기출 기반 고정 모의테스트 (2026-12-12, 1~10회)
   데이터: ① 강의안 'OPIc 기출 세트 모음' 6-6 TEST 1~10 ② 12/3~12/12 시험 후기 16세트 + 지난주 총정리 + 건웅님 SAIL.
   많이 나온 주제 우선. 한 회 = 콤보 3개(Q2~10) + 롤플레이(Q11~13) + 14·15.
   5자리를 선택(서베이)·돌발로 나눠 '선택3+돌발2'(홀수 회) / '선택2+돌발3'(짝수 회).
   선택(서베이) = 집(공통)·음악·영화·해변·카페·국내여행·해외여행·집에서 휴가 / 그 밖은 돌발.
   자리: { slot, kind, topic, set } = 기본(Q2~10) · { ..., f:1 } = 14·15 세트 · { ..., rp: 세트 번호, ids: [v1 카드 id Q11, Q12, Q13] } = 롤플레이
   1회만 남으면 Claude에게 "모의테스트 10회 추가"라고 하면 11~20회를 이어서 넣어요. */
window.V2MOCKS = [
  { no: 1, mix: "선택3 + 돌발2", why: "음악·집은 거의 매번, 날씨(강의 6-6 T1·T6, 12/5·12/8), 공원·해변 롤플(12/9), 기술(강의 T6, SAIL)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "음악", set: 2 },
    { slot: "Q5~7", kind: "돌발", topic: "날씨", set: 3 },
    { slot: "Q8~10", kind: "선택", topic: "집", set: 6 },
    { slot: "Q11~13", kind: "선택", rp: 4, ids: ["s04-a1", "s04-b1", "s04-c1"] },
    { slot: "Q14~15", kind: "돌발", topic: "기술", set: 3, f: 1 }] },
  { no: 2, mix: "선택2 + 돌발3", why: "음식(강의 T1·T8, 12/9), 해외여행(12/9), 미용실(강의 T6, 12/5), 친구 2명 비교(12/3·12/12)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "집", set: 2 },
    { slot: "Q5~7", kind: "돌발", topic: "음식", set: 3 },
    { slot: "Q8~10", kind: "선택", topic: "해외여행", set: 2 },
    { slot: "Q11~13", kind: "돌발", rp: 12, ids: ["s12-a3", "s12-b4", "d14-hair"] },
    { slot: "Q14~15", kind: "돌발", topic: "가족·친구", set: 5, f: 1 }] },
  { no: 3, mix: "선택3 + 돌발2", why: "영화(강의 T4·T6·T7, 12/6), 업무환경(강의 T10, 12/4·12/6), 친구 약속 롤플(강의 T7, 12/3), 음악 14·15(12/9 연속)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "영화", set: 1 },
    { slot: "Q5~7", kind: "돌발", topic: "업무환경", set: 1 },
    { slot: "Q8~10", kind: "선택", topic: "국내여행", set: 3 },
    { slot: "Q11~13", kind: "돌발", rp: 5, ids: ["s05-a5", "s05-b5", "s05-c1"] },
    { slot: "Q14~15", kind: "선택", topic: "음악", set: 3, f: 1 }] },
  { no: 4, mix: "선택2 + 돌발3", why: "강의 T3 그대로에 가깝게: 집에서 휴가·지형·휴일·MP3 롤플 + 인터넷 14·15(12/9)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "집에서 휴가", set: 1 },
    { slot: "Q5~7", kind: "돌발", topic: "지형", set: 1 },
    { slot: "Q8~10", kind: "돌발", topic: "명절", set: 2 },
    { slot: "Q11~13", kind: "선택", rp: 3, ids: ["s03-a1", "s03-b1", "d14-phone"] },
    { slot: "Q14~15", kind: "돌발", topic: "인터넷", set: 6, f: 1 }] },
  { no: 5, mix: "선택3 + 돌발2", why: "강의 T9(해변·치과·집·친척집 롤플) + 건강 14·15(강의 T4)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "해변", set: 1 },
    { slot: "Q5~7", kind: "돌발", topic: "치과", set: 1 },
    { slot: "Q8~10", kind: "선택", topic: "집", set: 5 },
    { slot: "Q11~13", kind: "선택", rp: 2, ids: ["s02-a1", "s02-b1", "d14-xmas"] },
    { slot: "Q14~15", kind: "돌발", topic: "건강", set: 4, f: 1 }] },
  { no: 6, mix: "선택2 + 돌발3", why: "강의 T8(음악·은행·국내여행·셀럽 인터뷰·음식 14·15), 셀럽 인터뷰(12/9)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "음악", set: 1 },
    { slot: "Q5~7", kind: "돌발", topic: "은행", set: 2 },
    { slot: "Q8~10", kind: "선택", topic: "국내여행", set: 1 },
    { slot: "Q11~13", kind: "돌발", rp: 20, ids: ["s20-a1", "s20-b1", "d14-celeb"] },
    { slot: "Q14~15", kind: "돌발", topic: "음식", set: 4, f: 1 }] },
  { no: 7, mix: "선택3 + 돌발2", why: "강의 T2·T4: 가구·호텔-날씨 롤플·집 14·15(부모 vs 나), 영화배우 뉴스(총정리)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "영화", set: 3 },
    { slot: "Q5~7", kind: "돌발", topic: "가구", set: 1 },
    { slot: "Q8~10", kind: "선택", topic: "음악", set: 2 },
    { slot: "Q11~13", kind: "돌발", rp: 16, ids: ["s16-a1", "s16-b1", "s16-c1"] },
    { slot: "Q14~15", kind: "선택", topic: "집", set: 7, f: 1 }] },
  { no: 8, mix: "선택2 + 돌발3", why: "교통(강의 T2), 날씨(12/8), 집·부동산 롤플(강의 T10, 12/12), 재활용(12/4·12/9)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "집", set: 3 },
    { slot: "Q5~7", kind: "돌발", topic: "교통", set: 1 },
    { slot: "Q8~10", kind: "돌발", topic: "날씨", set: 2 },
    { slot: "Q11~13", kind: "선택", rp: 1, ids: ["s01-a1", "s01-b1", "d14-wash"] },
    { slot: "Q14~15", kind: "돌발", topic: "재활용", set: 5, f: 1 }] },
  { no: 9, mix: "선택3 + 돌발2", why: "음식점(강의 T4·T5, 12/8), 여행 롤플(강의 T1·T5, 총정리), 휴일 우려 15번", parts: [
    { slot: "Q2~4", kind: "선택", topic: "카페", set: 1 },
    { slot: "Q5~7", kind: "돌발", topic: "음식점", set: 1 },
    { slot: "Q8~10", kind: "선택", topic: "집", set: 4 },
    { slot: "Q11~13", kind: "선택", rp: 8, ids: ["s08-a2", "s08-b2", "d14-jeju"] },
    { slot: "Q14~15", kind: "돌발", topic: "명절", set: 3, f: 1 }] },
  { no: 10, mix: "선택2 + 돌발3", why: "강의 T10(음악·가족친구·카페 14·15), 기술 불편(SAIL Siri), 재활용 롤플(12/4)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "음악", set: 1 },
    { slot: "Q5~7", kind: "돌발", topic: "가족·친구", set: 3 },
    { slot: "Q8~10", kind: "돌발", topic: "기술", set: 1 },
    { slot: "Q11~13", kind: "돌발", rp: 6, ids: ["s06-a1", "s06-b2", "d14-recy"] },
    { slot: "Q14~15", kind: "선택", topic: "카페", set: 2, f: 1 }] }
];
