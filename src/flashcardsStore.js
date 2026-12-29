import { computed, reactive, ref } from "vue";
import { message } from "ant-design-vue";

export const STORAGE_KEY = "chu-hoa-flashcards-v1";
const STARTER_SEED_KEY = "chu-hoa-starter-set-seeded-v1";
const STARTER_SEED_VERSION = "7";
const WRITING_PROGRESS_SESSION_KEY = "chu-hoa-writing-progress-v1";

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

export const STARTER_SET_3 = {
  id: "starter-buoi-3",
  name: "Bài 3: 我是中国人",
  cards: [
    { id: "starter-buoi-3-card-01", chinese: "人", pinyin: "rén", meaning: "Người" },
    { id: "starter-buoi-3-card-02", chinese: "的", pinyin: "de", meaning: "Của" },
    { id: "starter-buoi-3-card-03", chinese: "太", pinyin: "tài", meaning: "Quá, lắm" },
    { id: "starter-buoi-3-card-04", chinese: "我们", pinyin: "wǒ men", meaning: "Chúng tôi, chúng ta" },
    { id: "starter-buoi-3-card-05", chinese: "中文", pinyin: "zhōng wén", meaning: "Tiếng Trung, tiếng Hoa" },
    { id: "starter-buoi-3-card-06", chinese: "汉语", pinyin: "hàn yǔ", meaning: "Tiếng Trung, tiếng Hán" },
    { id: "starter-buoi-3-card-07", chinese: "这", pinyin: "zhè", meaning: "Đây, này" },
    { id: "starter-buoi-3-card-08", chinese: "谁", pinyin: "shéi", meaning: "Ai" },
    { id: "starter-buoi-3-card-09", chinese: "女朋友", pinyin: "nǚ péng you", meaning: "Bạn gái" },
    { id: "starter-buoi-3-card-10", chinese: "哪儿", pinyin: "nǎr", meaning: "Ở đâu, nào" },
    { id: "starter-buoi-3-card-11", chinese: "国", pinyin: "guó", meaning: "Quốc gia" },
    { id: "starter-buoi-3-card-12", chinese: "她", pinyin: "tā", meaning: "Cô ấy" },
    { id: "starter-buoi-3-card-13", chinese: "他", pinyin: "tā", meaning: "Anh ấy" },
    { id: "starter-buoi-3-card-14", chinese: "喂", pinyin: "wéi", meaning: "A lô" },
    { id: "starter-buoi-3-card-15", chinese: "姐姐", pinyin: "jiě jie", meaning: "Chị gái" },
    { id: "starter-buoi-3-card-16", chinese: "工作", pinyin: "gōng zuò", meaning: "Công việc" },
    { id: "starter-buoi-3-card-17", chinese: "还", pinyin: "hái", meaning: "Vẫn, còn" },
    { id: "starter-buoi-3-card-18", chinese: "忙", pinyin: "máng", meaning: "Bận" },
    { id: "starter-buoi-3-card-19", chinese: "吗", pinyin: "ma", meaning: "Trợ từ nghi vấn (phải không?)" },
    { id: "starter-buoi-3-card-20", chinese: "对", pinyin: "duì", meaning: "Đúng" },
    { id: "starter-buoi-3-card-21", chinese: "想", pinyin: "xiǎng", meaning: "Muốn, nhớ" },
  ],
};

export const DEFAULT_SETS = [STARTER_SET, STARTER_SET_2, STARTER_SET_3];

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
      for (const defaultSet of DEFAULT_SETS) {
        const defaultIndex = parsed.findIndex((set) => set.id === defaultSet.id);
        if (defaultIndex === -1) {
          parsed.push({
            ...defaultSet,
            cards: defaultSet.cards.map((card) => ({ ...card })),
          });
        } else {
          parsed[defaultIndex].name = defaultSet.name;
          parsed[defaultIndex].cards = defaultSet.cards.map((card) => ({ ...card }));
        }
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
  return DEFAULT_SETS.some((defaultSet) => defaultSet.id === set?.id);
}

export const orderedSets = computed(() => [
  ...DEFAULT_SETS.map((defaultSet) =>
    sets.value.find((set) => set.id === defaultSet.id),
  ).filter(Boolean),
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

function readWritingProgressRecords() {
  const stored = sessionStorage.getItem(WRITING_PROGRESS_SESSION_KEY);
  if (!stored) return {};
  const records = JSON.parse(stored);
  if (!records || typeof records !== "object" || Array.isArray(records)) {
    throw new Error("Dữ liệu tiến độ luyện viết không hợp lệ.");
  }
  return records;
}

export function loadWritingProgress(mode, setId) {
  try {
    const progress = readWritingProgressRecords()[`${mode}:${setId}`];
    if (!progress) return null;
    if (
      !Array.isArray(progress.cardIds) ||
      !progress.cardIds.every((id) => typeof id === "string") ||
      !Number.isInteger(progress.index) ||
      progress.index < 0
    ) {
      throw new Error("Dữ liệu tiến độ luyện viết không hợp lệ.");
    }
    return progress;
  } catch (error) {
    console.error("Không thể khôi phục tiến độ luyện viết.", error);
    message.warning("Không thể khôi phục tiến độ trong tab này.");
    return null;
  }
}

export function saveWritingProgress(mode, setId, progress) {
  try {
    const records = readWritingProgressRecords();
    records[`${mode}:${setId}`] = progress;
    sessionStorage.setItem(WRITING_PROGRESS_SESSION_KEY, JSON.stringify(records));
    return true;
  } catch (error) {
    console.error("Không thể lưu tiến độ luyện viết.", error);
    message.error("Không thể lưu tiến độ trong tab này.");
    return false;
  }
}

export function cardsFromWritingProgress(set, progress) {
  if (!set) return [];
  const cardsById = new Map(set.cards.map((card) => [card.id, card]));
  const savedCards = progress
    ? progress.cardIds.map((cardId) => cardsById.get(cardId)).filter(Boolean)
    : [];
  const savedIds = new Set(savedCards.map((card) => card.id));
  return [
    ...savedCards,
    ...set.cards.filter((card) => !savedIds.has(card.id)),
  ];
}

export function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}
