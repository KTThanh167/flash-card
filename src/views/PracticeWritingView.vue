<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { ArrowLeftOutlined, ArrowRightOutlined, CheckOutlined } from "@ant-design/icons-vue";
import HanziStrokeGuide from "../components/HanziStrokeGuide.vue";
import {
  cardsFromWritingProgress,
  getSet,
  loadWritingProgress,
  saveWritingProgress,
} from "../flashcardsStore";

const route = useRoute();
const activeSet = computed(() => getSet(route.params.setId));
const cards = ref([]);
const index = ref(0);
const complete = ref(false);
const erasing = ref(false);
const canvas = ref(null);
let context = null;
let drawing = false;
let lastPoint = null;
let activePointerId = null;

const currentCard = computed(() => cards.value[index.value] ?? null);
const progress = computed(() =>
  cards.value.length
    ? Math.round(((index.value + 1) / cards.value.length) * 100)
    : 0,
);
const primaryButtonClass =
  "!inline-flex !h-[46px] !items-center !justify-center !gap-2.5 !rounded-[10px] !border-[#7657d7] !bg-[#7657d7] !px-[19px] !text-[13px] !font-semibold !text-white";
const outlineButtonClass =
  "!inline-flex !h-[42px] !items-center !justify-center !gap-2 !rounded-[10px] !border-[#e8e5de] !bg-[#fffefa] !px-4 !text-[13px] !font-semibold";

watch(
  () => [route.params.setId, route.params.cardId],
  async ([setId, cardId]) => {
    const set = getSet(setId);
    const selectedCard = cardId
      ? set?.cards.find((card) => card.id === cardId)
      : null;
    const savedProgress = cardId
      ? null
      : loadWritingProgress("practice", setId);
    cards.value = set
      ? cardId
        ? selectedCard
          ? [selectedCard]
          : []
        : savedProgress
          ? cardsFromWritingProgress(set, savedProgress)
          : [...set.cards]
      : [];
    index.value = cards.value.length
      ? Math.min(savedProgress?.index ?? 0, cards.value.length - 1)
      : 0;
    complete.value = Boolean(savedProgress?.complete);
    if (!cardId && cards.value.length) saveProgress();
    await nextTick();
    if (!complete.value) initializeCanvas();
  },
  { immediate: true },
);

function saveProgress() {
  if (!activeSet.value || route.params.cardId) return;
  saveWritingProgress("practice", activeSet.value.id, {
    cardIds: cards.value.map((card) => card.id),
    index: index.value,
    complete: complete.value,
  });
}

