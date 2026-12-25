<script setup>
import { computed, nextTick, reactive, ref } from "vue";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  BookOutlined,
  CheckOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  PushpinFilled,
  SwapOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";

const STORAGE_KEY = "chu-hoa-flashcards-v1";
const STARTER_SEED_KEY = "chu-hoa-starter-set-seeded-v1";
const STARTER_SEED_VERSION = "4";
const ACTIVE_SET_SESSION_KEY = "chu-hoa-active-set-v1";
const STARTER_SET = {
  id: "starter-buoi-1",
  name: "Bài 1: AI 小语, 你好!",
  cards: [
    {
      id: "starter-buoi-1-card-01",
      chinese: "你好",
      pinyin: "nǐ hǎo",
      meaning: "Xin chào",
    },
    {
      id: "starter-buoi-1-card-02",
      chinese: "大家",
      pinyin: "dà jiā",
      meaning: "Mọi người",
    },
    {
      id: "starter-buoi-1-card-03",
      chinese: "好",
      pinyin: "hǎo",
      meaning: "Tốt, được",
    },
    {
      id: "starter-buoi-1-card-04",
      chinese: "学生",
      pinyin: "xué shēng",
      meaning: "Học sinh",
    },
    {
      id: "starter-buoi-1-card-05",
      chinese: "们",
      pinyin: "men",
      meaning: "Số nhiều",
    },
    {
      id: "starter-buoi-1-card-06",
      chinese: "老师",
      pinyin: "lǎo shī",
      meaning: "Thầy cô giáo",
    },
    {
      id: "starter-buoi-1-card-07",
      chinese: "您",
      pinyin: "nín",
      meaning: "Dùng cho bề trên",
    },
    {
      id: "starter-buoi-1-card-08",
      chinese: "不客气",
      pinyin: "bú kè qi",
      meaning: "Đừng khách sáo",
    },
    {
      id: "starter-buoi-1-card-09",
      chinese: "同学",
      pinyin: "tóng xué",
      meaning: "Bạn học, bạn cùng lớp",
    },
    {
      id: "starter-buoi-1-card-10",
      chinese: "谢谢",
      pinyin: "xiè xie",
      meaning: "Cảm ơn",
    },
    {
      id: "starter-buoi-1-card-11",
      chinese: "你们",
      pinyin: "nǐ men",
      meaning: "Các bạn, các anh chị",
    },
    {
      id: "starter-buoi-1-card-12",
      chinese: "再见",
      pinyin: "zài jiàn",
      meaning: "Tạm biệt",
    },
  ],
};

function loadSets() {
  let stored;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.error("Không thể đọc dữ liệu flashcard đã lưu.", error);
    return [];
  }

  let parsed = [];
  if (stored) {
    try {
      parsed = JSON.parse(stored);
      if (!Array.isArray(parsed))
        throw new Error("Dữ liệu bộ thẻ không hợp lệ.");
      parsed = parsed.filter(
        (set) =>
          set &&
          typeof set.id === "string" &&
          typeof set.name === "string" &&
          Array.isArray(set.cards),
      );
    } catch (error) {
      console.error("Không thể đọc dữ liệu flashcard đã lưu.", error);
      return [];
    }
  }

  try {
    const seedVersion = localStorage.getItem(STARTER_SEED_KEY);
    if (seedVersion === STARTER_SEED_VERSION) return parsed;

    let initialized = parsed;
    const starterSetIndex = initialized.findIndex(
      (set) => set.id === STARTER_SET.id,
    );

    if (seedVersion === null && starterSetIndex === -1) {
      initialized = [
        ...initialized,
        {
          ...STARTER_SET,
          cards: STARTER_SET.cards.map((card) => ({ ...card })),
        },
      ];
    } else if (starterSetIndex !== -1) {
      const currentStarterSet = initialized[starterSetIndex];
      currentStarterSet.name = STARTER_SET.name;
      const meaningsById = new Map(
        STARTER_SET.cards.map((card) => [card.id, card.meaning]),
      );
      currentStarterSet.cards = currentStarterSet.cards.map((card) => {
        const meaning = meaningsById.get(card?.id);
        return meaning ? { ...card, meaning } : card;
      });
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialized));
    localStorage.setItem(STARTER_SEED_KEY, STARTER_SEED_VERSION);
    return initialized;
  } catch (error) {
    console.error("Không thể khởi tạo bộ thẻ mẫu trong bộ nhớ trình duyệt.", error);
    message.error(
      "Không thể cập nhật bộ mặc định. Hãy kiểm tra dung lượng hoặc quyền lưu trữ của trình duyệt.",
    );
    return parsed;
  }
}

function loadRememberedSetId(availableSets) {
  try {
    const rememberedSetId = sessionStorage.getItem(ACTIVE_SET_SESSION_KEY);
    if (availableSets.some((set) => set.id === rememberedSetId)) {
      return rememberedSetId;
    }
    if (rememberedSetId) sessionStorage.removeItem(ACTIVE_SET_SESSION_KEY);
  } catch (error) {
    console.error("Không thể khôi phục bộ thẻ đang mở.", error);
    message.warning("Không thể khôi phục bộ đang mở trong tab này.");
  }
  return null;
}

function isDefaultSet(set) {
  return set.id === STARTER_SET.id;
}

const sets = ref(loadSets());
const activeSetId = ref(loadRememberedSetId(sets.value));
const screen = ref(activeSetId.value ? "detail" : "home");
const studyCards = ref([]);
const studyIndex = ref(0);
const showingMeaning = ref(false);
const writingCards = ref([]);
const writingIndex = ref(0);
const writingStarted = ref(false);
const writingResult = ref(null);
const writingSummary = ref([]);
const writingCanvas = ref(null);
const isDrawing = ref(false);
const isErasing = ref(false);
let drawingContext = null;
let lastCanvasPoint = null;
const setModalOpen = ref(false);
const cardModalOpen = ref(false);
const editingSetId = ref(null);
const setForm = reactive({ name: "" });
const cardForm = reactive({ chinese: "", pinyin: "", meaning: "" });
const primaryButtonClass =
  "!inline-flex !h-[46px] !items-center !justify-center !gap-2.5 !rounded-[10px] !border-[#7657d7] !bg-[#7657d7] !px-[19px] !text-[13px] !font-semibold !text-white !shadow-[0_7px_16px_rgba(118,87,215,.17)] transition-transform duration-200 hover:-translate-y-px hover:!border-[#6142c5] hover:!bg-[#6142c5]";
