/* (v3.2.1) 마이크 원본: v1은 마이크를 한 번 잡으면 페이지를 닫을 때까지 켜 둠 → 아이폰에서 첫 녹음 뒤 소리·마이크가 멈춤.
   v1 코드보다 먼저 불려서 원래 함수를 챙겨 두고, 켜진 마이크를 모두 기억했다가 V3MIC.off()로 완전히 끔 (끈 뒤 v1이 다시 필요하면 스스로 새로 잡음) */
window.V3MIC = (function () {
  const P = window.MediaDevices && MediaDevices.prototype, raw = P && P.getUserMedia, on = new Set();
  const as = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };   // (v3.2.2) 아이폰: 녹음용 ↔ 재생용 소리 길을 직접 바꿔 줌
  const get = c => { as("play-and-record"); return raw.call(navigator.mediaDevices, c).then(s => { on.add(s); return s; }); };
  if (raw) P.getUserMedia = function (c) { return get(c); };
  return { get, MR: window.MediaRecorder, off() { on.forEach(s => s.getTracks().forEach(t => t.stop())); on.clear(); as("playback"); } };
})();
/* 미리노트 v3 — 내용 데이터 (2026-12-25)
   STORY  = 순서만 외우는 내 경험. first·last·al은 원본 카드(v1) 문장 그대로. beats = [한글 순서, 영어 동사 흐름]
            qs = 이 이야기로 막을 수 있는 질문 [질문, 바꿔 말할 첫 문장(없으면 원래 첫 문장)]
            mk = 전체 화면 듣기의 빨간 표시 [종류, "앞뒤 말 [[표시할 말]]", 작은 글씨]. 이야기마다 동사 6~9개 + 작은 말 7~9개. mk가 있는 이야기만 전체 화면으로 열림
                 t(시제)·v(수일치) = 빨간 밑줄 / w(관사·전치사·복수) = 빨간 글씨. 종류를 더 늘리지 않기
                 고르는 기준(12/14 강사 첨삭·성적표): 과거로 안 바꾸는 have·can·be·don't·want, 시제가 바뀌는 곳, 단수 주어 -s와 was/were, a+형용사+명사, 최상급 the, 동사와 붙는 전치사, 숫자·a few·one of 뒤 복수
                 작은 글씨는 과거형에서 다른 시제로 바뀌는 곳에만. 원본 카드 문장을 고치면 mk도 같이 확인 (못 찾은 표시는 그냥 안 나옴)
   NEW    = 미리노트에 없는 낯선 질문 (연습용으로 새로 쓴 질문 · 기출 아님). type: now(현재) / past(과거) / cmp(과거→현재) / op(의견)
            cmp의 pair = 이어서 나오는 15번 질문 · fit = 이어 쓰기 좋은 이야기
   BASE   = 1단계에서 이야기와 번갈아 쓰는 기존 카드 (루틴·비교). 이야기 탭 아래쪽에도 나옴 — 첫 문장·끝 문장·순서는 카드에서 자동, al·mk는 STORY와 같은 방식
            현재가 기본인 답변이라 작은 글씨는 시제가 바뀌는 곳마다 (과거 ↔ 현재)
   TENSE  = 시제 바꿔 말하기 [기준, 한국어, 정답, 이유]
   LISTEN = 🎧 회사 모드 '한글 → 영어'에만 나오는 문장 (강사가 고쳐 준 실수 중 TENSE에 없는 것) [한국어, 정답, 이유]
            TENSE·LISTEN 문장이나 이야기 첫 문장을 고치면 소리 파일(v3/a)이 안 맞아서 기기 음성으로 나옴 → v3/a/make.py로 다시 만들기
   카드 스크립트는 여기서 고치지 않는다. v1 카드를 고치면 자동 반영 */