function initializeCanvas() {
  if (!canvas.value) return;
  canvas.value.width = 800;
  canvas.value.height = 400;
  context = canvas.value.getContext("2d");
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

function toggleEraser() {
  erasing.value = !erasing.value;
}

function moveCard(direction) {
  const nextIndex = index.value + direction;
  if (nextIndex < 0) return;
  if (nextIndex >= cards.value.length) {
    complete.value = true;
    saveProgress();
    return;
  }
  index.value = nextIndex;
  clearCanvas();
  saveProgress();
}

async function restartPractice() {
  index.value = 0;
  complete.value = false;
  saveProgress();
  await nextTick();
  initializeCanvas();
}
</script>

<template>
  <section
    v-if="activeSet && currentCard"
    class="writing-surface mx-auto max-w-[900px]"
    @selectstart.prevent
  >
    <nav class="mb-6 flex items-center gap-[9px] text-xs text-[#aaa69e]">
      <RouterLink :to="`/sets/${activeSet.id}`" class="text-[#77756e] no-underline">
        {{ activeSet.name }}
      </RouterLink>
      <span>/</span><span class="text-[#242323]">Luyện chữ Hán</span>
    </nav>

    <div class="mb-4 flex items-center justify-between gap-4">
      <h1 class="m-0 text-xl font-bold">Luyện chữ Hán</h1>
      <span class="text-xs text-[#898781]">Từ {{ index + 1 }} / {{ cards.length }}</span>
    </div>
    <a-progress
      v-if="!complete"
      :percent="progress"
      :show-info="false"
      class="mb-4 [&_.ant-progress-inner]:!bg-[#e9e6df] [&_.ant-progress-bg]:!bg-[#7657d7]"
    />

    <div v-if="!complete" class="mb-5 grid grid-cols-3 overflow-hidden rounded-[13px] border border-[#e7e2d9] bg-[#fffefa]">
      <div class="border-r border-[#eeeae3] px-3 py-3 text-center max-sm:px-1.5">
        <span class="mb-1 block text-[9px] font-bold tracking-[1px] text-[#aaa69e]">CHỮ HÁN</span>
        <span class="block truncate font-chinese text-[18px] font-semibold leading-none text-[#242323]" lang="zh">{{ currentCard.chinese }}</span>
      </div>
      <div class="border-r border-[#eeeae3] px-3 py-3 text-center max-sm:px-1.5">
        <span class="mb-1 block text-[9px] font-bold tracking-[.5px] text-[#aaa69e]">PINYIN (PHIÊN ÂM)</span>
        <span class="block truncate text-xs font-semibold text-[#7657d7] max-sm:text-[11px]">{{ currentCard.pinyin }}</span>
      </div>
      <div class="px-3 py-3 text-center max-sm:px-1.5">
        <span class="mb-1 block text-[9px] font-bold tracking-[1px] text-[#aaa69e]">NGHĨA</span>
        <span class="block truncate text-xs font-semibold text-[#45433f] max-sm:text-[11px]">{{ currentCard.meaning }}</span>
      </div>
    </div>

    <div
      v-if="!complete"
      class="grid grid-cols-2 gap-4 max-sm:grid-cols-1"
    >
      <section class="rounded-[18px] border border-[#e7e2d9] bg-[#fffefa] p-4 shadow-[0_8px_24px_rgba(56,49,39,.04)] max-sm:p-3">
        <h2 class="mb-3 text-center text-xs font-bold text-[#55534e]">Ô luyện viết</h2>
        <canvas
          ref="canvas"
          class="h-[300px] w-full cursor-crosshair rounded-[12px] border border-[#e4dfd5] bg-[#fffefa] touch-none"
          aria-label="Ô luyện viết chữ Hán"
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
        <div class="mt-3 flex justify-center gap-2">
          <a-button :class="outlineButtonClass" @click="clearCanvas">Viết lại</a-button>
          <a-button :class="outlineButtonClass" :type="erasing ? 'primary' : 'default'" @click="toggleEraser">
            {{ erasing ? "Đang tẩy" : "Tẩy" }}
          </a-button>
        </div>
      </section>

      <section class="rounded-[18px] border border-[#ded4f7] bg-gradient-to-br from-[#f5f1ff] to-[#fffefa] p-4 shadow-[0_8px_24px_rgba(118,87,215,.06)] max-sm:p-3">
        <h2 class="mb-3 text-center text-xs font-bold text-[#7657d7]">Chữ mẫu để luyện theo</h2>
        <div class="grid h-[300px] place-items-center rounded-[12px] border border-[#e8e0f7] bg-[#fffefa]">
          <HanziStrokeGuide
            :key="currentCard.id"
            :text="currentCard.chinese"
          />
        </div>
        <p class="mb-0 mt-3 text-center text-xs text-[#898781]">
          Quan sát hoạt ảnh từng nét rồi viết vào ô bên cạnh.
        </p>
      </section>
    </div>

    <div v-if="!complete" class="mt-5 flex justify-center gap-[10px]">
      <a-button :class="outlineButtonClass" :disabled="index === 0" @click="moveCard(-1)">
        <ArrowLeftOutlined /> Từ trước
      </a-button>
      <a-button type="primary" :class="primaryButtonClass" @click="moveCard(1)">
        {{ index === cards.length - 1 ? "Hoàn thành" : "Từ tiếp theo" }} <ArrowRightOutlined />
      </a-button>
    </div>

    <section v-else class="mx-auto mt-8 max-w-[520px] text-center">
      <div class="mx-auto mb-5 grid size-[72px] place-items-center rounded-[22px] border border-[#e5dcff] bg-[#eee9ff] text-[32px] text-[#7657d7]">
        <CheckOutlined />
      </div>
      <span class="mb-2 block text-[10px] font-bold tracking-[1.5px] text-[#7657d7]">LUYỆN VIẾT HOÀN TẤT</span>
      <h2 class="mb-2 text-2xl font-bold">Bạn đã luyện xong {{ cards.length }} từ!</h2>
      <p class="mb-5 text-sm text-[#77756e]">Bạn có thể luyện lại hoặc quay về bộ từ vựng.</p>
      <div class="flex justify-center gap-2">
        <a-button :class="outlineButtonClass" @click="restartPractice">Luyện lại</a-button>
        <RouterLink :to="`/sets/${activeSet.id}`">
          <a-button type="primary" :class="primaryButtonClass">Quay lại bộ từ <ArrowRightOutlined /></a-button>
        </RouterLink>
      </div>
    </section>
  </section>

  <section v-else-if="activeSet && route.params.cardId" class="text-center">
    <h1>Không tìm thấy từ này</h1>
    <RouterLink :to="`/sets/${activeSet.id}`">Quay lại bộ từ</RouterLink>
  </section>
  <section v-else-if="activeSet" class="text-center">
    <h1>Bộ từ này chưa có thẻ nào</h1>
    <RouterLink :to="`/sets/${activeSet.id}`">Quay lại bộ từ</RouterLink>
  </section>
  <section v-else class="text-center">
    <h1>Không tìm thấy bộ thẻ</h1>
    <RouterLink to="/">Quay về trang chủ</RouterLink>
  </section>
</template>
