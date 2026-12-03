import { allCards, byGlyph, lessons, makeQuestions, scripts } from "./kana.js";

const main = document.querySelector("#main");
const reviewButton = document.querySelector(".review-nav");
const reviewCount = document.querySelector("#review-count");
const notice = document.querySelector("#notice");
const storageKey = "kana-pocket-v1";
let temporaryStorage = false;

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
    return {
      script: Object.hasOwn(scripts, saved.script) ? saved.script : "hira",
      seen: Array.isArray(saved.seen) ? saved.seen.filter(glyph => byGlyph.has(glyph)) : [],
      misses: Array.isArray(saved.misses) ? saved.misses.filter(glyph => byGlyph.has(glyph)) : [],
      completed: Array.isArray(saved.completed) ? saved.completed : []
    };
  } catch {
    return { script: "hira", seen: [], misses: [], completed: [] };
  }
}

const progress = readProgress();
let screen = "home";
let activeLesson;
let cardIndex = 0;
let round;
let currentAudio;
let noticeTimer;

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 3200);
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    if (!temporaryStorage) showNotice("이 브라우저에서 학습 기록을 저장할 수 없어요.");
    temporaryStorage = true;
  }
  reviewCount.textContent = progress.misses.length;
  reviewCount.setAttribute("aria-label", "복습할 문자 " + progress.misses.length + "개");
}

function lessonKey(script, group) {
  return script + "-" + group.id;
}

function isComplete(script, group) {
  return progress.completed.includes(lessonKey(script, group));
}

function nextLesson(script) {
  return lessons[script].find(group => !isComplete(script, group)) || lessons[script][0];
}

function kana(glyph) {
  return '<span class="kana" lang="ja">' + glyph + '</span>';
}

function soundButton(label = "발음 듣기") {
  return '<button class="button audio-button" type="button" data-action="audio"><span class="sound-icon" aria-hidden="true"></span>' + label + '</button>';
}

function meter(value, total, label) {
  return '<progress class="meter" value="' + value + '" max="' + total + '" aria-label="' + label + '"></progress>';
}

function escapeFrom(label = "학습 홈") {
  return '<button type="button" class="button home-button" data-action="home">' + label + '</button>';
}

function renderHome() {
  const script = progress.script;
  const suggested = nextLesson(script);
  const viewed = new Set(progress.seen).size;
  const done = progress.completed.length;
  const seenCount = allCards[script].filter(card => progress.seen.includes(card.glyph)).length;
  const groupShows = suggested.cards.map(card => kana(card.glyph)).join("");

  return `
    <section class="intro" aria-labelledby="home-title">
      <div class="intro-copy">
        <h1 id="home-title" tabindex="-1">히라가나<span class="title-dot">·</span>가타카나</h1>
        <p>문자를 하나씩 읽고, 듣고, 퀴즈로 익혀요.</p>
      </div>
      <div class="flash-illustration" aria-hidden="true">
        <span class="flash-grid"></span>
        <span class="flash-card flash-back kana" lang="ja">ア</span>
        <span class="flash-card flash-front"><span class="kana" lang="ja">あ</span><span class="flash-reading">a</span></span>
        <span class="flash-mark">✦</span>
        <span class="flash-mark flash-mark-small">✦</span>
      </div>
    </section>
    <div class="script-switch" role="group" aria-label="학습할 문자 종류">
      ${Object.entries(scripts).map(([id, info]) => `
        <button type="button" class="script-option ${id}" aria-pressed="${script === id}" data-action="script" data-id="${id}">
          <span class="script-glyph kana" lang="ja" aria-hidden="true">${info.sample}</span>
          <span class="script-text"><strong>${info.label}</strong><span lang="ja" class="kana">${info.japanese}</span></span>
          <span class="script-radio" aria-hidden="true"></span>
        </button>
      `).join("")}
    </div>
    <div class="dashboard">
      <section class="featured panel" aria-labelledby="featured-title">
        <div class="featured-content">
          <span class="featured-label">${done ? "이어서 학습" : "첫 수업"}</span>
          <h2 id="featured-title">${scripts[script].label} ${suggested.title}</h2>
          <div class="featured-glyphs">${groupShows}</div>
        </div>
        <div class="featured-actions">
          <button type="button" class="button primary" data-action="study" data-id="${suggested.id}">카드로 익히기</button>
          <button type="button" class="button secondary" data-action="start-quiz" data-id="${suggested.id}">바로 퀴즈</button>
        </div>
      </section>
      <section class="lessons" aria-labelledby="lessons-title">
        <div class="section-heading">
          <h2 id="lessons-title">문자 익히기</h2><span>${scripts[script].label} 46자</span>
        </div>
        <div class="lesson-grid">
          ${lessons[script].map(group => {
            const complete = isComplete(script, group);
            return `<button type="button" class="lesson-tile" data-action="study" data-id="${group.id}">
              <span class="lesson-name">${group.title}</span>
              <span class="lesson-glyphs kana" lang="ja">${group.cards.map(card => card.glyph).join(" ")}</span>
              <span class="lesson-detail">${complete ? "✓ 퀴즈 완료" : group.cards.length + "자 · " + group.cards.length * 2 + "문제"}</span>
            </button>`;
          }).join("")}
        </div>
      </section>
      <section class="progress-panel panel" aria-labelledby="progress-title">
        <div class="section-heading">
          <h2 id="progress-title">내 학습</h2><span>${viewed} / 92자</span>
        </div>
        <div class="progress-caption"><span>${scripts[script].label} 확인한 문자</span><strong>${seenCount} / 46</strong></div>
        ${meter(seenCount, 46, scripts[script].label + " 문자 확인 진행률")}
        <div class="progress-stats">
          <div><strong>${done}</strong><span>퀴즈를 마친 수업</span></div>
          <div><strong>${progress.misses.length}</strong><span>복습할 문자</span></div>
        </div>
      </section>
    </div>`;
}

