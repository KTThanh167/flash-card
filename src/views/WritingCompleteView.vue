<script setup>
import { computed, watch } from "vue";
import { useRoute } from "vue-router";
import { ArrowRightOutlined, CheckOutlined } from "@ant-design/icons-vue";
import {
  cardsFromWritingProgress,
  getSet,
  loadWritingProgress,
  writingCards,
  writingSummary,
} from "../flashcardsStore";

const route = useRoute();
const activeSet = computed(() => getSet(route.params.setId));
const primaryButtonClass =
  "!inline-flex !h-[46px] !items-center !justify-center !gap-2.5 !rounded-[10px] !border-[#7657d7] !bg-[#7657d7] !px-[19px] !text-[13px] !font-semibold !text-white";

watch(
  () => route.params.setId,
  (setId) => {
    const set = getSet(setId);
    const savedProgress = loadWritingProgress("check", setId);
    writingCards.value = set && savedProgress
      ? cardsFromWritingProgress(set, savedProgress)
      : [];
    writingSummary.value = Array.isArray(savedProgress?.summary)
      ? savedProgress.summary
      : [];
  },
  { immediate: true },
);
</script>

<template>
  <section class="mx-auto mt-[40px] max-w-[900px]">
    <div class="mb-7 text-center">
      <div class="mx-auto mb-[20px] grid size-[72px] place-items-center rounded-[22px] border border-[#e5dcff] bg-[#eee9ff] text-[32px] text-[#7657d7]"><CheckOutlined /></div>
      <span class="mb-[10px] block text-[10px] font-bold tracking-[1.65px] text-[#7657d7]">Kiểm tra viết hoàn tất</span>
      <h1 class="mb-2 text-[clamp(28px,5vw,38px)]">Bạn đã kiểm tra xong {{ writingCards.length }} chữ!</h1>
      <p class="mb-0 text-sm text-[#77756e]">Tổng kết bài kiểm tra viết của bạn.</p>
    </div>

    <div class="overflow-hidden rounded-[16px] border border-[#e7e2d9] bg-[#fffefa]">
      <div class="grid grid-cols-[56px_minmax(120px,1fr)_minmax(180px,1.4fr)_minmax(180px,1.4fr)] border-b border-[#e7e2d9] bg-[#f8f6f1] px-4 py-3 text-xs font-bold text-[#77756e] max-sm:grid-cols-[34px_minmax(90px,.8fr)_minmax(120px,1fr)_minmax(120px,1fr)] max-sm:px-2">
        <span>#</span><span>Từ vựng</span><span>Chữ bạn viết</span><span>Chữ kết quả</span>
      </div>
      <div v-for="(item, index) in writingSummary" :key="item.id" class="grid grid-cols-[56px_minmax(120px,1fr)_minmax(180px,1.4fr)_minmax(180px,1.4fr)] items-center gap-3 border-b border-[#eeeae3] px-4 py-3 last:border-b-0 max-sm:grid-cols-[34px_minmax(90px,.8fr)_minmax(120px,1fr)_minmax(120px,1fr)] max-sm:px-2">
        <span class="text-xs text-[#aaa69e]">{{ String(index + 1).padStart(2, "0") }}</span>
        <div class="min-w-0">
          <div class="font-chinese text-[22px]" lang="zh">{{ item.chinese }}</div>
          <div class="truncate text-[11px] text-[#7657d7]">{{ item.pinyin }}</div>
          <div class="truncate text-xs text-[#77756e]">{{ item.meaning }}</div>
        </div>
        <img :src="item.userImage" :alt="`Chữ bạn đã viết cho ${item.chinese}`" class="h-[150px] w-full rounded-[10px] border object-contain max-sm:h-[110px]" />
        <img :src="item.correctImage" :alt="`Chữ kết quả đúng của ${item.chinese}`" class="h-[150px] w-full rounded-[10px] border object-contain max-sm:h-[110px]" />
      </div>
    </div>

    <div class="mt-5 text-center">
      <RouterLink :to="activeSet ? `/sets/${activeSet.id}` : '/'">
        <a-button type="primary" :class="primaryButtonClass">Quay lại bộ thẻ <ArrowRightOutlined /></a-button>
      </RouterLink>
    </div>
  </section>
</template>