const outlineButtonClass =
  "!inline-flex !h-[42px] !items-center !justify-center !gap-2 !rounded-[10px] !border-[#e8e5de] !bg-[#fffefa] !px-4 !text-[13px] !font-semibold !text-[#55534e] !shadow-none hover:!border-[#d7cdf8] hover:!text-[#7657d7]";
const iconButtonClass =
  "!grid !h-[30px] !min-w-[30px] !place-items-center !rounded-lg !border-0 !bg-transparent !p-0 !text-[#9c9992] hover:!bg-[#f3f1ed] hover:!text-[#242323]";

const activeSet = computed(
  () => sets.value.find((set) => set.id === activeSetId.value) ?? null,
);
const orderedSets = computed(() => [
  ...sets.value.filter(isDefaultSet),
  ...sets.value.filter((set) => !isDefaultSet(set)),
]);
const currentStudyCard = computed(
  () => studyCards.value[studyIndex.value] ?? null,
);
const currentWritingCard = computed(
  () => writingCards.value[writingIndex.value] ?? null,
);
const progress = computed(() =>
  studyCards.value.length
    ? Math.round((studyIndex.value / studyCards.value.length) * 100)
    : 0,
);

function saveSets() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sets.value));
    return true;
  } catch (error) {
    console.error("Không thể lưu dữ liệu flashcard.", error);
    message.error(
      "Không thể lưu thay đổi. Hãy kiểm tra dung lượng trình duyệt.",
    );
    return false;
  }
}

function makeId() {
  return crypto.randomUUID();
}

function openCreateSet() {
  editingSetId.value = null;
  setForm.name = "";
  setModalOpen.value = true;
}

function openRenameSet(set) {
  if (set.id === STARTER_SET.id) {
    message.info("Bộ mặc định là bộ mẫu và không thể chỉnh sửa.");
    return;
  }
  editingSetId.value = set.id;
  setForm.name = set.name;
  setModalOpen.value = true;
}

function submitSet() {
  const name = setForm.name.trim();
  if (!name) return;

  if (editingSetId.value) {
    if (editingSetId.value === STARTER_SET.id) return;
    const set = sets.value.find((item) => item.id === editingSetId.value);
    if (set) set.name = name;
  } else {
    sets.value.push({ id: makeId(), name, cards: [] });
  }

  if (saveSets()) {
    setModalOpen.value = false;
    message.success(
      editingSetId.value ? "Đã đổi tên bộ thẻ." : "Đã tạo bộ thẻ mới.",
    );
  }
}

function openSet(set) {
  try {
    sessionStorage.setItem(ACTIVE_SET_SESSION_KEY, set.id);
  } catch (error) {
    console.error("Không thể ghi nhớ bộ thẻ đang mở.", error);
    message.warning("Không thể ghi nhớ bộ đang mở khi tải lại trang.");
  }
  activeSetId.value = set.id;
  screen.value = "detail";
}

function openNewCard() {
  if (activeSetId.value === STARTER_SET.id) {
    message.info("Bộ mặc định là bộ mẫu và không thể chỉnh sửa.");
    return;
  }
  cardForm.chinese = "";
  cardForm.pinyin = "";
  cardForm.meaning = "";
  cardModalOpen.value = true;
}

function submitCard() {
  if (
    !activeSet.value ||
    activeSet.value.id === STARTER_SET.id
  ) {
    return;
  }
  const card = {
    id: makeId(),
    chinese: cardForm.chinese.trim(),
    pinyin: cardForm.pinyin.trim(),
    meaning: cardForm.meaning.trim(),
  };
  if (Object.values(card).some((value) => !value)) return;
  activeSet.value.cards.push(card);

  if (saveSets()) {
    cardModalOpen.value = false;
    message.success("Đã thêm thẻ vào bộ từ vựng.");
  }
}

function deleteSet(setId) {
  if (setId === STARTER_SET.id) {
    message.info("Bộ mặc định là bộ mẫu và không thể xóa.");
    return;
  }
  sets.value = sets.value.filter((set) => set.id !== setId);
  if (saveSets()) message.success("Đã xóa bộ thẻ.");
}

