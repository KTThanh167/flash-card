import { computed, reactive, ref } from "vue";
import { message } from "ant-design-vue";

export const STORAGE_KEY = "chu-hoa-flashcards-v1";
const STARTER_SEED_KEY = "chu-hoa-starter-set-seeded-v1";
const STARTER_SEED_VERSION = "4";

export const STARTER_SET = {
  id: "starter-buoi-1",
  name: "Bài 1: AI 小语, 你好!",
  cards: [
    { id: "starter-buoi-1-card-01", chinese: "你好", pinyin: "nǐ hǎo", meaning: "Xin chào" },
    { id: "starter-buoi-1-card-02", chinese: "大家", pinyin: "dà jiā", meaning: "Mọi người" },
    { id: "starter-buoi-1-card-03", chinese: "好", pinyin: "hǎo", meaning: "Tốt, được" },
    { id: "starter-buoi-1-card-04", chinese: "学生", pinyin: "xué shēng", meaning: "Học sinh" },
    { id: "starter-buoi-1-card-05", chinese: "们", pinyin: "men", meaning: "Số nhiều" },
    { id: "starter-buoi-1-card-06", chinese: "老师", pinyin: "lǎo shī", meaning: "Thầy cô giáo" },
    { id: "starter-buoi-1-card-07", chinese: "您", pinyin: "nín", meaning: "Dùng cho bề trên" },
    { id: "starter-buoi-1-card-08", chinese: "不客气", pinyin: "bú kè qi", meaning: "Đừng khách sáo" },
    { id: "starter-buoi-1-card-09", chinese: "同学", pinyin: "tóng xué", meaning: "Bạn học, bạn cùng lớp" },
    { id: "starter-buoi-1-card-10", chinese: "谢谢", pinyin: "xiè xie", meaning: "Cảm ơn" },
    { id: "starter-buoi-1-card-11", chinese: "你们", pinyin: "nǐ men", meaning: "Các bạn, các anh chị" },
    { id: "starter-buoi-1-card-12", chinese: "再见", pinyin: "zài jiàn", meaning: "Tạm biệt" },
  ],
};

function loadSets() {
  let parsed = [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) throw new Error("Dữ liệu bộ thẻ không hợp lệ.");
      parsed = parsed.filter(
        (set) =>
          set &&
          typeof set.id === "string" &&
          typeof set.name === "string" &&
          Array.isArray(set.cards),
      );
    }

    const seedVersion = localStorage.getItem(STARTER_SEED_KEY);
    if (seedVersion !== STARTER_SEED_VERSION) {
      const starterIndex = parsed.findIndex((set) => set.id === STARTER_SET.id);
      if (seedVersion === null && starterIndex === -1) {
        parsed = [...parsed, { ...STARTER_SET, cards: STARTER_SET.cards.map((card) => ({ ...card })) }];
      } else if (starterIndex !== -1) {
        parsed[starterIndex].name = STARTER_SET.name;
        const meanings = new Map(STARTER_SET.cards.map((card) => [card.id, card.meaning]));
        parsed[starterIndex].cards = parsed[starterIndex].cards.map((card) => ({
          ...card,
          meaning: meanings.get(card?.id) ?? card.meaning,
        }));
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      localStorage.setItem(STARTER_SEED_KEY, STARTER_SEED_VERSION);
    }
  } catch (error) {
    console.error("Không thể đọc dữ liệu flashcard đã lưu.", error);
  }
  return parsed;
}

export const sets = ref(loadSets());
export const writingSummary = ref([]);
export const writingCards = ref([]);

export function isDefaultSet(set) {
  return set.id === STARTER_SET.id;
}

export const orderedSets = computed(() => [
  ...sets.value.filter(isDefaultSet),
  ...sets.value.filter((set) => !isDefaultSet(set)),
]);

export function saveSets() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sets.value));
    return true;
  } catch (error) {
    console.error("Không thể lưu dữ liệu flashcard.", error);
    message.error("Không thể lưu thay đổi. Hãy kiểm tra dung lượng trình duyệt.");
    return false;
  }
}

export function makeId() {
  return crypto.randomUUID();
}

export function getSet(setId) {
  return sets.value.find((set) => set.id === setId) ?? null;
}

export function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}
