<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";

const props = defineProps({
  text: {
    type: String,
    required: true,
  },
});

const characters = computed(() => Array.from(props.text));
const containers = ref([]);
const isLoading = ref(true);
const hasError = ref(false);
const writerSize = computed(() =>
  Math.min(136, Math.floor(280 / Math.max(characters.value.length, 1))),
);
let writers = [];
let loadGeneration = 0;
let animationGeneration = 0;

function setContainer(element, index) {
  containers.value[index] = element;
}

function pauseWriters() {
  animationGeneration += 1;
  for (const writer of writers) {
    void writer.pauseAnimation();
  }
}

function clearWriters() {
  pauseWriters();
  writers = [];
  containers.value = [];
}

async function playSequence() {
  pauseWriters();
  const generation = animationGeneration;

  await Promise.all(
    writers.map(async (writer) => {
      await writer.pauseAnimation();
      await writer.hideCharacter({ duration: 0 });
    }),
  );
  if (generation !== animationGeneration) return;

  for (const writer of writers) {
    if (generation !== animationGeneration) return;
    await writer.animateCharacter();
  }
}

async function initializeGuide() {
  const generation = ++loadGeneration;
  clearWriters();
  isLoading.value = true;
  hasError.value = false;
  await nextTick();
  if (generation !== loadGeneration) return;

  const chars = characters.value;
  if (!chars.length || chars.some((char) => !/\p{Script=Han}/u.test(char))) {
    isLoading.value = false;
    hasError.value = true;
    return;
  }

  const { default: HanziWriter } = await import("hanzi-writer");
  if (generation !== loadGeneration) return;

  let loadedCount = 0;
  let failureCount = 0;
  let creatingWriters = true;
  const finishLoading = () => {
    if (
      generation !== loadGeneration ||
      creatingWriters ||
      loadedCount + failureCount !== chars.length
    ) {
      return;
    }
    isLoading.value = false;
    if (failureCount) {
      hasError.value = true;
      return;
    }
    void playSequence();
  };

  writers = chars.map((char, index) =>
    HanziWriter.create(containers.value[index], char, {
      width: writerSize.value,
      height: writerSize.value,
      padding: Math.max(4, Math.round(writerSize.value * 0.07)),
      showCharacter: false,
      showOutline: true,
      outlineColor: "#e7e2da",
      strokeColor: "#7657d7",
      strokeAnimationSpeed: 1.2,
      delayBetweenStrokes: 250,
      onLoadCharDataSuccess: () => {
        if (generation !== loadGeneration) return;
        loadedCount += 1;
        finishLoading();
      },
      onLoadCharDataError: (error) => {
        if (generation !== loadGeneration) return;
        failureCount += 1;
        console.error(`Không tải được dữ liệu nét chữ Hán "${char}".`, error);
        finishLoading();
      },
    }),
  );
  creatingWriters = false;
  finishLoading();
}

watch(() => props.text, initializeGuide, { immediate: true });
onBeforeUnmount(() => {
  loadGeneration += 1;
  clearWriters();
});
</script>

<template>
  <div class="flex h-full w-full flex-col items-center justify-center">
    <div class="flex min-h-0 w-full flex-1 items-center justify-center gap-1 overflow-hidden px-2">
      <div
        v-if="!hasError"
        v-for="(char, index) in characters"
        :key="`${index}-${char}`"
        :ref="(element) => setContainer(element, index)"
        :style="{ width: `${writerSize}px`, height: `${writerSize}px` }"
        class="shrink-0"
        :aria-label="`Hướng dẫn viết chữ ${char}`"
      ></div>
      <span
        v-if="hasError"
        class="font-chinese text-[clamp(72px,14vw,118px)] leading-none text-[#7657d7]"
        lang="zh"
      >
        {{ text }}
      </span>
    </div>
    <p v-if="isLoading" class="mb-1 mt-1 text-[11px] text-[#898781]" role="status">
      Đang tải hướng dẫn nét...
    </p>
    <p v-else-if="hasError" class="mb-1 mt-1 text-center text-[10px] text-[#898781]">
      Chưa có dữ liệu nét cho chữ này; đang hiển thị chữ mẫu tĩnh.
    </p>
    <a-button
      v-else
      size="small"
      class="!mt-1 !h-8 !rounded-lg !border-[#e8e5de] !text-[11px]"
      @click="playSequence"
    >
      Phát lại nét
    </a-button>
  </div>
</template>