(function () {
  document.documentElement.classList.add("v3boot"); setTimeout(() => document.documentElement.classList.remove("v3boot"), 5000);

  const STORY = [
    { k: "wash", icon: "🧺", name: "세탁기 고장", core: 1, card: "d1-c6", use: "집 · 가전 · 기기 고장 · 집에 준 변화",
      first: "Last month, I had a problem with my washing machine.", last: "It works well and makes doing laundry much more convenient.",
      beats: [["빨래하려는데 안 켜짐", "tried to do the laundry → wouldn't start"], ["에러 메시지 → 고객센터", "appeared → called"], ["다음 날 기사님이 옴", "came → looked at → told me"], ["고치느니 새로 사는 게 나음", "would be better → would cost too much"], ["주말에 매장에서 비교하고 삼", "went → compared → decided to buy"], ["지금은 만족 (현재형으로 바꾸기)", "I'm very satisfied → works well"]],
      al: ["the machine wouldn't start", "the repair would cost too much", "After comparing a few models"],
      mk: [["t", "I [[had]] a problem"], ["t", "the machine [[wouldn't start]]"], ["t", "the repair [[would cost]]"], ["t", "that [[was]] on sale"], ["t", "[[I've been using]] it", "현재완료"], ["t", "and [[I'm]] very satisfied", "현재"], ["v", "It [[works]] well"], ["v", "and [[makes]] doing laundry"], ["w", "had [[a]] problem"], ["w", "[[An]] error message"], ["w", "looked [[at]] the machine"], ["w", "to [[a]] nearby mall"], ["w", "several washing machine[[s]]"], ["w", "a few model[[s]]"], ["w", "was [[on]] sale"], ["w", "satisfied [[with]] it"]],
      qs: [["Pick one of the problems you had at home and explain everything that happened. When did it happen, and what caused the problem? Explain in detail everything you did to resolve the situation."],
        ["Sometimes we want to change something in our home. Tell me about one change that you made in your home. Tell me why you decided to make that change and everything you had to do to make that change happen.", "One change I made at home recently was buying a new washing machine."],
        ["Tell me about a time when a piece of equipment broke. What exactly happened, and how did you fix the problem? Tell me everything about that experience.", "Last month, my washing machine suddenly broke down."]] },
    { k: "pay", icon: "📱", name: "삼성페이 결제 실패", core: 1, card: "d4-k4", use: "카페 · 식당 · 휴대폰 · 은행·카드 · 친구",
      first: "I remember a time when my payment didn't work at a café.", last: "Ever since then, I've made it a habit to carry some cash or a backup credit card, just in case.",
      beats: [["오랜 친구와 브런치", "decided to meet up → spent hours catching up"], ["계산하려는데 앱이 멈춤", "went up to the counter → tried to pay → stopped working"], ["여러 번 해도 안 됨", "tried several times → wouldn't go through"], ["카드도 현금도 없음", "didn't have any cards or cash"], ["친구가 대신 계산", "stepped in → covered the bill"], ["나중에 네트워크 문제였다는 걸 앎", "found out"]],
      al: ["catching up", "out of nowhere", "wouldn't go through", "To make matters worse"],
      mk: [["t", "I [[remember]] a time", "현재"], ["t", "my payment [[didn't work]]"], ["t", "I [[had]] some free time"], ["t", "we [[hadn't seen]] each other", "과거완료"], ["t", "[[wouldn't go]] through"], ["t", "I [[didn't have]] any"], ["t", "there [[had been]]", "과거완료"], ["t", "[[I've made]] it a habit", "현재완료"], ["w", "at [[a]] café"], ["w", "with [[an]] old friend"], ["w", "took [[an]] unexpected turn"], ["w", "several time[[s]]"], ["w", "credit card[[s]] or cash"], ["w", "cash [[on]] me"], ["w", "been [[a]] temporary"], ["w", "made it [[a]] habit"]],
      qs: [["Tell me about a memorable incident that happened at a coffee shop. What happened? Who was involved? Tell me everything about what happened from beginning to end."],
        ["Tell me about a time when you had trouble while using your phone. What was the problem, and how did you deal with it?", "One day, the payment app on my phone suddenly stopped working."],
        ["Talk about what you did with your family members or friends recently. Tell me about the activities you did with them.", "A while ago, I had brunch with an old friend at a café."],
        ["Can you remember an experience you had with a bank account, a credit card, or an ATM card that required some assistance? Tell me about that experience in as much detail as you can.", "I once had trouble paying at a café because I didn't have my card with me."]] },
    { k: "snow", icon: "❄️", name: "크리스마스 폭설", core: 1, card: "d11-g3", use: "모임 · 명절 · 날씨 · 교통 · 약속 취소(Q13)",
      first: "The most memorable gathering for me was last year's Christmas party, because I couldn't even make it there.", last: "Since then, I always check the weather before I head out.",
      beats: [["매년 친구들과 크리스마스 (여기만 현재형)", "we get together"], ["식당에서 만나기로 함", "planned to meet"], ["폭설, 교통 최악", "hit the area → was terrible"], ["일찍 나왔는데 길에 갇힘", "left early → was stuck"], ["못 가겠다 싶어 미안함", "realized → felt really bad"], ["전화하고 집으로 돌아감", "called → explained → turned around"], ["다른 날 다시 만남", "understood → met another time"]],
      al: ["A heavy snowstorm hit the area", "I was stuck on the road", "I wouldn't make it to the restaurant"],
      mk: [["t", "for me [[was]] last year's"], ["t", "I [[couldn't]] even make it"], ["t", "and I [[get together]]", "현재"], ["v", "the traffic [[was]] terrible"], ["t", "I [[was stuck]]"], ["t", "I [[wouldn't make it]]"], ["v", "my friends [[were waiting]]"], ["t", "I always [[check]]", "현재"], ["t", "before I [[head]] out", "현재"], ["w", "[[The]] most memorable"], ["w", "my friend[[s]] and I get"], ["w", "at [[a]] restaurant"], ["w", "party, [[a]] heavy snowstorm"], ["w", "stuck [[on the]] road"], ["w", "waiting [[for]] me"], ["w", "In [[the]] end"], ["w", "had [[a]] great time"]],
      qs: [["Talk about a memorable incident that happened at a gathering or a celebration. Why was it memorable? What made it unforgettable?"],
        ["Problems related to transportation often arise. Cars break down, trains run late, or traffic could get bad. Tell me about a transportation problem that you once had. What did you do to deal with the situation?", "The worst transportation problem I had was last Christmas."],
        ["Was there a time when you had to cancel your plans with someone? Maybe the weather was bad. Maybe you had work that took up your free time. What did you do to deal with the situation?", "Last Christmas, I had to cancel my plans at the last minute."],
        ["I would like to now hear about a memorable incident you had due to weather conditions. What happened and how did you deal with the situation? What made it so special?", "Last Christmas, a heavy snowstorm ruined my plans."]] },
    { k: "jebu", icon: "🏖", name: "제부도 당일치기", core: 1, card: "d3-b2", use: "해변 · 국내여행 · 여가 · 가족 · 지형",
      first: "The last time I went to the beach was a day trip to Jebudo.", last: "For a while after that, he kept asking us to go to the beach again.",
      beats: [["아들이 바다 보고 싶다고 함", "said he wanted to see → drove there"], ["케이블카", "took a cable car → could see"], ["칼국수 기다리는 중", "went to a restaurant → were waiting"], ["남편과 아들이 사라짐", "suddenly disappeared"], ["모래투성이로 돌아옴", "had gone to the beach → came back covered in sand"], ["씻기고 먹이고 지침", "had to wash him off → were totally worn out"], ["아들은 최고로 즐거워함", "had the time of his life"]],
      al: ["on a whim", "It turned out", "covered in sand from head to toe"],
      mk: [["t", "to the beach [[was]] a day trip"], ["t", "[[It's]] a small island", "현재"], ["t", "he [[wanted]] to see"], ["t", "we [[could see]]"], ["t", "My son [[had]] a blast"], ["v", "we [[were waiting]]"], ["t", "they [[had gone]]", "과거완료"], ["t", "We [[had to]] wash"], ["v", "we [[were]] totally worn out"], ["w", "[[The]] last time"], ["w", "[[a]] small island"], ["w", "[[on]] the west coast"], ["w", "took [[a]] cable car"], ["w", "on both side[[s]]"], ["w", "had [[a]] blast"], ["w", "waiting [[for]] our food"]],
      qs: [["Tell me about a memorable experience you have had at the beach. When was it, what happened, who were you with? Explain what happened in detail to make it unforgettable."],
        ["Tell me about the last time you had some free time. When was it? What did you do? Who did you spend time with?", "The last time I had some free time, my family and I went to Jebudo."],
        ["People often have memorable experiences when they explore their country's geography. Tell me a memorable story of when you visited a natural place in your country.", "My most memorable trip to a natural place was to Jebudo, a small island on the west coast."]] },
    { k: "gos", icon: "🚗", name: "고성 2박 3일", core: 1, card: "d3-c5", use: "국내여행 · 최근 여행(1·2·3일) · 숙소",
      first: "The last real trip I took was to Goseong with my husband.", last: "All in all, it was a simple trip, but we really enjoyed our time together.",
      beats: [["5년 전, 다섯 시간 운전", "drove there → took about five hours"], ["1일: 저녁 도착, 바로 뻗음", "got there → crashed right away"], ["2일: 드라마에 나온 카페", "went to a café → was a filming location"], ["2일: 해산물, 바닷가 펍, 노을", "had seafood → sat at a pub → watched the sunset"], ["3일: 해변 산책, 커피", "took a walk → grabbed a cup of coffee"]],
      al: ["with an amazing ocean view", "crashed right away", "wrap up the day"],
      mk: [["t", "trip I took [[was]] to"], ["v", "We [[were]] so tired"], ["t", "It [[was]] a filming location"], ["t", "we [[had]] some fresh"], ["t", "It [[was]] the perfect way"], ["t", "it [[was]] a simple trip"], ["w", "[[The]] last real trip"], ["w", "five year[[s]] ago"], ["w", "five hour[[s]]"], ["w", "at [[an]] Airbnb"], ["w", "there in [[the]] evening"], ["w", "was [[a]] filming"], ["w", "some cocktail[[s]]"], ["w", "was [[the]] perfect way"], ["w", "took [[a]] walk"]],
      qs: [["Tell me about the most recent trip you took. Where did you go, and who did you go with? What did you do each day? Tell me everything from the beginning to the end."],
        ["Tell me about a place you stayed at during a trip. Where was it, why were you there, and what did you do there? Tell me the whole story from beginning to end.", "I once stayed at an Airbnb in Goseong with my husband."]] },
    { k: "hua", icon: "⛰", name: "중국 화산 · 북한 음식점", core: 1, card: "d3-o3", use: "해외여행 · 음식 · 식당 · 직장 동료",
      first: "One trip I'll never forget is my trip to Mount Hua in China.", last: "It was a short trip, but it's still one of my favorite memories from China.",
      beats: [["시안에서 일할 때, 시간이 없었음", "was working → barely had any free time"], ["2년 동안 딱 한 번 여행", "went on a trip only once"], ["산보다 북한 음식점이 기억남", "What I remember the most is → ordered"], ["북한말을 써서 동료들이 놀람", "used some North Korean words → were amazed"], ["사실 학교에서 배움", "learned them in Korean class"], ["불고기 = 북한에선 삼겹살, 다들 헷갈림", "got totally confused"]],
      al: ["I barely had any free time", "Funny enough", "got totally confused"],
      mk: [["t", "never forget [[is]] my trip", "현재"], ["t", "I [[was working]]"], ["t", "I barely [[had]]"], ["t", "I [[don't remember]]", "현재"], ["v", "my coworkers [[were]] amazed"], ["v", "people [[call]] pork belly", "현재"], ["t", "It [[was]] a short trip"], ["t", "but [[it's]] still", "현재"], ["w", "[[a]] famous mountain"], ["w", "In two year[[s]]"], ["w", "went on [[a]] trip"], ["w", "remember [[the]] most"], ["w", "different dish[[es]]"], ["w", "[[The]] most interesting word"], ["w", "was [[a]] short trip"], ["w", "favorite memor[[ies]]"]],
      qs: [["Tell me about one travel experience you had that was unforgettable. Start by telling me when this happened, where you were, and who you were with. And then, tell me about all the things that happened that made this experience so unforgettable."],
        ["Tell me about a memorable experience you had while eating something. It could be good or bad. What happened? Why was it so memorable or special? Tell me everything with lots of details.", "The most memorable meal I had was at a North Korean restaurant in China."],
        ["There are times when something out of the ordinary happens while traveling. Tell me about something surprising, unexpected, or unusual that happened during a trip.", "Something funny happened on my trip to Mount Hua in China."]] },
    { k: "siri", icon: "🗣", name: "Siri와 아들", core: 1, card: "d10-t2", use: "기술 문제 · 집 · 아들 · 휴대폰",
      first: "One tech problem I had recently was with Siri.", last: "It was really cute, but it showed me that voice recognition still has a long way to go.",
      beats: [["집에서 Siri로 불·커튼 (현재형)", "I control the lights and curtains"], ["나는 부엌, 아들은 자기 방", "was in the kitchen → was in his room"], ["아들이 '띠리야' 하고 부름", "said"], ["휴대폰이 부엌에 있어서 반응 없음", "nothing happened"], ["방으로 가져갔지만 못 알아들음", "went to his room → tried again → couldn't understand"], ["몰래 눌러 줌, 커튼 닫힘", "secretly tapped → closed → was so happy"]],
      al: ["The other day", "nothing happened", "still has a long way to go"],
      mk: [["t", "recently [[was]] with Siri"], ["t", "I [[control]] the lights", "현재"], ["t", "I [[was]] in the kitchen"], ["t", "my son [[was]] in his room"], ["t", "my phone [[was]] in"], ["t", "Siri [[couldn't understand]]"], ["t", "he [[was]] so happy"], ["t", "It [[was]] really cute"], ["v", "still [[has]] a long way", "현재"], ["w", "control [[the]] lights"], ["w", "Siri [[on]] my phone"], ["w", "[[The]] other day"], ["w", "I was in [[the]] kitchen"], ["w", "But [[the]] problem was"], ["w", "went [[to]] his room"], ["w", "[[a]] long way"]],
      qs: [["Problems often come up because of our dependence on technology. Tell me about a time when you experienced a problem because some piece of technology was not working properly."],
        ["Talk about a special memory you had at home with your family members. Tell me about that experience in detail.", "One of my favorite memories at home is about my son and Siri."]] },
    { k: "app", icon: "💻", name: "AI로 만든 업무 앱", core: 1, card: "d11-n4", use: "인터넷 · 프로젝트 · 업무 · 산업·AI · 자기 계발",
      first: "Last month, I used the internet to research how to build an app for work.", last: "It was a real game changer for me.",
      beats: [["코딩을 못함 (현재형)", "I can't code at all"], ["요즘 바이브 코딩이 유행 (현재형)", "is a big trend"], ["인터넷에서 방법 찾음", "looked up some tips"], ["예전엔 회의 잡기가 번거로웠음", "had to pick a time, book a room, and send an email"], ["한곳에서 되는 앱을 원함", "wanted an app"], ["AI에게 시키고 여러 번 고침", "asked → went back and forth"], ["시간은 걸렸지만 만족", "took a while → was pretty happy"]],
      al: ["It was a real hassle", "went back and forth with it", "how it turned out"],
      mk: [["t", "I [[can't code]]", "현재"], ["t", "[[is]] a big trend", "현재"], ["v", "it [[writes]] the code"], ["t", "I [[had to]] pick"], ["t", "I [[wanted]] an app"], ["v", "that [[does]] it all"], ["t", "I [[was]] pretty happy"], ["t", "Now I [[can]] make", "현재"], ["w", "used [[the]] internet"], ["w", "how to build [[an]] app"], ["w", "is [[a]] big trend"], ["w", "book [[a]] meeting room"], ["w", "out [[an]] email"], ["w", "was [[a]] real hassle"], ["w", "many time[[s]]"], ["w", "the program[[s]] I need"], ["w", "[[on]] my own"]],
      qs: [["Tell me about when you used the internet to get a project done. What was the project about? How did the internet help you do that project?"],
        ["What kinds of efforts have you made to help your career in the past? Why did you do those things and how did they help you?", "To help my career, I learned how to build an app with AI last month."],
        ["Tell me about a project you worked on in the past. What was your role, and how did it turn out?", "The project I remember the most is an app I made for work last month."]] },
    { k: "check", icon: "🩺", name: "건강검진", core: 1, card: "d5-h3", use: "건강 · 건강한 음식 · 병원 · 습관 바꾸기",
      first: "I started eating healthier after a health checkup a couple of years ago.", last: "That experience taught me that we can't just judge our health by how we look, and eating well is really important for our health.",
      beats: [["회사에서 매년 검진 (현재형)", "gives employees a checkup every year"], ["그 전엔 건강하다고 생각", "thought I was healthy"], ["결과가 충격", "were a total shock → told me"], ["증상이 없어서 놀람", "was caught off guard → didn't have any symptoms"], ["탄수화물 줄이고 자연식", "changed → cut back on carbs"], ["1년 뒤 정상", "got my next checkup → were back in the green"]],
      al: ["a total shock", "completely caught off guard", "a huge wake-up call", "back in the green"],
      mk: [["v", "My company [[gives]]", "현재"], ["t", "so I [[get]] one", "현재"], ["t", "I always [[thought]]"], ["t", "I [[wasn't]] overweight"], ["v", "test results [[were]]"], ["t", "me I [[had]] a fatty liver"], ["t", "I [[didn't have]]"], ["v", "my numbers [[were]]"], ["v", "eating well [[is]]", "현재"], ["w", "a couple of year[[s]]"], ["w", "gives employees [[a]] full"], ["w", "[[in]] good shape"], ["w", "were [[a]] total shock"], ["w", "had [[a]] fatty liver"], ["w", "any symptom[[s]]"], ["w", "a lot of thing[[s]]"], ["w", "cut back [[on]] carbs"]],
      qs: [["Have you ever changed a habit or a certain lifestyle for your health? Maybe you started to work out, or started to eat healthy. Tell me about that change you made."],
        ["Tell me how you found out about eating healthy. Describe to me in detail how you started to eat healthy.", "I started to eat healthy because of a health checkup."],
        ["Tell me about a health problem that you or a person close to you had. What did you or the other person do to get over it?", "A couple of years ago, I found out I had a health problem."]] },
    { k: "pizza", icon: "🍕", name: "설날 피자", core: 1, card: "d11-h3", use: "명절 · 어린 시절 · 가족 · 식당·배달",
      first: "I vividly remember a Lunar New Year holiday when I was a kid.", last: "To this day, pizza reminds me of that holiday, so I still really love pizza.",
      beats: [["할머니 댁에 모임", "were all at my grandmother's house"], ["보통은 며칠씩 음식 준비", "would spend days preparing"], ["그해엔 엄마가 요리할 기분이 아님", "wasn't in the mood to cook"], ["대신 배달, 나는 피자", "ordered → let me order pizza"], ["당시 피자는 특별한 음식", "was a really special treat"], ["다 같이 이야기하고 먹음", "could just chat, eat, and spend time together"]],
      al: ["wasn't in the mood to cook", "It turned out to be a massive hit", "To this day"],
      mk: [["t", "I vividly [[remember]]", "현재"], ["t", "when I [[was]] a kid"], ["v", "We [[were]] all"], ["t", "my mom [[wasn't]] in the mood"], ["t", "[[I've never been]]", "현재완료"], ["t", "pizza [[was]] a really"], ["t", "we [[could]] just chat"], ["v", "pizza [[reminds]] me", "현재"], ["t", "I still really [[love]]", "현재"], ["w", "was [[a]] kid"], ["w", "was [[the]] year after"], ["w", "all [[at]] my grandmother's"], ["w", "[[in the]] mood"], ["w", "been [[a]] big fan"], ["w", "was [[a]] really special treat"], ["w", "childhood memor[[ies]]"], ["w", "reminds me [[of]]"]],
      qs: [["Talk about a holiday memory from your childhood. Tell me where you were and what that place looked like. Tell me everything that you remember from that holiday scene."],
        ["Talk about a visit to a friend or a family member from your childhood. Who did you visit and whom did you go with? What do you remember about that visit? What made the visit special?", "I still remember visiting my grandmother's house on Lunar New Year."],
        ["Talk about a time when you prepared for a special occasion using a takeout or delivery service. What kinds of food did you get? Tell me about that experience with lots of details.", "One Lunar New Year, my family ordered delivery food instead of cooking."]] },
    { k: "bp", icon: "🎤", name: "LA 블랙핑크 콘서트", core: 0, card: "d2-mu4", use: "음악 · 공연 · 유명인",
      first: "I'd like to talk about a memorable concert I went to last year in Los Angeles.", last: "It was an unforgettable experience, and I really want to see them again.",
      beats: [["블랙핑크 팬 (현재형)", "I'm a massive fan"], ["한국에선 표 구하기 어려웠음", "was almost impossible → sold out"], ["LA에 갔는데 마침 투어 중", "was visiting my aunt → was on tour"], ["표 두 장, 친구와 감", "managed to get two tickets → went"], ["분위기 최고", "was electric → blew me away"]],
      al: ["I'd been dying to see them", "managed to get two tickets", "blew me away"],
      mk: [["t", "[[I'm]] a massive fan", "현재"], ["t", "[[I'd been]] dying", "과거완료"], ["v", "in Korea [[was]] almost impossible"], ["v", "my family [[was]] visiting"], ["t", "I [[managed to get]]"], ["v", "fans [[was]] the absolute"], ["t", "I really [[want]] to see", "현재"], ["w", "about [[a]] memorable concert"], ["w", "last year [[in]] Los Angeles"], ["w", "I'm [[a]] massive fan"], ["w", "two ticket[[s]]"], ["w", "my best friend[[s]]"], ["w", "along [[with]] thousands"], ["w", "thousands of fan[[s]]"], ["w", "was [[an]] unforgettable"]],
      qs: [["Could you think back to a particularly memorable time when you heard live music? When was it? Where were you? Who were you with? What happened that made that performance so memorable?"]] },
    { k: "park", icon: "🅿️", name: "회사 5부제 주차", core: 0, card: "d14-park", use: "교통 · 회사 · 실수한 경험",
      first: "Yes, I once had a really embarrassing parking problem at my company.", last: "Ever since then, I always double-check the date before I drive to work.",
      beats: [["회사 주차 규칙 (현재형)", "you can't park one day a week"], ["그날은 차로 출근", "had something to do → drove to work"], ["게이트가 안 열림", "pulled up → didn't open"], ["알고 보니 못 대는 날", "finally hit me"], ["옆 유료 주차장, 60달러", "turned around → parked → cost me"]],
      al: ["it finally hit me", "I had no choice but to", "way too expensive"],
      mk: [["v", "My company [[has]]", "현재"], ["v", "It [[depends on]] the"], ["t", "I usually [[take]]", "현재"], ["t", "I [[had]] something"], ["t", "it [[didn't]] open"], ["t", "it still [[didn't]] work"], ["t", "I [[was]] so confused"], ["t", "I [[had no choice but to]]"], ["t", "I always [[double-check]]", "현재"], ["w", "had [[a]] really embarrassing"], ["w", "has [[a]] special parking rule"], ["w", "One day [[a]] week"], ["w", "take [[the]] shuttle bus"], ["w", "up [[to]] the parking gate"], ["w", "After [[a]] while"], ["w", "in [[a]] paid"], ["w", "sixty dollar[[s]]"]],
      qs: [["Have you ever had a problem with parking? What happened, and how did you deal with it?"],
        ["Tell me about a transportation problem that you once had. What did you do to deal with the situation?", "I once had a really embarrassing parking problem at my company."]] },
    { k: "cn", icon: "🧒", name: "첫 해외여행 (중국)", core: 0, card: "d3-o2", use: "해외여행 · 어린 시절",
      first: "My first trip abroad was to China, when I was in first grade.", last: "Looking back, it was a little scary, but it was a really special first trip.",
      beats: [["중국어 학원 단체 여행", "was learning Chinese → went with my academy group"], ["어디나 총 든 군인", "there were soldiers"], ["백화점 에스컬레이터에서 장난", "were goofing around → gave us a scary look"], ["관광지에서 엄마 어딨냐고 물음", "came up to me → asked me"], ["중국 아이인 줄 앎", "thought I was Chinese → were really surprised"]],
      al: ["goofing around", "gave us a really scary look", "came up to me"],
      mk: [["t", "abroad [[was]] to China"], ["t", "I [[was learning]]"], ["t", "China [[wasn't]] as open"], ["t", "as it [[is]] today", "현재"], ["v", "there [[were]] soldiers"], ["v", "My friends and I [[were]] goofing"], ["t", "I [[was]] so scared"], ["t", "my mom [[was]]."], ["v", "They [[were]] really surprised"], ["w", "at [[an]] academy"], ["w", "was [[the]] early 90s"], ["w", "were soldier[[s]]"], ["w", "went to [[a]] department store"], ["w", "[[on]] the escalator"], ["w", "gave us [[a]] really scary"], ["w", "from [[a]] tourist spot"], ["w", "was [[a]] really special first trip"]],
      qs: [["Tell me about your first trip to another country or city. When did you go? Where did you visit? What did you do there? Who did you go with? Tell me about that trip with lots of details."],
        ["Think about another country that you visited when you were young. Describe what that country was like with lots of details. What were your impressions of the place?", "I visited China when I was in first grade."]] }
  ];

  const NEW = [
    /* 14 → 15 짝 */
    ["c01", "cmp", "건물·건축", "Buildings in many cities look very different from the past. How were the buildings in your city when you were young, and how are they now? What are the biggest differences?", "c01b"],
    ["c01b", "op", "건물·건축", "Some people love new buildings, but others want to keep old ones. What do people in your country say about this? What do you think, and why?"],
    ["c02", "cmp", "동네", "Tell me how your neighborhood has changed over the years. What was it like before, and what is it like today?", "c02b"],
    ["c02b", "op", "동네", "What are some things people complain about in their neighborhoods these days? Why do these problems happen, and what can people do about them?"],
    ["c03", "cmp", "국내·해외여행 섞임", "How have people's trips changed over the years, both in your country and overseas? What did people do on trips in the past, and what do they do now?", "c03b"],
    ["c03b", "op", "국내·해외여행 섞임", "Some people prefer to travel in their own country, and others prefer to go abroad. Why do you think that is? Which one do you prefer?"],
    ["c04", "cmp", "학교", "Think about schools when you were a student and schools today. How have classrooms and lessons changed? What is the biggest difference?", "c04b"],
    ["c04b", "op", "학교", "What do parents in your country worry about when it comes to their children's education? Why is this important to them?"],
    ["c05", "cmp", "가게·쇼핑몰", "How have stores and shopping malls in your country changed over the years? What were they like in the past, and what are they like now?", "c05b"],
    ["c05b", "op", "가게·쇼핑몰", "Many small stores are closing because people shop online. How do people in your area feel about this? What is your opinion?"],
    ["c06", "cmp", "아이들 놀이", "Compare how children played when you were young to how they play today. What is different, and what is similar?", "c06b"],
    ["c06b", "op", "아이들 놀이", "Some people say children spend too much time on screens. What do parents in your country think about this? What do you think?"],
    ["c07", "cmp", "독서", "How have people's reading habits changed over the years? How did people read in the past, and how do they read now?", "c07b"],
    ["c07b", "op", "독서", "Do you think reading is still important these days? Give me your reasons and some examples."],
    ["c08", "cmp", "사진", "How has the way people take and keep photos changed? What did people do with photos in the past, and what do they do now?", "c08b"],
    ["c08b", "op", "사진", "These days, many people post their photos online. What are the good points and the bad points of this?"],
    ["c09", "cmp", "공원", "How have parks in your city changed since you were a child? What did people do there before, and what do they do now?", "c09b"],
    ["c09b", "op", "공원", "Why are parks important for people who live in cities? Explain your opinion with some examples."],
    ["c10", "cmp", "결혼식", "Weddings have changed in many countries. What were weddings like in your country in the past, and what are they like today?", "c10b"],
    ["c10b", "op", "결혼식", "Some people think weddings cost too much money. What do people around you say about this? What do you think?"],

    /* 과거 경험 */
    ["p01", "past", "길을 잃은 경험", "Tell me about a time when you got lost or had trouble finding a place. Where were you going, and what did you do?", "", ["cn", "snow"]],
    ["p02", "past", "실수한 경험", "Tell me about a mistake you made because you did not know a rule. What happened, and what did you learn from it?", "", ["park"]],
    ["p03", "past", "오래 기다린 경험", "Tell me about a time when you had to wait for a very long time. Why did you have to wait, and how did you feel?", "", ["snow"]],
    ["p04", "past", "도움받은 경험", "Talk about a time when someone helped you in a difficult situation. What was the problem, and how did that person help you?", "", ["pay"]],
    ["p05", "past", "새로 배운 것", "Tell me about something new you learned recently. Why did you want to learn it, and how did you learn it?", "", ["app"]],
    ["p06", "past", "계획이 바뀐 여행", "Think about a trip in your country or overseas when things did not go as you expected. What happened, and how did it end?", "", ["jebu", "hua"]],
    ["p07", "past", "웃겼던 일", "Tell me about something funny that happened to you or your family. Who was there, and why was it so funny?", "", ["siri", "jebu", "hua"]],
    ["p08", "past", "큰 물건을 산 경험", "Tell me about the last time you bought something expensive. Why did you need it, and how did you choose it?", "", ["wash"]],
    ["p09", "past", "놀란 경험", "Tell me about a time when you heard some surprising news about yourself or your family. What was it, and what did you do after that?", "", ["check"]],
    ["p10", "past", "돈을 많이 쓴 날", "Tell me about a day when you spent more money than you expected. What happened that day?", "", ["park", "wash"]],
    ["p11", "past", "특별한 식사", "Tell me about a special meal you had with other people. Who was there, what did you eat, and why do you still remember it?", "", ["pizza", "hua"]],
    ["p12", "past", "늦은 경험", "Tell me about a time when you were late for something important. Why were you late, and what happened after that?", "", ["snow", "park"]],
    ["p13", "past", "기억에 남는 건물", "Tell me about a building you visited that you still remember. When did you go there, and what did you do inside?", "", ["cn", "hua"]],
    ["p14", "past", "아이와 보낸 하루", "Tell me about a day you spent with a child. Where did you go, and what happened that day?", "", ["jebu", "siri"]],

    /* 현재 묘사·루틴 */
    ["n01", "now", "좋아하는 건물", "Tell me about a building in your city that you like. Where is it, what does it look like, and why do you like it?"],
    ["n02", "now", "우리 동네", "Describe your neighborhood to me. What can you see there, and what do people usually do?"],
    ["n03", "now", "아침 루틴", "What do you do every morning before you start your day? Tell me everything from the moment you wake up."],
    ["n04", "now", "자기 전 루틴", "What do you usually do before you go to bed? Tell me about your evening routine in detail."],
    ["n05", "now", "국내·해외여행 섞임", "What do you usually do when you travel, either in your country or overseas? How is your travel style different from other people's?"],
    ["n06", "now", "자주 가는 가게", "Tell me about a store you go to often. What does it sell, and what do you usually buy there?"],
    ["n07", "now", "직장 동료", "Describe someone you work with. What is this person like, and what do you usually do together?"],
    ["n08", "now", "인기 있는 운동", "What sports or exercise do people in your country enjoy? Where do they do it, and why is it popular?"],
    ["n09", "now", "점심시간", "What do you usually do during your lunch break? Where do you go, and who do you eat with?"],
    ["n10", "now", "아이들 주말", "What do families with young children usually do on weekends in your country? Where do they go, and what do they do there?"]
  ];

  const BASE = [
    { k: "d1-c2", type: "now", icon: "🧹", name: "집안일 루틴", use: "집에서 하루 · 청소 · 집안일",
      al: ["it's all about my son", "that's when I finally do my chores", "take care of the bigger chores", "there's nothing better than"],
      mk: [["t", "I [[leave]] for work"], ["t", "I just [[let]] my robot"], ["v", "Once my son [[falls]] asleep"], ["t", "I finally [[do]] my chores"], ["v", "my husband [[takes]] out the trash"], ["v", "or [[cleans]] the robot vacuum"], ["v", "while the dryer [[is]] running"], ["t", "I [[take care of]] the bigger"], ["w", "[[On]] weekdays"], ["w", "[[In the]] evening"], ["w", "load [[the]] dishwasher"], ["w", "the bigger chore[[s]]"], ["w", "my son's toy[[s]]"], ["w", "prepping meal[[s]]"], ["w", "for [[the]] week"], ["w", "than [[a]] clean house"]] },
    { k: "d1-c3", type: "cmp", icon: "🏠", name: "집 변화", use: "어릴 때 집 vs 지금 집 · 주거 변화",
      al: ["had plenty of space", "make life easy", "much more modern and convenient than before"],
      mk: [["v", "My home [[has changed]] a lot", "현재완료"], ["t", "When I [[was]] younger", "과거"], ["t", "I [[lived]] in a house"], ["t", "it [[didn't have]] many"], ["t", "I [[live]] in an apartment", "현재"], ["v", "My home [[has]] smart devices"], ["v", "so housework [[is]] much easier"], ["v", "homes in Korea [[are]] much"], ["w", "over [[the]] years"], ["w", "in [[a]] small town"], ["w", "many of [[the]] things"], ["w", "in [[an]] apartment"], ["w", "in [[a]] much busier area"], ["w", "smart device[[s]]"], ["w", "[[with]] my phone"], ["w", "kids' café[[s]]"]] },
    { k: "d2-mu2", type: "now", icon: "🎧", name: "음악 듣는 습관", use: "언제 · 어디서 음악을 듣는지",
      al: ["a great way to kill time", "on the move", "in the background", "put me to sleep"],
      mk: [["t", "I often [[listen]] to music"], ["v", "It [[takes]] me about"], ["t", "so I [[get]] bored"], ["v", "Listening to music [[is]] a great"], ["t", "I just [[put on]] the popular"], ["v", "from the music charts [[are]]"], ["t", "because they [[help]] me"], ["w", "listen [[to]] music on my way"], ["w", "[[in]] my car"], ["w", "35 minute[[s]]"], ["w", "is [[a]] great way"], ["w", "[[on]] the move"], ["w", "using [[a]] music streaming app"], ["w", "put on [[the]] popular"], ["w", "[[at]] home"]] },
    { k: "d2-mv14", type: "cmp", icon: "🎬", name: "영화 변화", use: "예전 영화 vs 요즘 영화",
      al: ["pretty poor", "far more impressive", "That being said", "how far Korean movies have come"],
      mk: [["t", "Korean movies [[have changed]] a lot", "현재완료"], ["v", "the computer graphics [[were]] pretty", "과거"], ["v", "the technology [[was]] limited"], ["t", "movies mostly [[relied on]]"], ["t", "Korean movies [[have]] much better", "현재"], ["t", "movies [[have]] bigger"], ["v", "a strong story [[is]] still"], ["w", "over [[the]] years"], ["w", "computer graphic[[s]]"], ["w", "on [[a]] good story"], ["w", "visual effect[[s]]"], ["w", "thanks [[to]] new"], ["w", "bigger budget[[s]]"], ["w", "[[a]] strong story"], ["w", "[[the]] biggest strength"]] },
    { k: "d3-c2", type: "now", icon: "🧳", name: "여행 준비", use: "여행 전에 하는 일 · 챙기는 것",
      al: ["not super particular about", "pick it up on the spot", "half the fun of traveling"],
      mk: [["t", "Before I [[go]] on"], ["t", "I usually [[get]] a few"], ["t", "I [[book]] my flight"], ["t", "I [[care about]] whether"], ["v", "Then [[comes]] packing"], ["t", "I [[don't pack]] a lot"], ["t", "because hotels [[have]]"], ["v", "packing [[doesn't take]] me"], ["w", "go on [[a]] trip"], ["w", "a few thing[[s]]"], ["w", "based [[on]] my itinerary"], ["w", "particular [[about]] hotels"], ["w", "basic amenit[[ies]]"], ["w", "it up [[on the]] spot"], ["w", "a few outfit[[s]]"], ["w", "half [[the]] fun"]] },
    { k: "d4-k3", type: "cmp", icon: "🥐", name: "카페 변화", use: "예전 카페 vs 요즘 카페",
      al: ["health-conscious", "tons of bakery cafés", "way more choices"],
      mk: [["t", "cafés [[have changed]] a lot", "현재완료"], ["v", "most cafés [[were]] small", "과거"], ["t", "People just [[went]] there"], ["v", "there [[are]] a lot of big", "현재"], ["t", "they [[serve]] lots"], ["v", "People [[are]] more health"], ["t", "many cafés [[offer]]"], ["t", "They [[sell]] lots"], ["w", "over [[the]] years"], ["w", "local shop[[s]]"], ["w", "for [[a]] quick coffee"], ["w", "catch up [[with]] friends"], ["w", "lots [[of]] different"], ["w", "food and drink[[s]]"], ["w", "outside [[the]] city"], ["w", "way more choice[[s]]"]] },
    { k: "d4-k2", type: "now", icon: "☕", name: "카페 가는 이유", use: "카페에 가는 이유 · 카페에서 하는 일",
      al: ["Come to think of it", "stay focused", "my go-to spot", "long story short"],
      mk: [["t", "I always [[stop by]]"], ["v", "it [[opens]] super early"], ["t", "I [[start]] my day"], ["t", "I first [[started]] going", "과거"], ["t", "somewhere quiet [[made]] me"], ["t", "so I [[needed]] a little"], ["t", "most people [[use]] cafés", "현재"], ["t", "cafés [[have become]]", "현재완료"], ["w", "[[On]] my way"], ["w", "by [[the]] coffee shop"], ["w", "closest [[to]] my office"], ["w", "with [[a]] cup of coffee"], ["w", "inside [[the]] library"], ["w", "needed [[a]] little"], ["w", "in [[a]] similar way"], ["w", "[[on]] their laptops"], ["w", "become [[an]] everyday part"]] },
    { k: "d7-se3", type: "cmp", icon: "🌦️", name: "날씨 변화", use: "예전 날씨 vs 요즘 날씨 · 지구 온난화",
      al: ["completely unpredictable", "in the blink of an eye", "record-breaking heat waves"],
      mk: [["v", "weather in Korea [[has changed]] a lot", "현재완료"], ["v", "the four seasons [[were]] very", "과거"], ["v", "Spring and fall [[were]] long"], ["v", "the weather [[has become]]", "현재완료"], ["v", "It [[feels]] like", "현재"], ["v", "summers [[are]] getting"], ["t", "I [[used to]] turn on", "과거"], ["t", "now I [[turn]] it on", "현재"], ["v", "the weather [[is]] changing"], ["w", "over [[the]] years"], ["w", "[[the]] four seasons"], ["w", "in [[the]] blink"], ["w", "[[On]] top of that"], ["w", "heat wave[[s]]"], ["w", "turn on [[the]] air conditioner"], ["w", "[[in]] mid-July"], ["w", "Many expert[[s]]"], ["w", "because [[of]] global"]] },
    { k: "d12-fv1", type: "now", icon: "👭", name: "친구 만나면 하는 일", use: "친구 · 가족 집에 가면 하는 일",
      al: ["grab a bite to eat", "laughing our heads off", "pick up right where we left off"],
      mk: [["t", "When I [[visit]] my"], ["t", "we usually [[don't stay]]"], ["v", "[[We're]] all tied up"], ["t", "so we [[don't get]] to see"], ["t", "We [[share]] each other's"], ["t", "things we [[did]] back then", "과거"], ["t", "where we [[left off]]", "과거"], ["v", "it [[doesn't]] really matter"], ["v", "What [[matters]] is"], ["w", "[[at]] their place"], ["w", "grab [[a]] bite"], ["w", "at [[a]] nice restaurant"], ["w", "at [[a]] cozy café"], ["w", "tied up [[with]] hectic"], ["w", "look forward [[to]] our"], ["w", "reminisce [[about]] our"], ["w", "At [[the]] end of"]] },
    { k: "d12-f1", type: "cmp", icon: "🏖️", name: "여가시간 변화", use: "예전 여가 vs 요즘 여가",
      al: ["work-life balance", "pretty much in the same boat", "experiencing new cultures"],
      mk: [["v", "their free time [[has changed]]", "현재완료"], ["t", "people [[have]] more free time", "현재"], ["t", "many people [[worked]]", "과거"], ["t", "they [[didn't have]] much"], ["t", "Most families [[took]]"], ["v", "work-life balance [[is]] more", "현재"], ["t", "many [[choose]] to go"], ["t", "I [[used to]] travel", "과거"], ["t", "I [[prefer]] overseas", "현재"], ["w", "over [[the]] years"], ["w", "[[on]] Saturdays"], ["w", "took short trip[[s]]"], ["w", "visiting mountain[[s]]"], ["w", "have weekend[[s]] off"], ["w", "[[As a]] result"], ["w", "in [[the]] same boat"], ["w", "prefer overseas trip[[s]]"], ["w", "new culture[[s]]"]] },
    { k: "d11-n2", type: "now", icon: "🌐", name: "인터넷 습관", use: "인터넷 · 스마트폰 · 앱",
      al: ["rely heavily on", "on the go", "my go-to platform", "with just a few taps"],
      mk: [["v", "my smartphone [[is]] my main"], ["t", "I [[rely]] heavily"], ["t", "I [[use]] a wide"], ["t", "I [[use]] KakaoTalk"], ["v", "YouTube [[is]] my"], ["t", "I [[spend]] a lot"], ["v", "[[They're]] great"], ["v", "the most [[is]] that"], ["t", "I [[can't live]]"], ["w", "heavily [[on]] it"], ["w", "use [[a]] wide variety"], ["w", "in touch [[with]] family"], ["w", "mobile banking app[[s]]"], ["w", "[[on]] the go"], ["w", "spend [[a]] lot"], ["w", "great [[for]] unwinding"], ["w", "after [[a]] long day"], ["w", "appreciate [[the]] most"]] },
    { k: "d8-b3", type: "cmp", icon: "🏦", name: "은행 변화", use: "어릴 때 은행 vs 요즘 은행",
      al: ["in ages", "in person", "with just a few taps"],
      mk: [["t", "I [[haven't been]] to a", "현재완료"], ["t", "last time I [[visited]] one", "과거"], ["t", "I [[rely]] heavily", "현재"], ["t", "I almost never [[go]]"], ["t", "people [[had to]] go", "과거"], ["t", "most people [[use]] mobile", "현재"], ["v", "change in banking [[is]]"], ["t", "services [[have become]]", "현재완료"], ["t", "they [[used to]] be", "과거"], ["w", "been to [[a]] bank"], ["w", "remember [[the]] last time"], ["w", "heavily [[on]] mobile"], ["w", "go to [[a]] branch"], ["w", "go to [[the]] bank"], ["w", "[[in]] person"], ["w", "open [[an]] account"], ["w", "for [[a]] credit card"], ["w", "a few tap[[s]]"]] },
    { k: "d9-re2", type: "now", icon: "♻️", name: "재활용 방법", use: "내가 재활용하는 방법",
      al: ["make it a point to", "doing my part", "pile up quickly", "takes some effort"],
      mk: [["t", "I [[make]] it a point"], ["t", "I [[take care of]] all"], ["t", "I [[order]] a lot"], ["t", "so boxes [[pile up]]"], ["t", "I [[flatten]] them"], ["v", "Next [[come]] the cans"], ["v", "so that [[takes]] care of"], ["v", "it [[takes]] some effort"], ["v", "it [[feels]] great"], ["w", "make it [[a]] point"], ["w", "for [[the]] environment"], ["w", "all [[the]] cardboard"], ["w", "cardboard box[[es]]"], ["w", "a lot of thing[[s]]"], ["w", "quickly [[at]] my place"], ["w", "I'm [[a]] big fan"], ["w", "empty can[[s]]"], ["w", "have [[a]] food decomposer"]] },
    { k: "d12-t3", type: "cmp", icon: "🚄", name: "교통 변화", use: "어릴 때 교통 vs 요즘 교통",
      al: ["used to take the train", "The downside is that", "spend hours on the road"],
      mk: [["v", "transportation in Korea [[has changed]] a lot", "현재완료"], ["t", "When I [[was]] young", "과거"], ["t", "I [[used to]] take"], ["t", "We [[took]] a regular"], ["t", "the trip [[took]] about"], ["t", "people [[can take]]", "현재"], ["v", "trip only [[takes]] about"], ["v", "It [[saves]] a lot"], ["t", "fares [[have increased]]", "현재완료"], ["w", "over [[the]] years"], ["w", "take [[the]] train"], ["w", "took [[a]] regular"], ["w", "six hour[[s]]"], ["w", "like [[the]] KTX"], ["w", "three hour[[s]]"], ["w", "[[The]] downside"], ["w", "because [[of]] inflation"], ["w", "hours [[on the]] road"]] }
  ];
  BASE.forEach(b => { b.card = b.k; });

  const TENSE = [
    ["now", "아들이 잠들면 저는 빨래를 시작해요. (매일)", "When my son **falls** asleep, I **start** the laundry.", "매일 하는 일 = 현재형. 과거 fell로 새기 쉬운 자리"],
    ["now", "남편이 쓰레기를 버려요. (매일)", "My husband **takes** out the trash.", "주어가 한 명 → -s"],
    ["now", "우리 집에는 방이 세 개 있어요.", "My home **has** three bedrooms.", "my home은 하나 → has"],
    ["now", "아들은 거실에서 놀아요. (평소)", "My son **plays** in the living room.", "한 명 → plays, 거실 안에서 → in"],
    ["now", "저는 평일에 일찍 출근해요.", "I **leave** for work early on weekdays.", "평일마다 = on weekdays"],
    ["now", "그 식당은 항상 양이 많아요.", "The portions **are** always generous.", "portions는 여럿 → are"],
    ["now", "많은 전문가가 운동이 중요하다고 해요.", "Many experts **say** exercise is important.", "many + experts(여럿) → say"],
    ["now", "그런 게 제 생활을 더 편하게 해 줘요.", "That kind of thing **makes** my life easier.", "kind of + thing(하나) → makes"],
    ["now", "로봇청소기가 매일 바닥을 청소해요.", "The robot vacuum **cleans** the floors every day.", "한 대 → cleans"],
    ["now", "저는 보통 주문해서 이틀 동안 나눠 먹어요.", "I usually **order** it and **eat** it for two days.", "usually = 현재형"],
    ["past", "지난달에 세탁기가 고장 났어요.", "Last month, my washing machine **broke** down.", "last month = 과거형"],
    ["past", "콘서트에 갔을 때 정말 신났어요.", "When I **went** to the concert, I **was** so excited.", "when 뒤도 과거형"],
    ["past", "마침내 표 두 장을 구할 수 있었어요.", "Finally, I **was able to** get two tickets.", "지난 일은 can이 아니라 was able to"],
    ["past", "어릴 때 저는 주택에 살았어요.", "When I **was** a kid, I **lived** in a house.", "어릴 때 = 전부 과거형"],
    ["past", "주차장 게이트가 열리지 않았어요.", "The parking gate **didn't open**.", "didn't 뒤는 원래 모양 open"],
    ["past", "남편과 아들이 갑자기 사라졌어요.", "My husband and my son suddenly **disappeared**.", "지난 일 = -ed"],
    ["past", "아들이 모래투성이로 돌아왔어요.", "My son **came** back covered in sand.", "come → came"],
    ["past", "저는 뭘 해야 할지 몰랐어요.", "I **didn't know** what to do.", "감정·생각도 과거형"],
    ["past", "그래서 바로 고객센터에 전화했어요.", "So I **called** customer service right away.", "바로 = right away (뒤에)"],
    ["past", "우리는 한 시간 넘게 기다렸어요.", "We **waited** for over an hour.", "for + 시간"],
    ["past", "몇 달 전에 새 식당에 갔어요.", "A few **months** ago, I **went** to a new restaurant.", "a few + months"],
    ["past", "친구가 대신 계산해 줬어요.", "My friend **covered** the bill for me.", "지난 일 = covered"],
    ["mix", "예전엔 현금을 썼지만, 요즘은 휴대폰으로 내요.", "Back in the day, people **used** cash, but these days, they **pay** with their phones.", "back in the day = 과거 / these days = 현재"],
    ["mix", "예전엔 사계절이 뚜렷했지만, 요즘은 봄과 가을이 짧아요.", "Back in the day, the four seasons **were** clear, but these days, spring and fall **are** short.", "were → are"],
    ["mix", "어릴 때는 동네가 조용했지만, 지금은 붐벼요.", "When I was a kid, my neighborhood **was** quiet, but now it **is** busy.", "was → is"],
    ["mix", "예전엔 은행에 직접 갔지만, 요즘은 앱을 써요.", "In the past, people **went** to the bank, but these days, they **use** apps.", "went → use"],
    ["mix", "예전엔 밖에서 놀았는데, 요즘 아이들은 태블릿을 봐요.", "We **played** outside, but kids today **watch** tablets.", "played → watch"],
    ["mix", "집은 오랜 세월 동안 많이 바뀌었어요.", "Homes **have changed** a lot over the **years**.", "14번 첫 문장. 현재완료는 여기서만, years에 s"],
    ["mix", "저는 보통 셔틀을 타는데, 어제는 운전했어요.", "I usually **take** the shuttle bus, but yesterday I **drove** to work.", "usually = 현재 / yesterday = 과거"],
    ["mix", "보통은 집에서 요리하는데, 지난 주말엔 시켜 먹었어요.", "I usually **cook** at home, but last weekend I **ordered** food.", "usually = 현재 / last weekend = 과거"],
    ["mix", "저는 주말마다 카페에 가요. 지난 주말에도 갔어요.", "I **go** to a café every weekend. I **went** there last weekend, too.", "every = 현재 / last = 과거"],
    ["mix", "그 이야기는 작년 일이지만, 아직도 기억나요.", "It **happened** last year, but I still **remember** it.", "happened → remember"]
  ];

  const LISTEN = [
    ["남편이 아들과 나가 있는 동안, 저는 집안일을 해요.", "While my husband **is out** with my son, I **do** the housework.", "while 뒤에도 동사(is)가 있어야 해요"],
    ["그때는 생활을 편하게 해 주는 게 아무것도 없었어요.", "Back then, there **wasn't** anything that **made** life easier.", "옛날이야기 = wasn't, made 둘 다 과거"],
    ["그건 한국에서 아주 유명해요. (지금도)", "It **is** very famous in Korea.", "지금도 유명 = 현재형 is"],
    ["표를 구하기가 정말 어려웠어요.", "It **was** really hard to **get** tickets.", "to 뒤는 원래 모양 get"],
    ["비행기가 결항됐어요.", "The flight **was canceled**.", "was + canceled"],
    ["자세한 내용을 보내 주실 수 있나요?", "Could you **send** me the **details**?", "could you 뒤는 원래 모양 send"],
    ["할인이 있는지 궁금해요.", "**I'm** wondering if there **are** any discounts.", "I wondering이 아니라 I'm wondering"],
    ["날씨가 훨씬 더 더워졌어요.", "The weather **has become** much hotter.", "is become이 아니라 has become"],
    ["그건 분명히 우리 일상에 영향을 줘요.", "It definitely **affects** our daily **lives**.", "it → affects, 여러 사람의 삶 = lives"],
    ["사람들은 더위를 피하려고 공원이나 호수에 갔어요.", "People **went** to a park or a lake to cool off.", "지난 일은 went 하나로"],
    ["그 뉴스를 보고 정신이 확 들었어요.", "Watching that news **was** a wake-up call.", "지난 일 = was"]
  ];

  const TYPE = {
    now: { name: "묘사·루틴", tense: "now", tn: "현재", frame: [["핵심 한 문장", ""], ["언제 · 어디서 · 누구랑", ""], ["자세한 것 두 개", "Another thing is…"], ["왜 좋은지 한 문장", "So yeah, …"]] },
    past: { name: "경험", tense: "past", tn: "과거", frame: [["무슨 일인지 한 문장", ""], ["언제 · 어디서 · 누구랑", ""], ["일어난 일 순서대로", "At first… / Then… / Suddenly…"], ["어떻게 끝났는지", "In the end, …"], ["느낀 점 한 문장", "Looking back, …"]] },
    cmp: { name: "비교 (14번)", tense: "mix", tn: "과거 → 현재", frame: [["첫 문장", "I think … have changed a lot over the years."], ["예전 3문장 (과거형)", "Back in the day, …"], ["요즘 3문장 (현재형)", "But these days, …"], ["느낀 점 한 문장", "All in all, … than before."]] },
    op: { name: "의견 (15번)", tense: "now", tn: "현재", frame: [["내 생각 한 문장", ""], ["이유 하나 + 예", "For one thing, …"], ["이유 하나 더 + 예", "On top of that, …"], ["마무리 한 문장", "At the end of the day, …"]] }
  };

  /* 질문마다 카드 번호 → CARDS에 올려서 질문 음성(Gemini)·모의테스트·다시 연습에 그대로 쓰기 */
  const ITEMS = {}, cards = [];
  const add = (id, q, tag, x) => { cards.push({ id, tag, src: ["miri"], q, text: "", ko: "", up: [], ul: [], v2origQ: 1 }); ITEMS[id] = Object.assign({ id, q }, x); };
  STORY.forEach(s => s.qs.forEach((x, i) => add(`v3-s-${s.k}-${i + 1}`, x[0], `이야기 · ${s.name}`, { kind: "story", type: "past", name: s.name, story: s.k, first: x[1] || s.first, script: s.card })));
  NEW.forEach(([k, type, name, q, pair, fit]) => add("v3-" + k, q, `낯선 질문 · ${name}`, { kind: "new", type, name, pair: pair ? "v3-" + pair : "", fit: fit || [] }));
  BASE.forEach(b => { ITEMS[b.k] = { id: b.k, kind: "base", type: b.type, name: b.name, script: b.k }; });
  window.V3D = { STORY, NEW, BASE, TENSE, LISTEN, TYPE, ITEMS, NEWIDS: NEW.map(x => "v3-" + x[0]) };

  const _b = V2.build;
  V2.build = function () { const out = _b.apply(this, arguments); out.push({ n: 998, hid: 1, title: "v3 질문", groups: [{ topic: "v3 질문", cards }] }); return out; };
})();