function renderLesson() {
  const card = activeLesson.cards[cardIndex];
  const isLast = cardIndex === activeLesson.cards.length - 1;
  const special = { wo: "현대 일본어에서는 보통 ‘오’로 읽어요.", n: "앞뒤 소리에 따라 달라지는 받침 소리예요." };
  return `
    <div class="session">
      <div class="session-top">${escapeFrom()}<span>${scripts[card.script].label} · ${activeLesson.title}</span></div>
      <div class="session-heading">
        <h1 tabindex="-1">문자 카드</h1>
        <span>${cardIndex + 1} / ${activeLesson.cards.length}</span>
      </div>
      ${meter(cardIndex + 1, activeLesson.cards.length, "문자 카드 진행률")}
      <div class="study-card panel">
        <div class="study-glyph kana" lang="ja">${card.glyph}</div>
        <div class="study-romaji">${card.roman}</div>
        <p class="study-hangul">한글 근사음 <strong>${card.hangul}</strong></p>
        ${soundButton()}
        ${special[card.roman] ? '<p class="kana-note">' + special[card.roman] + '</p>' : ""}
      </div>
      <div class="card-selector" role="group" aria-label="문자 카드 선택">
        ${activeLesson.cards.map((entry, index) => `
          <button type="button" class="mini-card kana" lang="ja" aria-pressed="${index === cardIndex}" aria-label="${entry.glyph} · ${entry.roman}" data-action="jump" data-id="${index}">${entry.glyph}</button>
        `).join("")}
      </div>
      <div class="session-actions">
        <button class="button secondary" type="button" data-action="previous" ${cardIndex === 0 ? "disabled" : ""}>이전</button>
        <button class="button primary" type="button" data-action="${isLast ? "start-quiz" : "next-card"}" data-id="${activeLesson.id}">${isLast ? "퀴즈 시작" : "다음 문자"}</button>
      </div>
    </div>`;
}