function deleteCard(cardId) {
  if (
    !activeSet.value ||
    activeSet.value.id === STARTER_SET.id
  ) {
    return;
  }
  activeSet.value.cards = activeSet.value.cards.filter(
    (card) => card.id !== cardId,
  );
  if (saveSets()) message.success("Đã xóa thẻ.");
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function startStudy() {
  if (!activeSet.value?.cards.length) return;
  studyCards.value = shuffle(activeSet.value.cards);
  studyIndex.value = 0;
  showingMeaning.value = false;
  screen.value = "study";
}

function startWriting() {
  if (!activeSet.value?.cards.length) return;
  writingCards.value = shuffle(activeSet.value.cards);
  writingIndex.value = 0;
  writingStarted.value = false;
  writingResult.value = null;
  writingSummary.value = [];
  screen.value = "writing";
}

async function openWritingCanvas() {
  writingStarted.value = true;
  writingResult.value = null;
  isErasing.value = false;
  await nextTick();

  const canvas = writingCanvas.value;
  if (!canvas) return;
  canvas.width = 800;
  canvas.height = 400;
  drawingContext = canvas.getContext("2d");
  clearWritingCanvas();
}

function clearWritingCanvas() {
  if (!drawingContext) return;
  const canvas = writingCanvas.value;
  if (!canvas) return;
  isErasing.value = false;

  drawingContext.fillStyle = "#fffefa";
  drawingContext.fillRect(0, 0, canvas.width, canvas.height);
  drawingContext.strokeStyle = "#e8dff5";
  drawingContext.lineWidth = 2;
  drawingContext.setLineDash([10, 8]);

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  drawingContext.beginPath();
  drawingContext.moveTo(centerX, 0);
  drawingContext.lineTo(centerX, canvas.height);
  drawingContext.moveTo(0, centerY);
  drawingContext.lineTo(canvas.width, centerY);
  drawingContext.stroke();
  drawingContext.setLineDash([]);
}

function getCanvasPoint(event) {
  const canvas = writingCanvas.value;
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function beginDrawing(event) {
  if (!drawingContext) return;
  isDrawing.value = true;
  event.currentTarget.setPointerCapture?.(event.pointerId);
  lastCanvasPoint = getCanvasPoint(event);
}

function drawOnCanvas(event) {
  if (!isDrawing.value || !drawingContext) return;
  const point = getCanvasPoint(event);
  drawingContext.beginPath();
  drawingContext.moveTo(lastCanvasPoint.x, lastCanvasPoint.y);
  drawingContext.lineTo(point.x, point.y);

  if (isErasing.value) {
    drawingContext.globalCompositeOperation = "source-over";
    drawingContext.strokeStyle = "#fffefa";
    drawingContext.lineWidth = 38;
  } else {
    drawingContext.globalCompositeOperation = "source-over";
    drawingContext.strokeStyle = "#242323";
    drawingContext.lineWidth = 12;
  }

  drawingContext.lineCap = "round";
  drawingContext.lineJoin = "round";
  drawingContext.stroke();
  drawingContext.globalCompositeOperation = "source-over";
  lastCanvasPoint = point;
}

function toggleWritingEraser() {
  isErasing.value = !isErasing.value;
}

function endDrawing(event) {
  if (!isDrawing.value) return;
  isDrawing.value = false;
  event.currentTarget.releasePointerCapture?.(event.pointerId);
  lastCanvasPoint = null;
}

function createCorrectWritingImage(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 400;
  const context = canvas.getContext("2d");
  context.fillStyle = "#fffefa";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const fontSize = text.length > 8 ? 62 : text.length > 4 ? 82 : 150;
  context.fillStyle = "#7657d7";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `600 ${fontSize}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  context.fillText(text, canvas.width / 2, canvas.height / 2);
  return canvas.toDataURL("image/png");
}

function finishWritingCard() {
  const card = writingCards.value[writingIndex.value];
  if (!card || !writingCanvas.value) return;
  const result = {
    userImage: writingCanvas.value.toDataURL("image/png"),
    correctImage: createCorrectWritingImage(card.chinese),
  };
  writingResult.value = result;

  const summaryIndex = writingSummary.value.findIndex(
    (item) => item.id === card.id,
  );
  const summaryItem = {
    id: card.id,
    chinese: card.chinese,
    pinyin: card.pinyin,
    meaning: card.meaning,
    ...result,
  };
  if (summaryIndex >= 0) {
    writingSummary.value.splice(summaryIndex, 1, summaryItem);
  } else {
    writingSummary.value.push(summaryItem);
  }
}

async function rewriteWritingCard() {
  writingResult.value = null;
  writingStarted.value = true;
  isErasing.value = false;
  await nextTick();
  const canvas = writingCanvas.value;
  if (!canvas) return;
  canvas.width = 800;
  canvas.height = 400;
  drawingContext = canvas.getContext("2d");
  clearWritingCanvas();
}

function nextWritingCard() {
  if (writingIndex.value >= writingCards.value.length - 1) {
    screen.value = "writingComplete";
    return;
  }
  writingIndex.value += 1;
  writingStarted.value = false;
  writingResult.value = null;
}

function backWritingToSet() {
  writingStarted.value = false;
  writingResult.value = null;
  screen.value = "detail";
}

function toggleCardFace() {
  showingMeaning.value = !showingMeaning.value;
}

function nextCard() {
  if (studyIndex.value >= studyCards.value.length - 1) {
    screen.value = "complete";
    return;
  }
  studyIndex.value += 1;
  showingMeaning.value = false;
}

function previousCard() {
  if (studyIndex.value === 0) return;
  studyIndex.value -= 1;
  showingMeaning.value = false;
}

function goHome() {
  try {
    sessionStorage.removeItem(ACTIVE_SET_SESSION_KEY);
  } catch (error) {
    console.error("Không thể xóa bộ thẻ đã ghi nhớ.", error);
    message.warning("Không thể xóa bộ đã ghi nhớ khỏi tab này.");
  }
  screen.value = "home";
  activeSetId.value = null;
}

function backToSet() {
  screen.value = "detail";
  showingMeaning.value = false;
}
</script>

<template>
  <div
    class="mx-auto flex min-h-screen max-w-[1440px] flex-col overflow-x-hidden font-sans text-[#242323]"
  >
    <header
      class="mx-auto flex h-[82px] w-[min(1120px,calc(100%-64px))] items-center justify-between border-b border-black/[.08] max-sm:h-[68px] max-sm:w-[calc(100%-36px)]"
    >
      <a
        class="inline-flex items-center gap-2.5 text-[19px] font-bold tracking-[-.8px] text-[#242323] no-underline"
        href="#"
        aria-label="FLASH CARD - Trang chủ"
        @click.prevent="goHome"
      >
        <span
          class="grid size-[34px] place-items-center rounded-[11px] bg-[#7657d7] text-white"
          ><BookOutlined
        /></span>
        <span>FLASH CARD</span>
      </a>
      <span
        class="inline-flex items-center gap-2 text-xs text-[#77756e] max-sm:text-[0px]"
      >
        <span class="size-[7px] rounded-full bg-[#7ab58c]"></span> Góc học tập
        của bạn
      </span>
    </header>

    <main
      class="mx-auto w-[min(1000px,calc(100%-64px))] flex-1 py-[66px] max-md:pt-[46px] max-sm:w-[calc(100%-36px)] max-sm:py-9"
      aria-live="polite"
    >
      <Transition
        mode="out-in"
        enter-active-class="transition-all duration-150 ease-out"
        leave-active-class="transition-all duration-150 ease-in"
        enter-from-class="translate-y-2 opacity-0"
        leave-to-class="-translate-y-1 opacity-0"
      >
        <section v-if="screen === 'home'" key="home">
          <section
            class="mb-[46px] flex items-end justify-between gap-6 max-sm:mb-8 max-sm:flex-col max-sm:items-start"
          >
            <div>
              <span
                class="mb-[13px] block text-[10px] font-bold tracking-[1.65px] text-[#7657d7]"
                >XIN CHÀO, BẠN HỌC</span
              >
              <h1
                class="mb-[9px] text-[clamp(32px,5vw,46px)] leading-[1.1] tracking-[-2px]"
              >
                Mỗi ngày một<br />chút tiếng Trung.
              </h1>
              <p class="mb-0 text-sm text-[#77756e]">
                Gom từ vựng thành từng bộ nhỏ. Học theo cách của bạn.
              </p>
            </div>
            <a-button
              type="primary"
              size="large"
              :class="primaryButtonClass"
              class="max-sm:w-full"
              @click="openCreateSet"
            >
              Tạo bộ thẻ mới <PlusOutlined />
            </a-button>
          </section>

          <section aria-labelledby="sets-heading">
            <div class="mb-[17px] flex items-center justify-between">
              <h2 id="sets-heading" class="m-0 text-sm font-bold">
                Bộ thẻ của bạn
              </h2>
              <span class="text-xs text-[#898781]">{{ sets.length }} bộ</span>
            </div>
            <div
              v-if="sets.length"
              class="grid grid-cols-3 gap-4 max-md:grid-cols-2 max-sm:grid-cols-1"
            >
              <article
                v-for="(set, index) in orderedSets"
                :key="set.id"
                class="group relative min-h-[196px] rounded-[15px] border p-[21px] transition duration-200 hover:-translate-y-[3px] hover:shadow-[0_12px_30px_rgba(53,42,87,.07)] max-sm:min-h-[155px] max-sm:p-[17px]"
                :class="
                  isDefaultSet(set)
                    ? 'border-[#d8cef9] bg-gradient-to-br from-[#faf8ff] to-[#f0ebff] hover:border-[#bba8f1]'
                    : 'border-[#e8e5de] bg-[#fffefa] hover:border-[#d7cdf8]'
                "
              >
                <div
                  v-if="!isDefaultSet(set)"
                  class="absolute right-[15px] top-[17px] flex gap-0.5"
                >
                  <a-tooltip title="Đổi tên">
                    <a-button
                      :class="iconButtonClass"
                      aria-label="Đổi tên bộ thẻ"
                      @click="openRenameSet(set)"
                    >
                      <EditOutlined />
                    </a-button>
                  </a-tooltip>
                  <a-popconfirm
                    title="Xóa bộ thẻ này và toàn bộ thẻ bên trong?"
                    ok-text="Xóa"
                    cancel-text="Hủy"
                    @confirm="deleteSet(set.id)"
                  >
                    <a-button
                      :class="iconButtonClass"
                      class="hover:!bg-[#fff0ed] hover:!text-[#c75445]"
                      aria-label="Xóa bộ thẻ"
                    >
                      <DeleteOutlined />
                    </a-button>
                  </a-popconfirm>
                </div>
                <div
                  v-if="isDefaultSet(set)"
                  class="absolute right-[15px] top-[17px] inline-flex h-[30px] items-center gap-1.5 rounded-full border border-[#ded5fb] bg-white/85 px-2.5 text-[10px] font-bold tracking-[.35px] text-[#7657d7]"
                  aria-label="Bộ mặc định"
                >
                  <PushpinFilled />
                  <span>MẶC ĐỊNH</span>
                </div>
                <button
                  class="flex h-full min-h-[151px] w-full flex-col items-start bg-transparent p-0 text-left max-sm:min-h-[119px]"
                  type="button"
                  @click="openSet(set)"
                >
                  <span
                    class="mb-[21px] grid size-[42px] place-items-center rounded-xl max-sm:mb-[13px] max-sm:size-[37px]"
                    :class="
                      index % 3 === 1
                        ? 'bg-[#fff0e3] text-[#c97b3d]'
                        : index % 3 === 2
                          ? 'bg-[#e7f2e8] text-[#559267]'
                          : 'bg-[#eee9ff] text-[#7657d7]'
                    "
                  >
                    <BookOutlined />
                  </span>
                  <span
                    class="mb-1 max-w-[calc(100%-25px)] text-base font-bold tracking-[-.35px]"
                    >{{ set.name }}</span
                  >
                  <span class="text-xs text-[#898781]"
                    >{{ set.cards.length }} thẻ</span
                  >
                </button>
              </article>
            </div>
            <div
              v-else
              class="grid min-h-[288px] place-items-center rounded-2xl border border-dashed border-[#d9d4ca] bg-[#fffefa]/55 p-[30px] text-center"
            >
              <div>
                <div
                  class="mx-auto mb-4 grid size-[62px] place-items-center rounded-[18px] bg-[#eee9ff] text-[29px] text-[#7657d7]"
                >
                  <BookOutlined />
                </div>
                <h3 class="mb-2 text-[17px] font-bold">
                  Bắt đầu với bộ thẻ đầu tiên
                </h3>
                <p
                  class="mx-auto mb-[18px] max-w-[340px] text-[13px] leading-[1.65] text-[#898781]"
                >
                  Tạo một bộ từ vựng cho buổi học hôm nay, rồi thêm những từ bạn
                  muốn ghi nhớ.
                </p>
                <a-button
                  type="primary"
                  :class="primaryButtonClass"
                  @click="openCreateSet"
                >
                  Tạo bộ thẻ đầu tiên <ArrowRightOutlined />
                </a-button>
              </div>
            </div>
          </section>
        </section>

        <section v-else-if="screen === 'detail' && activeSet" key="detail">
          <nav
            class="mb-[30px] flex items-center gap-[9px] text-xs text-[#aaa69e]"
            aria-label="Đường dẫn"
          >
            <button
              class="bg-transparent p-0 text-[#77756e] hover:text-[#7657d7]"
              type="button"
              @click="goHome"
            >
              <ArrowLeftOutlined /> Tất cả bộ thẻ
            </button>
            <span>/</span
            ><span class="text-[#242323]">{{ activeSet.name }}</span>
          </nav>
          <section
            class="mb-7 flex items-end justify-between gap-5 max-md:items-start max-md:flex-col"
          >
            <div>
              <span
                class="mb-[13px] block text-[10px] font-bold tracking-[1.65px] text-[#7657d7]"
                >BỘ TỪ VỰNG</span
              >
              <h1 class="mb-2 text-[clamp(28px,4vw,38px)] tracking-[-1.5px]">
                {{ activeSet.name }}
              </h1>
              <p class="mb-0 text-[13px] text-[#898781]">
                {{ activeSet.cards.length }} từ vựng trong bộ
              </p>
            </div>
            <div
              v-if="activeSet.id !== STARTER_SET.id"
              class="flex gap-[9px] max-sm:w-full"
            >
              <a-button
                :class="outlineButtonClass"
                class="max-sm:flex-1"
                @click="openRenameSet(activeSet)"
                ><EditOutlined /> Đổi tên</a-button
              >
              <a-button
                type="primary"
                :class="primaryButtonClass"
                class="max-sm:flex-1"
                @click="openNewCard"
                ><PlusOutlined /> Thêm thẻ</a-button
              >
            </div>
          </section>

          <section
            class="mb-[29px] flex items-center justify-between gap-5 rounded-[14px] border border-[#e6defe] bg-gradient-to-r from-[#f1edff] to-[#faf8ff] px-[22px] py-[19px] max-sm:flex-col max-sm:items-start max-sm:p-4"
          >
            <div>
              <strong class="mb-1 block text-[13px]"
                >Chọn cách luyện tập</strong
              >
              <span class="text-xs text-[#77718d]"
                >Thứ tự thẻ sẽ được xáo trộn mỗi lần bạn bắt đầu.</span
              >
            </div>
            <div class="flex gap-[9px] max-sm:w-full">
              <a-button
                :class="outlineButtonClass"
                :disabled="!activeSet.cards.length"
                class="max-sm:flex-1"
                @click="startWriting"
              >
                Luyện chữ Hán
              </a-button>
              <a-button
                type="primary"
                :class="primaryButtonClass"
                :disabled="!activeSet.cards.length"
                class="max-sm:flex-1"
                @click="startStudy"
              >
                Flash card
              </a-button>
            </div>
          </section>

          <section aria-labelledby="word-list-heading">
            <div class="mb-3 flex items-center justify-between">
              <h2 id="word-list-heading" class="m-0 text-sm font-bold">
                Các thẻ trong bộ
              </h2>
              <span class="text-xs text-[#898781]"
                >{{ activeSet.cards.length }} thẻ</span
              >
            </div>
            <div v-if="activeSet.cards.length" class="grid gap-[9px]">
              <article
                v-for="(card, index) in activeSet.cards"
                :key="card.id"
                class="grid grid-cols-[58px_minmax(100px,1fr)_minmax(100px,1.5fr)_32px] items-center gap-[14px] rounded-xl border border-[#e8e5de] bg-[#fffefa] px-[15px] py-[13px] max-md:grid-cols-[36px_minmax(72px,.7fr)_minmax(80px,1fr)_30px] max-md:gap-2 max-md:px-[9px] max-md:py-3 max-sm:grid-cols-[25px_minmax(58px,.65fr)_minmax(75px,1fr)_28px] max-sm:gap-[6px] max-sm:px-[7px] max-sm:py-[10px]"
              >
                <span class="text-[11px] text-[#b0aca4] max-sm:text-[10px]">{{
                  String(index + 1).padStart(2, "0")
                }}</span>
                <span
                  class="font-chinese text-[21px] max-sm:text-[19px]"
                  lang="zh"
                  >{{ card.chinese }}</span
                >
                <span class="text-xs text-[#77756e] max-sm:text-[11px]">
                  {{ card.pinyin }}
                  <span class="text-[13px] text-[#45433f] max-sm:text-[11px]"
                    >· {{ card.meaning }}</span
                  >
                </span>
                <a-popconfirm
                  v-if="activeSet.id !== STARTER_SET.id"
                  title="Xóa thẻ này?"
                  ok-text="Xóa"
                  cancel-text="Hủy"
                  @confirm="deleteCard(card.id)"
                >
                  <a-button
                    :class="iconButtonClass"
                    class="justify-self-end hover:!bg-[#fff0ed] hover:!text-[#c75445]"
                    aria-label="Xóa thẻ"
                  >
                    <DeleteOutlined />
                  </a-button>
                </a-popconfirm>
              </article>
            </div>
            <div
              v-else
              class="grid min-h-[288px] place-items-center rounded-2xl border border-dashed border-[#d9d4ca] bg-[#fffefa]/55 p-[30px] text-center"
            >
              <div>
                <div
                  class="mx-auto mb-4 grid size-[62px] place-items-center rounded-[18px] bg-[#eee9ff] text-[29px] text-[#7657d7]"
                >
                  <BookOutlined />
                </div>
                <h3 class="mb-2 text-[17px] font-bold">Bộ thẻ đang trống</h3>
                <p
                  class="mx-auto mb-[18px] max-w-[340px] text-[13px] leading-[1.65] text-[#898781]"
                >
                  Thêm từ tiếng Trung đầu tiên để bắt đầu tạo bộ từ vựng của
                  bạn.
                </p>
                <a-button
                  type="primary"
                  :class="primaryButtonClass"
                  @click="openNewCard"
                >
                  <PlusOutlined /> Thêm thẻ đầu tiên
                </a-button>
              </div>
            </div>
          </section>
        </section>

        <section
          v-else-if="screen === 'writing' && currentWritingCard"
          key="writing"
          class="mx-auto max-w-[650px]"
        >
          <nav
            class="mb-[30px] flex items-center gap-[9px] text-xs text-[#aaa69e]"
            aria-label="Đường dẫn"
          >
            <button
              class="bg-transparent p-0 text-[#77756e] hover:text-[#7657d7]"
              type="button"
              @click="backWritingToSet"
            >
              {{ activeSet?.name }}
            </button>
            <span>/</span><span class="text-[#242323]">Luyện chữ Hán</span>
          </nav>

          <div class="mb-[22px] flex items-center justify-between">
            <h1 class="m-0 text-xl font-bold tracking-[-.5px]">
              Luyện chữ Hán
            </h1>
            <span class="text-xs text-[#898781]">
              Từ {{ writingIndex + 1 }} / {{ writingCards.length }}
            </span>
          </div>

          <a-progress
            :percent="
              writingCards.length
                ? Math.round(((writingIndex + 1) / writingCards.length) * 100)
                : 0
            "
            :show-info="false"
            class="mb-[22px] [&_.ant-progress-inner]:!bg-[#e9e6df] [&_.ant-progress-bg]:!bg-[#7657d7]"
          />

          <div
            class="rounded-[20px] border border-[#e7e2d9] bg-[#fffefa] p-[28px] text-center shadow-[0_14px_40px_rgba(56,49,39,.06)] max-sm:p-5"
          >
            <span
              class="mb-[10px] block text-[10px] font-bold tracking-[1.4px] text-[#aaa69e]"
            >
              NGHĨA TIẾNG VIỆT
            </span>
            <div class="text-[clamp(30px,7vw,44px)] font-semibold tracking-[-1px]">
              {{ currentWritingCard.meaning }}
            </div>
            <p class="mb-0 mt-2 text-[13px] text-[#7657d7]">
              {{ currentWritingCard.pinyin }}
            </p>

            <template v-if="!writingStarted">
              <a-button
                type="primary"
                :class="primaryButtonClass"
                class="mt-7"
                @click="openWritingCanvas"
              >
                Luyện viết
              </a-button>
            </template>

            <template v-else-if="writingStarted && !writingResult">
              <div class="mt-6">
                <canvas
                  ref="writingCanvas"
                  class="h-[300px] w-full cursor-crosshair rounded-[14px] border border-[#e4dfd5] bg-[#fffefa] touch-none"
                  @pointerdown="beginDrawing"
                  @pointermove="drawOnCanvas"
                  @pointerup="endDrawing"
                  @pointercancel="endDrawing"
                ></canvas>
                <div class="mt-3 flex justify-center gap-[9px]">
                  <a-button
                    :class="outlineButtonClass"
                    @click="clearWritingCanvas"
                  >
                    Viết lại
                  </a-button>
                  <a-button
                    :class="outlineButtonClass"
                    :type="isErasing ? 'primary' : 'default'"
                    @click="toggleWritingEraser"
                  >
                    {{ isErasing ? "Đang tẩy" : "Tẩy" }}
                  </a-button>
                  <a-button
                    type="primary"
                    :class="primaryButtonClass"
                    @click="finishWritingCard"
                  >
                    Xong
                  </a-button>
                </div>
              </div>
            </template>

            <template v-else>
              <div class="mt-6 grid grid-cols-2 gap-3 max-sm:gap-2">
                <div>
                  <span class="mb-2 block text-[11px] font-semibold text-[#898781]">
                    Chữ bạn vừa viết
                  </span>
                  <img
                    :src="writingResult.userImage"
                    alt="Chữ Hán do bạn vừa viết"
                    class="h-[220px] w-full rounded-[14px] border border-[#e4dfd5] bg-[#fffefa] object-contain max-sm:h-[170px]"
                  />
                </div>
                <div>
                  <span class="mb-2 block text-[11px] font-semibold text-[#7657d7]">
                    Chữ kết quả đúng
                  </span>
                  <img
                    :src="writingResult.correctImage"
                    alt="Chữ Hán kết quả đúng"
                    class="h-[220px] w-full rounded-[14px] border border-[#ded4f7] bg-[#fffefa] object-contain max-sm:h-[170px]"
                  />
                </div>
              </div>
              <div class="mt-5 flex justify-center gap-[9px]">
                <a-button
                  :class="outlineButtonClass"
                  @click="rewriteWritingCard"
                >
                  Viết lại
                </a-button>
                <a-button
                  type="primary"
                  :class="primaryButtonClass"
                  @click="nextWritingCard"
                >
                  {{
                    writingIndex === writingCards.length - 1
                      ? "Hoàn thành"
                      : "Từ tiếp theo"
                  }}
                </a-button>
              </div>
            </template>
          </div>
        </section>

        <section
          v-else-if="screen === 'writingComplete'"
          key="writingComplete"
          class="mx-auto mt-[40px] max-w-[900px]"
        >
          <div class="mb-7 text-center">
            <div
              class="mx-auto mb-[20px] grid size-[72px] place-items-center rounded-[22px] border border-[#e5dcff] bg-[#eee9ff] text-[32px] text-[#7657d7]"
            >
              <CheckOutlined />
            </div>
            <span
              class="mb-[10px] block text-[10px] font-bold tracking-[1.65px] text-[#7657d7]"
              >Luyện viết hoàn tất</span
            >
            <h1 class="mb-2 text-[clamp(28px,5vw,38px)] tracking-[-1.5px]">
              Bạn đã luyện xong {{ writingCards.length }} chữ!
            </h1>
            <p class="mb-0 text-sm text-[#77756e]">
              Tổng kết bài luyện viết của bạn.
            </p>
          </div>

          <div class="overflow-hidden rounded-[16px] border border-[#e7e2d9] bg-[#fffefa]">
            <div class="grid grid-cols-[56px_minmax(120px,1fr)_minmax(180px,1.4fr)_minmax(180px,1.4fr)] border-b border-[#e7e2d9] bg-[#f8f6f1] px-4 py-3 text-xs font-bold text-[#77756e] max-sm:grid-cols-[34px_minmax(90px,.8fr)_minmax(120px,1fr)_minmax(120px,1fr)] max-sm:px-2">
              <span>#</span>
              <span>Từ vựng</span>
              <span>Chữ bạn viết</span>
              <span>Chữ kết quả</span>
            </div>
            <div
              v-for="(item, index) in writingSummary"
              :key="item.id"
              class="grid grid-cols-[56px_minmax(120px,1fr)_minmax(180px,1.4fr)_minmax(180px,1.4fr)] items-center gap-3 border-b border-[#eeeae3] px-4 py-3 last:border-b-0 max-sm:grid-cols-[34px_minmax(90px,.8fr)_minmax(120px,1fr)_minmax(120px,1fr)] max-sm:gap-1 max-sm:px-2"
            >
              <span class="text-xs text-[#aaa69e]">
                {{ String(index + 1).padStart(2, "0") }}
              </span>
              <div class="min-w-0">
                <div class="font-chinese text-[22px]" lang="zh">
                  {{ item.chinese }}
                </div>
                <div class="truncate text-[11px] text-[#7657d7]">
                  {{ item.pinyin }}
                </div>
                <div class="truncate text-xs text-[#77756e]">
                  {{ item.meaning }}
                </div>
              </div>
              <img
                :src="item.userImage"
                :alt="`Chữ bạn đã viết cho ${item.chinese}`"
                class="h-[150px] w-full rounded-[10px] border border-[#e4dfd5] bg-[#fffefa] object-contain max-sm:h-[110px]"
              />
              <img
                :src="item.correctImage"
                :alt="`Chữ kết quả đúng của ${item.chinese}`"
                class="h-[150px] w-full rounded-[10px] border border-[#ded4f7] bg-[#fffefa] object-contain max-sm:h-[110px]"
              />
            </div>
          </div>

          <div class="mt-5 text-center">
            <a-button type="primary" :class="primaryButtonClass" @click="backWritingToSet">
              Quay lại bộ thẻ <ArrowRightOutlined />
            </a-button>
          </div>
        </section>

        <section
          v-else-if="screen === 'study' && currentStudyCard"
          key="study"
          class="mx-auto max-w-[650px]"
        >
          <nav
            class="mb-[30px] flex items-center gap-[9px] text-xs text-[#aaa69e]"
            aria-label="Đường dẫn"
          >
            <button
              class="bg-transparent p-0 text-[#77756e] hover:text-[#7657d7]"
              type="button"
              @click="goHome"
            >
              Tất cả bộ thẻ
            </button>
            <span>/</span>
            <button
              class="bg-transparent p-0 text-[#77756e] hover:text-[#7657d7]"
              type="button"
              @click="backToSet"
            >
              {{ activeSet?.name }}
            </button>
            <span>/</span><span class="text-[#242323]">Ôn tập</span>
          </nav>
          <div class="mb-[22px] mt-7 flex items-center justify-between">
            <h1 class="m-0 text-xl font-bold tracking-[-.5px]">
              {{ activeSet?.name }}
            </h1>
            <a-button
              type="text"
              class="!h-auto !px-1.5 !py-1.5 !text-xs !text-[#77756e] hover:!text-[#7657d7]"
              @click="backToSet"
            >
              <ArrowLeftOutlined /> Thoát ôn tập
            </a-button>
          </div>
          <a-progress
            :percent="progress"
            :show-info="false"
            class="mb-[22px] [&_.ant-progress-inner]:!bg-[#e9e6df] [&_.ant-progress-bg]:!bg-[#7657d7]"
          />
          <p class="mb-[11px] text-center text-xs text-[#898781]">
            Thẻ {{ studyIndex + 1 }} / {{ studyCards.length }}
          </p>

          <button
            class="flashcard group relative flex min-h-[335px] w-full flex-col items-center justify-center rounded-[20px] border border-[#e7e2d9] bg-[#fffefa] p-[34px] text-center shadow-[0_14px_40px_rgba(56,49,39,.06)] max-sm:min-h-[300px] max-sm:p-6"
            type="button"
            :aria-label="
              showingMeaning
                ? 'Thẻ đang hiển thị nghĩa tiếng Việt'
                : 'Thẻ đang hiển thị chữ Trung Quốc'
            "
            @click="toggleCardFace"
          >
            <span class="flashcard-inner max-sm:!min-h-[250px]">
              <span v-if="!showingMeaning" class="flashcard-face flashcard-front">
                <span
                  class="absolute top-1.5 text-[10px] font-bold tracking-[1.4px] text-[#aaa69e]"
                  >CHỮ TRUNG QUỐC</span
                >
                <span class="flashcard-front-copy flex flex-col items-center">
                  <span
                    class="font-chinese text-[clamp(58px,11vw,86px)] font-medium leading-[1.15]"
                    lang="zh"
                    >{{ currentStudyCard.chinese }}</span
                  >
                  <span class="mt-[13px] text-[19px] text-[#7657d7]">{{
                    currentStudyCard.pinyin
                  }}</span>
                </span>
                <span
                  class="absolute bottom-[5px] inline-flex items-center gap-[7px] text-[11px] text-[#aaa69e]"
                  ><SwapOutlined /> Chạm để xem nghĩa</span
                >
              </span>
              <span v-else class="flashcard-face flashcard-back">
                <span
                  class="absolute top-1.5 text-[10px] font-bold tracking-[1.4px] text-[#aaa69e]"
                  >NGHĨA TIẾNG VIỆT</span
                >
                <span
                  class="flashcard-meaning max-w-[90%] text-[clamp(28px,6vw,40px)] font-semibold tracking-[-.8px]"
                  >{{ currentStudyCard.meaning }}</span
                >
                <span
                  class="absolute bottom-[5px] inline-flex items-center gap-[7px] text-[11px] text-[#aaa69e]"
                  ><SwapOutlined /> Chạm để xem chữ Trung</span
                >
              </span>
            </span>
          </button>

          <div
            class="mt-[17px] flex justify-center gap-[10px] max-sm:gap-[7px]"
          >
            <a-button
              :class="outlineButtonClass"
              class="min-w-[153px] max-sm:min-w-0 max-sm:flex-1 max-sm:px-[10px] max-sm:text-xs"
              :disabled="studyIndex === 0"
              @click="previousCard"
            >
              <ArrowLeftOutlined /> Thẻ trước
            </a-button>
            <a-button
              type="primary"
              :class="primaryButtonClass"
              class="min-w-[153px] max-sm:min-w-0 max-sm:flex-1 max-sm:px-[10px] max-sm:text-xs"
              @click="nextCard"
            >
              {{
                studyIndex === studyCards.length - 1
                  ? "Hoàn thành"
                  : "Thẻ tiếp theo"
              }}
              <ArrowRightOutlined />
            </a-button>
          </div>
        </section>

        <section
          v-else-if="screen === 'complete'"
          key="complete"
          class="mx-auto mt-[88px] max-w-[520px] text-center"
        >
          <div
            class="mx-auto mb-[25px] grid size-[88px] place-items-center rounded-[26px] border border-[#e5dcff] bg-[#eee9ff] text-[38px] text-[#7657d7]"
          >
            <CheckOutlined />
          </div>
          <span
            class="mb-[13px] block text-[10px] font-bold tracking-[1.65px] text-[#7657d7]"
            >BUỔI ÔN TẬP HOÀN TẤT</span
          >
          <h1 class="mb-3 text-[clamp(30px,5vw,40px)] tracking-[-1.5px]">
            Chúc mừng bạn đã<br />ôn tập thành công!
          </h1>
          <p class="mb-[25px] text-sm leading-[1.7] text-[#77756e]">
            Bạn vừa ôn xong {{ studyCards.length }} thẻ trong bộ “{{
              activeSet?.name
            }}”. Mỗi lần ôn là thêm một bước tiến bộ.
          </p>
          <a-button type="primary" :class="primaryButtonClass" @click="goHome">
            Quay lại các bộ thẻ <ArrowRightOutlined />
          </a-button>
        </section>
      </Transition>
    </main>

    <footer
      class="mx-auto flex w-[min(1120px,calc(100%-64px))] justify-between border-t border-black/[.08] py-[18px] text-[11px] text-[#aaa69e] max-sm:w-[calc(100%-36px)] max-sm:gap-[10px] max-sm:text-[10px]"
    >
      <span>Học một chút mỗi ngày, tiến bộ mỗi ngày.</span>
      <span>Cùng học tiếng Trung, từng thẻ một.</span>
    </footer>

    <a-modal
      v-model:open="setModalOpen"
      :title="editingSetId ? 'Đổi tên bộ thẻ' : 'Tạo bộ thẻ mới'"
      :footer="null"
      centered
      destroy-on-close
    >
      <p class="mb-[18px] text-xs leading-relaxed text-[#898781]">
        Đặt một cái tên để bạn dễ tìm lại bài học.
      </p>
      <form class="space-y-2" @submit.prevent="submitSet">
        <label
          class="mb-[7px] mt-[14px] block text-xs font-semibold text-[#55534e]"
          for="set-name"
          >Tên bộ thẻ</label
        >
        <a-input
          id="set-name"
          v-model:value="setForm.name"
          :maxlength="48"
          placeholder="Ví dụ: Bài 2 — Gia đình"
          autofocus
          required
          class="!h-[45px] !rounded-[9px] !border-[#e4e0d8] !text-[13px] placeholder:!text-[#b0ada6]"
        />
        <div class="mt-[23px] flex justify-end gap-[7px]">
          <a-button
            class="!h-[41px] !rounded-[9px] !px-[14px] !text-xs"
            @click="setModalOpen = false"
            >Hủy</a-button
          >
          <a-button
            type="primary"
            html-type="submit"
            :class="primaryButtonClass"
          >
            {{ editingSetId ? "Lưu thay đổi" : "Tạo bộ thẻ" }}
            <ArrowRightOutlined />
          </a-button>
        </div>
      </form>
    </a-modal>

    <a-modal
      v-model:open="cardModalOpen"
      title="Thêm thẻ mới"
      :footer="null"
      centered
      destroy-on-close
    >
      <p class="mb-[18px] text-xs leading-relaxed text-[#898781]">
        Ghi lại chữ Hán, cách đọc và nghĩa tiếng Việt.
      </p>
      <form class="space-y-2" @submit.prevent="submitCard">
        <label
          class="mb-[7px] mt-[14px] block text-xs font-semibold text-[#55534e]"
          for="card-chinese"
          >Chữ Trung Quốc</label
        >
        <a-input
          id="card-chinese"
          v-model:value="cardForm.chinese"
          lang="zh"
          :maxlength="30"
          placeholder="Nhập chữ Hán"
          required
          class="!h-[45px] !rounded-[9px] !border-[#e4e0d8] !text-[13px] placeholder:!text-[#b0ada6]"
        />
        <label
          class="mb-[7px] mt-[14px] block text-xs font-semibold text-[#55534e]"
          for="card-pinyin"
          >Phiên âm</label
        >
        <a-input
          id="card-pinyin"
          v-model:value="cardForm.pinyin"
          :maxlength="60"
          placeholder="Ví dụ: ni hao"
          required
          class="!h-[45px] !rounded-[9px] !border-[#e4e0d8] !text-[13px] placeholder:!text-[#b0ada6]"
        />
        <label
          class="mb-[7px] mt-[14px] block text-xs font-semibold text-[#55534e]"
          for="card-meaning"
          >Nghĩa tiếng Việt</label
        >
        <a-input
          id="card-meaning"
          v-model:value="cardForm.meaning"
          :maxlength="100"
          placeholder="Ví dụ: Xin chào"
          required
          class="!h-[45px] !rounded-[9px] !border-[#e4e0d8] !text-[13px] placeholder:!text-[#b0ada6]"
        />
        <div class="mt-[23px] flex justify-end gap-[7px]">
          <a-button
            class="!h-[41px] !rounded-[9px] !px-[14px] !text-xs"
            @click="cardModalOpen = false"
            >Hủy</a-button
          >
          <a-button
            type="primary"
            html-type="submit"
            :class="primaryButtonClass"
          >
            Thêm thẻ <PlusOutlined />
          </a-button>
        </div>
      </form>
    </a-modal>
  </div>
</template>
