const rows = [
  ["vowels", "あいうえお", "アイウエオ", "a i u e o", "아 이 우 에 오"],
  ["k", "かきくけこ", "カキクケコ", "ka ki ku ke ko", "카 키 쿠 케 코"],
  ["s", "さしすせそ", "サシスセソ", "sa shi su se so", "사 시 스 세 소"],
  ["t", "たちつてと", "タチツテト", "ta chi tsu te to", "타 치 츠 테 토"],
  ["n", "なにぬねの", "ナニヌネノ", "na ni nu ne no", "나 니 누 네 노"],
  ["h", "はひふへほ", "ハヒフヘホ", "ha hi fu he ho", "하 히 후 헤 호"],
  ["m", "まみむめも", "マミムメモ", "ma mi mu me mo", "마 미 무 메 모"],
  ["y", "やゆよ", "ヤユヨ", "ya yu yo", "야 유 요"],
  ["r", "らりるれろ", "ラリルレロ", "ra ri ru re ro", "라 리 루 레 로"],
  ["w", "わをん", "ワヲン", "wa wo n", "와 오 ㄴ"]
];

export const scripts = {
  hira: { label: "히라가나", japanese: "ひらがな", sample: "あ", column: 1 },
  kata: { label: "가타카나", japanese: "カタカナ", sample: "ア", column: 2 }
};

export const lessons = Object.fromEntries(Object.entries(scripts).map(([script, { column }]) => {
  const groups = rows.map(([id, hiragana, katakana, roman, hangul]) => {
    const symbols = Array.from([null, hiragana, katakana][column]);
    const readings = roman.split(" ");
    const approximations = hangul.split(" ");
    const title = id === "vowels" ? "모음" : id === "w" ? symbols[0] + "행과 " + symbols[2] : symbols[0] + "행";
    const cards = symbols.map((glyph, index) => ({
      glyph, script, roman: readings[index], hangul: approximations[index]
    }));
    return { id, title, cards };
  });
  return [script, groups];
}));

export const allCards = Object.fromEntries(Object.entries(lessons).map(([script, groups]) =>
  [script, groups.flatMap(group => group.cards)]
));

export const byGlyph = new Map(Object.values(allCards).flat().map(card => [card.glyph, card]));

export function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function makeQuestions(cards, isReview = false) {
  const promptCards = isReview ? cards : [...shuffle(cards), ...shuffle(cards)];
  return promptCards.map((card, index) => {
    const kanaAnswer = isReview ? index % 2 === 1 : index >= cards.length;
    const closeCards = shuffle(cards.filter(other => other.script === card.script && other !== card));
    const remaining = shuffle(allCards[card.script].filter(other => other !== card && !closeCards.includes(other)));
    return { card, kanaAnswer, choices: shuffle([card, ...[...closeCards, ...remaining].slice(0, 3)]) };
  });
}