function renderQuiz() {
  const question = round.questions[round.index];
  const { card, kanaAnswer, choices } = question;
  const title = kanaAnswer ? "이 로마자 표기에 맞는 문자는?" : "이 문자는 어떻게 읽을까요?";
  const response = round.selected;
  return `
    <div class="session quiz">
      <div class="session-top">${escapeFrom()}<span>${round.isReview ? "오답 복습" : scripts[card.script].label + " · " + activeLesson.title}</span></div>
      <div class="session-heading">
        <h1 tabindex="-1">${round.isReview ? "복습 퀴즈" : "반복 퀴즈"}</h1>
        <span>${round.index + 1} / ${round.questions.length}</span>
      </div>
      ${meter(round.index + Number(Boolean(response)), round.questions.length, "퀴즈 진행률")}
      <div class="quiz-prompt">
        <h2>${round.isReview && kanaAnswer ? scripts[card.script].label + "에서 " + title : title}</h2>
        <div class="prompt-value ${kanaAnswer ? "roman" : "kana"}" ${kanaAnswer ? "" : 'lang="ja"'}>${kanaAnswer ? card.roman : card.glyph}</div>
      </div>
      <div class="answer-grid" role="group" aria-label="답안 선택">
        ${choices.map((choice, index) => {
          const correct = response && choice === card;
          const wrong = response === choice && choice !== card;
          const style = correct ? " correct" : wrong ? " wrong" : "";
          return `<button class="answer${style}" type="button" data-action="answer" data-id="${index}" ${response ? 'aria-disabled="true"' : ""}>
            <span class="answer-key" aria-hidden="true">${correct ? "✓" : wrong ? "×" : index + 1}</span>
            ${kanaAnswer ? kana(choice.glyph) : '<span>' + choice.roman + '</span>'}
            ${correct ? '<span class="sr-only">정답</span>' : wrong ? '<span class="sr-only">오답</span>' : ""}
          </button>`;
        }).join("")}
      </div>
      ${response ? `
        <div class="feedback ${response === card ? "correct" : "wrong"}">
          <div role="status"><strong>${response === card ? "정답이에요!" : "오답으로 저장했어요."}</strong><span>${kana(card.glyph)} <strong>${card.roman}</strong></span></div>
          ${soundButton()}
        </div>
        <button class="button primary continue" type="button" data-action="next-question">${round.index === round.questions.length - 1 ? "결과 보기" : "다음 문제"}</button>
      ` : ""}
    </div>`;
}

function renderReview() {
  const misses = progress.misses.map(glyph => byGlyph.get(glyph));
  return `
    <div class="session">
      <div class="session-top">${escapeFrom()}</div>
      <div class="session-heading"><h1 tabindex="-1">오답 복습</h1><span>${misses.length}자</span></div>
      <div class="review-panel panel">
        ${misses.length ? `
          <h2>다시 익힐 문자</h2>
          <p>복습 퀴즈에서 맞힌 문자는 목록에서 빠져요.</p>
          <div class="review-items">${misses.map(card => `
            <button type="button" class="review-item" data-action="audio" data-id="${card.glyph}" aria-label="${card.glyph} · ${card.roman} 발음 듣기">
              ${kana(card.glyph)}<span>${card.roman}</span><span class="sound-icon" aria-hidden="true"></span>
            </button>
          `).join("")}</div>
          <button class="button primary continue" type="button" data-action="review-quiz">복습 퀴즈 시작 · ${Math.min(10, misses.length)}문제</button>
        ` : `
          <div class="empty-mark" aria-hidden="true">✓</div>
          <h2>복습할 문자가 없어요</h2>
          <p>퀴즈에서 틀린 문자가 여기에 모여요.</p>
          ${escapeFrom("문자 익히기")}
        `}
      </div>
    </div>`;
}

function renderResults() {
  const title = round.isReview ? "복습을 마쳤어요" : "퀴즈를 마쳤어요";
  const remaining = progress.misses.length;
  return `
    <div class="session">
      <div class="session-top">${escapeFrom()}</div>
      <section class="result-panel panel">
        <span class="empty-mark" aria-hidden="true">✓</span>
        <h1 tabindex="-1">${title}</h1>
        <p class="score"><strong>${round.correct}</strong><span> / ${round.questions.length}</span></p>
        <p>${round.isReview ? "남은 복습 문자 " + remaining + "자" : "정답 수"}${!round.isReview && remaining ? " · 복습할 문자 " + remaining + "자" : ""}</p>
        <div class="result-actions">
          ${remaining ? '<button class="button primary" type="button" data-action="review">오답 복습</button>' : '<button class="button primary" type="button" data-action="home">문자 익히기</button>'}
          ${round.isReview ? "" : '<button class="button secondary" type="button" data-action="start-quiz" data-id="' + activeLesson.id + '">퀴즈 다시 풀기</button>'}
        </div>
      </section>
    </div>`;
}

const renderers = {
  home: renderHome, lesson: renderLesson, quiz: renderQuiz, review: renderReview, results: renderResults
};

