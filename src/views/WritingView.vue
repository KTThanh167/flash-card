<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  cardsFromWritingProgress,
  getSet,
  loadWritingProgress,
  saveWritingProgress,
  shuffle,
  writingCards,
  writingSummary,
} from "../flashcardsStore";

const route = useRoute();
const router = useRouter();
const activeSet = computed(() => getSet(route.params.setId));
const index = ref(0);
const started = ref(false);
const result = ref(null);
const erasing = ref(false);
const canvas = ref(null);
let context = null;
let drawing = false;
let lastPoint = null;
let activePointerId = null;

const currentCard = computed(() => writingCards.value[index.value] ?? null);

const primaryButtonClass =
  "!inline-flex !h-[46px] !items-center !justify-center !gap-2.5 !rounded-[10px] !border-[#7657d7] !bg-[#7657d7] !px-[19px] !text-[13px] !font-semibold !text-white";
const outlineButtonClass =
  "!inline-flex !h-[42px] !items-center !justify-center !gap-2 !rounded-[10px] !border-[#e8e5de] !bg-[#fffefa] !px-4 !text-[13px] !font-semibold";

watch(
  () => route.params.setId,
  async (setId) => {
    const set = getSet(setId);
    const savedProgress = loadWritingProgress("check", setId);
    const canResume = savedProgress && !savedProgress.complete;
    writingCards.value = set
      ? canResume
        ? cardsFromWritingProgress(set, savedProgress)
        : shuffle(set.cards)
      : [];
    writingSummary.value = canResume && Array.isArray(savedProgress.summary)
      ? savedProgress.summary
      : [];
    index.value = writingCards.value.length
      ? Math.min(canResume ? savedProgress.index : 0, writingCards.value.length - 1)
      : 0;
    started.value = Boolean(canResume && savedProgress.started);
    result.value = canResume ? savedProgress.result ?? null : null;
    persistProgress();
    await nextTick();
    if (started.value && !result.value) initializeCanvas();
  },
  { immediate: true },
);

function persistProgress(complete = false) {
  if (!activeSet.value) return;
  saveWritingProgress("check", activeSet.value.id, {
    cardIds: writingCards.value.map((card) => card.id),
    index: index.value,
    summary: writingSummary.value,
    result: result.value,
    started: started.value,
    complete,
  });
}

function initializeCanvas() {
  if (!canvas.value) return;
  canvas.value.width = 800;
  canvas.value.height = 400;
  context = canvas.value.getContext("2d");
  clearCanvas();
}

async function openCanvas() {
  started.value = true;
  result.value = null;
  erasing.value = false;
  persistProgress();
  await nextTick();
  const element = canvas.value;
  if (!element) return;
  element.width = 800;
  element.height = 400;
  context = element.getContext("2d");
  clearCanvas();
}

function clearCanvas() {
  if (!context || !canvas.value) return;
  erasing.value = false;
  context.fillStyle = "#fffefa";
  context.fillRect(0, 0, canvas.value.width, canvas.value.height);
  context.strokeStyle = "#e8dff5";
  context.lineWidth = 2;
  context.setLineDash([10, 8]);
  context.beginPath();
  context.moveTo(canvas.value.width / 2, 0);
  context.lineTo(canvas.value.width / 2, canvas.value.height);
  context.moveTo(0, canvas.value.height / 2);
  context.lineTo(canvas.value.width, canvas.value.height / 2);
  context.stroke();
  context.setLineDash([]);
}

function getPoint(event) {
  const rect = canvas.value.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.value.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.value.height,
  };
}

function beginDrawing(event) {
  if (!context || activePointerId !== null) return;
  activePointerId = event.pointerId;
  drawing = true;
  event.currentTarget.setPointerCapture?.(event.pointerId);
  lastPoint = getPoint(event);
}

function draw(event) {
  if (!drawing || event.pointerId !== activePointerId || !context) return;
  const samples = event.getCoalescedEvents?.();
  const points = samples?.length ? samples : [event];
  context.beginPath();
  context.moveTo(lastPoint.x, lastPoint.y);
  for (const sample of points) {
    lastPoint = getPoint(sample);
    context.lineTo(lastPoint.x, lastPoint.y);
  }
  context.strokeStyle = erasing.value ? "#fffefa" : "#242323";
  context.lineWidth = erasing.value ? 38 : 12;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke();
}

function endDrawing(event) {
  if (!drawing || event.pointerId !== activePointerId) return;
  drawing = false;
  activePointerId = null;
  if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }
  lastPoint = null;
}

