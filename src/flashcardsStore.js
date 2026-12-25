import { computed, reactive, ref } from "vue";
import { message } from "ant-design-vue";

export const STORAGE_KEY = "chu-hoa-flashcards-v1";
const STARTER_SEED_KEY = "chu-hoa-starter-set-seeded-v1";
const STARTER_SEED_VERSION = "5";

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

export const STARTER_SET_2 = {
  id: "starter-buoi-2",
  name: "Bài 2: 我叫李文",
  cards: [
    { id: "starter-buoi-2-card-01", chinese: "请问", pinyin: "qǐng wèn", meaning: "Xin hỏi" },
    { id: "starter-buoi-2-card-02", chinese: "你", pinyin: "nǐ", meaning: "Bạn, em..." },
    { id: "starter-buoi-2-card-03", chinese: "叫", pinyin: "jiào", meaning: "Gọi là, tên là" },
    { id: "starter-buoi-2-card-04", chinese: "什么", pinyin: "shén me", meaning: "Gì, cái gì" },
    { id: "starter-buoi-2-card-05", chinese: "名字", pinyin: "míng zi", meaning: "Tên" },
    { id: "starter-buoi-2-card-06", chinese: "我", pinyin: "wǒ", meaning: "Tôi, tớ, mình" },
    { id: "starter-buoi-2-card-07", chinese: "不", pinyin: "bù", meaning: "Không" },
    { id: "starter-buoi-2-card-08", chinese: "是", pinyin: "shì", meaning: "Phải, là" },
    { id: "starter-buoi-2-card-09", chinese: "对不起", pinyin: "duì bu qǐ", meaning: "Xin lỗi" },
    { id: "starter-buoi-2-card-10", chinese: "没关系", pinyin: "méi guān xi", meaning: "Không sao" },
    { id: "starter-buoi-2-card-11", chinese: "没事", pinyin: "méi shì", meaning: "Không sao, không vấn đề" },
    { id: "starter-buoi-2-card-12", chinese: "很", pinyin: "hěn", meaning: "Rất" },
    { id: "starter-buoi-2-card-13", chinese: "高兴", pinyin: "gāo xìng", meaning: "Vui mừng" },
    { id: "starter-buoi-2-card-14", chinese: "认识", pinyin: "rèn shi", meaning: "Quen biết" },
    { id: "starter-buoi-2-card-15", chinese: "也", pinyin: "yě", meaning: "Cũng" },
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
      const starter2Index = parsed.findIndex((set) => set.id === STARTER_SET_2.id);
      if (starter2Index === -1) {
        parsed = [...parsed, { ...STARTER_SET_2, cards: STARTER_SET_2.cards.map((card) => ({ ...card })) }];
      } else {
        parsed[starter2Index].name = STARTER_SET_2.name;
        parsed[starter2Index].cards = STARTER_SET_2.cards.map((card) => ({ ...card }));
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
  return set?.id === STARTER_SET.id || set?.id === STARTER_SET_2.id;
}

export const orderedSets = computed(() => [
  ...sets.value.filter((set) => set.id === STARTER_SET.id),
  ...sets.value.filter((set) => set.id === STARTER_SET_2.id),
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