function render({ focus = "" } = {}) {
  main.classList.toggle("session-main", screen !== "home");
  main.dataset.screen = screen;
  main.innerHTML = renderers[screen]();
  reviewButton.classList.toggle("selected-nav", screen === "review" || (screen === "quiz" && round.isReview));
  if (focus) main.querySelector(focus)?.focus({ preventScroll: true });
}

function navigate(to) {
  stopAudio();
  screen = to;
  render({ focus: "h1" });
  window.scrollTo(0, 0);
}

function markSeen(card) {
  if (!progress.seen.includes(card.glyph)) progress.seen.push(card.glyph);
  save();
}

function study(id) {
  activeLesson = lessons[progress.script].find(group => group.id === id);
  cardIndex = 0;
  markSeen(activeLesson.cards[cardIndex]);
  navigate("lesson");
}

function jump(index, focusAction) {
  stopAudio();
  cardIndex = index;
  markSeen(activeLesson.cards[index]);
  render({ focus: focusAction });
}

function startQuiz(id, isReview = false) {
  if (isReview) {
    const reviewCards = [...new Set(progress.misses)].slice(0, 10).map(glyph => byGlyph.get(glyph));
    if (!reviewCards.length) return;
    round = { questions: makeQuestions(reviewCards, true), isReview, index: 0, selected: null, correct: 0 };
  } else {
    activeLesson = lessons[progress.script].find(group => group.id === id);
    round = { questions: makeQuestions(activeLesson.cards), isReview, index: 0, selected: null, correct: 0 };
  }
  navigate("quiz");
}

function choose(index) {
  if (round.selected) return;
  const question = round.questions[round.index];
  const choice = question.choices[index];
  if (!choice) return;
  round.selected = choice;
  const { glyph } = question.card;
  if (choice === question.card) {
    round.correct++;
    if (round.isReview) progress.misses = progress.misses.filter(miss => miss !== glyph);
  } else if (!progress.misses.includes(glyph)) {
    progress.misses.push(glyph);
  }
  save();
  render({ focus: '[data-action="next-question"]' });
  main.querySelector(".continue").scrollIntoView({ block: "nearest" });
}

function advanceQuiz() {
  if (!round.selected) return;
  if (round.index + 1 === round.questions.length) {
    if (!round.isReview && !isComplete(progress.script, activeLesson)) {
      progress.completed.push(lessonKey(progress.script, activeLesson));
      save();
    }
    navigate("results");
    return;
  }
  round.index++;
  round.selected = null;
  navigate("quiz");
}

function stopAudio() {
  if (!currentAudio) return;
  const { player, button } = currentAudio;
  player.pause();
  button.removeAttribute("data-playing");
  currentAudio = undefined;
}

function play(card, button) {
  stopAudio();
  const player = new Audio("./audio/" + card.roman + ".mp3");
  const playback = { player, button };
  currentAudio = playback;
  button.dataset.playing = "";
  player.addEventListener("ended", () => {
    if (currentAudio === playback) stopAudio();
  }, { once: true });
  player.play().catch(() => {
    if (currentAudio !== playback) return;
    stopAudio();
    showNotice("발음을 재생할 수 없어요. 다시 눌러 주세요.");
  });
}

const actions = {
  home: () => navigate("home"),
  review: () => navigate("review"),
  script(id) {
    progress.script = id;
    save();
    render({ focus: '[data-action="script"][data-id="' + id + '"]' });
  },
  study,
  jump: id => jump(Number(id), '.mini-card[data-id="' + id + '"]'),
  previous: () => jump(cardIndex - 1, cardIndex === 1 ? ".mini-card[aria-pressed=true]" : '[data-action="previous"]'),
  "next-card": () => jump(cardIndex + 1, ".session-actions .primary"),
  "start-quiz": id => startQuiz(id),
  "review-quiz": () => startQuiz(null, true),
  answer: id => choose(Number(id)),
  "next-question": advanceQuiz,
  audio(id, button) {
    const card = id ? byGlyph.get(id) : screen === "lesson"
      ? activeLesson.cards[cardIndex]
      : round.questions[round.index].card;
    play(card, button);
  }
};

document.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (button && !button.disabled) actions[button.dataset.action](button.dataset.id, button);
});

save();
render();
