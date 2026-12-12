/* 미리노트 v2 — 기출 기반 고정 모의테스트 (2026-12-12, 1~10회)
   기출(12/3~12/12 시험 후기 + 지난주 총정리 + 건웅님 SAIL)에서 많이 나온 주제 우선.
   한 회 = 콤보 3개(Q2~10) + 롤플레이(Q11~13) + 14·15. 5자리를 선택(서베이)·돌발로 나눠 '선택3+돌발2' / '선택2+돌발3'을 번갈아.
   선택(서베이) = 집(공통)·음악·영화·해변·카페·국내여행·해외여행·집에서 휴가 / 그 밖은 돌발.
   자리: { slot, kind, topic, set } = 기본(Q2~10) · { ..., f:1 } = 14·15 세트 · { ..., rp: 세트 번호, ids: [v1 카드 id Q11, Q12, Q13] } = 롤플레이
   1회만 남으면 Claude에게 "모의테스트 10회 추가"라고 하면 11~20회를 이어서 넣어요. */
window.V2MOCKS = [
  { no: 1, mix: "선택3 + 돌발2", why: "음악·집은 거의 매번, 날씨(12/5·12/8), 공원·해변 롤플(12/9), AI 기술(건웅님 SAIL)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "음악", set: 1 },
    { slot: "Q5~7", kind: "돌발", topic: "날씨", set: 3 },
    { slot: "Q8~10", kind: "선택", topic: "집", set: 6 },
    { slot: "Q11~13", kind: "선택", rp: 4, ids: ["s04-a1", "s04-b1", "s04-c1"] },
    { slot: "Q14~15", kind: "돌발", topic: "기술", set: 3, f: 1 }] },
  { no: 2, mix: "선택2 + 돌발3", why: "재활용(12/4·12/9), 해외여행(12/9), 미용실 롤플(12/5), 친구 2명 비교(12/3·12/12)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "집", set: 5 },
    { slot: "Q5~7", kind: "돌발", topic: "재활용", set: 3 },
    { slot: "Q8~10", kind: "선택", topic: "해외여행", set: 2 },
    { slot: "Q11~13", kind: "돌발", rp: 12, ids: ["s12-a3", "s12-b4", "d14-hair"] },
    { slot: "Q14~15", kind: "돌발", topic: "가족·친구", set: 5, f: 1 }] },
  { no: 3, mix: "선택3 + 돌발2", why: "영화관(12/4·12/6), 일·근무환경(12/4·12/6), 약속 취소 롤플(12/3·총정리), 음악 14·15(12/9 연속)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "영화", set: 2 },
    { slot: "Q5~7", kind: "돌발", topic: "업무환경", set: 1 },
    { slot: "Q8~10", kind: "선택", topic: "국내여행", set: 1 },
    { slot: "Q11~13", kind: "돌발", rp: 5, ids: ["s05-a5", "s05-b5", "s05-c1"] },
    { slot: "Q14~15", kind: "선택", topic: "음악", set: 3, f: 1 }] },
  { no: 4, mix: "선택2 + 돌발3", why: "지형(총정리·12/12), 홀리데이(12/3·12/8), 집·부동산 롤플(12/12), 인터넷(12/9)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "음악", set: 2 },
    { slot: "Q5~7", kind: "돌발", topic: "지형", set: 2 },
    { slot: "Q8~10", kind: "돌발", topic: "명절", set: 2 },
    { slot: "Q11~13", kind: "선택", rp: 1, ids: ["s01-a1", "s01-b1", "d14-wash"] },
    { slot: "Q14~15", kind: "돌발", topic: "인터넷", set: 6, f: 1 }] },
  { no: 5, mix: "선택3 + 돌발2", why: "해변(12/5·12/8·12/9), 레스토랑(12/8), 셀럽 인터뷰 롤플(12/9), 해외여행 14·15(12/8)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "해변", set: 1 },
    { slot: "Q5~7", kind: "돌발", topic: "음식점", set: 1 },
    { slot: "Q8~10", kind: "선택", topic: "집", set: 3 },
    { slot: "Q11~13", kind: "돌발", rp: 20, ids: ["s20-a1", "s20-b1", "d14-celeb"] },
    { slot: "Q14~15", kind: "선택", topic: "해외여행", set: 5, f: 1 }] },
  { no: 6, mix: "선택2 + 돌발3", why: "치과(12/4·12/9), 가족·친구(12/3·12/8), 재활용 롤플(12/4), 집 가전 14·15", parts: [
    { slot: "Q2~4", kind: "선택", topic: "집에서 휴가", set: 2 },
    { slot: "Q5~7", kind: "돌발", topic: "치과", set: 1 },
    { slot: "Q8~10", kind: "돌발", topic: "가족·친구", set: 2 },
    { slot: "Q11~13", kind: "돌발", rp: 6, ids: ["s06-a1", "s06-b2", "d14-recy"] },
    { slot: "Q14~15", kind: "선택", topic: "집", set: 9, f: 1 }] },
  { no: 7, mix: "선택3 + 돌발2", why: "기술·AI(총정리·SAIL), 여행사 롤플(총정리), 홀리데이 우려 15번", parts: [
    { slot: "Q2~4", kind: "선택", topic: "집", set: 2 },
    { slot: "Q5~7", kind: "돌발", topic: "기술", set: 2 },
    { slot: "Q8~10", kind: "선택", topic: "음악", set: 1 },
    { slot: "Q11~13", kind: "선택", rp: 8, ids: ["s08-a2", "s08-b2", "d14-jeju"] },
    { slot: "Q14~15", kind: "돌발", topic: "명절", set: 3, f: 1 }] },
  { no: 8, mix: "선택2 + 돌발3", why: "날씨(12/8), 인터넷 서핑(12/9), 전자기기 롤플(총정리), 재활용 14·15", parts: [
    { slot: "Q2~4", kind: "선택", topic: "국내여행", set: 3 },
    { slot: "Q5~7", kind: "돌발", topic: "날씨", set: 2 },
    { slot: "Q8~10", kind: "돌발", topic: "인터넷", set: 1 },
    { slot: "Q11~13", kind: "선택", rp: 3, ids: ["s03-a1", "s03-b1", "d14-phone"] },
    { slot: "Q14~15", kind: "돌발", topic: "재활용", set: 5, f: 1 }] },
  { no: 9, mix: "선택3 + 돌발2", why: "커뮤니티 이벤트(12/9), 영화배우 뉴스(총정리), 카페·식당 롤플(12/8), 건강 14·15", parts: [
    { slot: "Q2~4", kind: "선택", topic: "영화", set: 3 },
    { slot: "Q5~7", kind: "돌발", topic: "모임", set: 2 },
    { slot: "Q8~10", kind: "선택", topic: "집", set: 4 },
    { slot: "Q11~13", kind: "선택", rp: 13, ids: ["s13-a1", "s13-b3", "d14-temple"] },
    { slot: "Q14~15", kind: "돌발", topic: "건강", set: 5, f: 1 }] },
  { no: 10, mix: "선택2 + 돌발3", why: "자주 만나는 사람(12/8), 재활용(12/9), 출장·호텔 롤플(12/6), 카페 14·15(SAIL)", parts: [
    { slot: "Q2~4", kind: "선택", topic: "음악", set: 2 },
    { slot: "Q5~7", kind: "돌발", topic: "가족·친구", set: 3 },
    { slot: "Q8~10", kind: "돌발", topic: "재활용", set: 1 },
    { slot: "Q11~13", kind: "돌발", rp: 16, ids: ["s16-a2", "s16-b3", "s16-c1"] },
    { slot: "Q14~15", kind: "선택", topic: "카페", set: 2, f: 1 }] }
];