function createCorrectImage(text) {
  const imageCanvas = document.createElement("canvas");
  imageCanvas.width = 800;
  imageCanvas.height = 400;
  const imageContext = imageCanvas.getContext("2d");
  imageContext.fillStyle = "#fffefa";
  imageContext.fillRect(0, 0, imageCanvas.width, imageCanvas.height);
  const fontSize = text.length > 8 ? 62 : text.length > 4 ? 82 : 150;
  imageContext.fillStyle = "#7657d7";
  imageContext.textAlign = "center";
  imageContext.textBaseline = "middle";
  imageContext.font = `600 ${fontSize}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  imageContext.fillText(text, imageCanvas.width / 2, imageCanvas.height / 2);
  return imageCanvas.toDataURL("image/png");
}

function finishCard() {
  if (!currentCard.value || !canvas.value) return;
  const finished = {
    userImage: canvas.value.toDataURL("image/png"),
    correctImage: createCorrectImage(currentCard.value.chinese),
  };
  result.value = finished;
  const found = writingSummary.value.findIndex((item) => item.id === currentCard.value.id);
  const summaryItem = { id: currentCard.value.id, chinese: currentCard.value.chinese, pinyin: currentCard.value.pinyin, meaning: currentCard.value.meaning, ...finished };
  if (found >= 0) writingSummary.value.splice(found, 1, summaryItem);
  else writingSummary.value.push(summaryItem);
  persistProgress();
}

async function rewriteCard() {
  await openCanvas();
}

function nextCard() {
  if (index.value >= writingCards.value.length - 1) {
    persistProgress(true);
    router.push(`/sets/${activeSet.value.id}/check-writing/complete`);
    return;
  }
  index.value += 1;
  started.value = false;
  result.value = null;
  persistProgress();
}
</script>

<template>
  <section v-if="activeSet && currentCard" class="mx-auto max-w-[650px]">
    <nav class="mb-[30px] flex items-center gap-[9px] text-xs text-[#aaa69e]">
      <RouterLink :to="`/sets/${activeSet.id}`" class="text-[#77756e] no-underline">{{ activeSet.name }}</RouterLink>
      <span>/</span><span class="text-[#242323]">Kiểm tra viết</span>
    </nav>
    <div class="mb-[22px] flex items-center justify-between">
      <h1 class="m-0 text-xl font-bold">Kiểm tra viết</h1>
      <span class="text-xs text-[#898781]">Từ {{ index + 1 }} / {{ writingCards.length }}</span>
    </div>
    <a-progress :percent="Math.round(((index + 1) / writingCards.length) * 100)" :show-info="false" class="mb-[22px] [&_.ant-progress-inner]:!bg-[#e9e6df] [&_.ant-progress-bg]:!bg-[#7657d7]" />

    <div
      class="writing-surface rounded-[20px] border border-[#e7e2d9] bg-[#fffefa] p-[28px] text-center shadow-[0_14px_40px_rgba(56,49,39,.06)] max-sm:p-5"
      @selectstart.prevent
    >
      <span class="mb-[10px] block text-[10px] font-bold tracking-[1.4px] text-[#aaa69e]">GỢI Ý TIẾNG VIỆT</span>
      <div class="text-[clamp(30px,7vw,44px)] font-semibold">{{ currentCard.meaning }}</div>
      <p class="mb-0 mt-2 text-[13px] text-[#7657d7]">{{ currentCard.pinyin }}</p>

      <template v-if="!started">
        <a-button type="primary" :class="primaryButtonClass" class="mt-7" @click="openCanvas">Luyện viết</a-button>
      </template>

      <template v-else-if="started && !result">
        <div class="mt-6">
          <canvas
            ref="canvas"
            class="h-[300px] w-full cursor-crosshair rounded-[14px] border border-[#e4dfd5] bg-[#fffefa] touch-none"
            @pointerdown.prevent="beginDrawing"
            @pointermove="draw"
            @pointerup="endDrawing"
            @pointercancel="endDrawing"
            @touchstart.prevent
            @touchmove.prevent
            @touchend.prevent
            @touchcancel.prevent
            @selectstart.prevent
            @contextmenu.prevent
            @dragstart.prevent
            @dblclick.prevent
          ></canvas>
          <div class="mt-3 flex justify-center gap-[9px]">
            <a-button :class="outlineButtonClass" @click="clearCanvas">Viết lại</a-button>
            <a-button :class="outlineButtonClass" :type="erasing ? 'primary' : 'default'" @click="erasing = !erasing">{{ erasing ? "Đang tẩy" : "Tẩy" }}</a-button>
            <a-button type="primary" :class="primaryButtonClass" @click="finishCard">Xong</a-button>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="mt-6 grid grid-cols-2 gap-3">
          <div><span class="mb-2 block text-[11px] font-semibold text-[#898781]">Chữ bạn vừa viết</span><img :src="result.userImage" class="h-[220px] w-full rounded-[14px] border object-contain" /></div>
          <div><span class="mb-2 block text-[11px] font-semibold text-[#7657d7]">Chữ kết quả đúng</span><img :src="result.correctImage" class="h-[220px] w-full rounded-[14px] border object-contain" /></div>
        </div>
        <div class="mt-5 flex justify-center gap-[9px]">
          <a-button :class="outlineButtonClass" @click="rewriteCard">Viết lại</a-button>
          <a-button type="primary" :class="primaryButtonClass" @click="nextCard">{{ index === writingCards.length - 1 ? "Hoàn thành" : "Từ tiếp theo" }}</a-button>
        </div>
      </template>
    </div>
  </section>
</template>
