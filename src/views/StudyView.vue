<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowLeftOutlined, ArrowRightOutlined, CheckOutlined, SwapOutlined } from "@ant-design/icons-vue";
import { getSet, shuffle } from "../flashcardsStore";

const route = useRoute();
const router = useRouter();
const activeSet = computed(() => getSet(route.params.setId));
const cards = ref(activeSet.value ? shuffle(activeSet.value.cards) : []);
const index = ref(0);
const showingMeaning = ref(false);
const complete = ref(false);
const currentCard = computed(() => cards.value[index.value] ?? null);
const progress = computed(() => cards.value.length ? Math.round((index.value / cards.value.length) * 100) : 0);

const primaryButtonClass =
  "!inline-flex !h-[46px] !items-center !justify-center !gap-2.5 !rounded-[10px] !border-[#7657d7] !bg-[#7657d7] !px-[19px] !text-[13px] !font-semibold !text-white";
const outlineButtonClass =
  "!inline-flex !h-[42px] !items-center !justify-center !gap-2 !rounded-[10px] !border-[#e8e5de] !bg-[#fffefa] !px-4 !text-[13px] !font-semibold";

function toggleCard() {
  showingMeaning.value = !showingMeaning.value;
}

function nextCard() {
  if (index.value >= cards.value.length - 1) {
    complete.value = true;
    return;
  }
  index.value += 1;
  showingMeaning.value = false;
}

function previousCard() {
  if (index.value === 0) return;
  index.value -= 1;
  showingMeaning.value = false;
}
</script>

<template>
  <section v-if="activeSet">
    <nav class="mb-[30px] flex items-center gap-[9px] text-xs text-[#aaa69e]">
      <RouterLink to="/" class="text-[#77756e] no-underline">Tất cả bộ thẻ</RouterLink>
      <span>/</span>
      <RouterLink :to="`/sets/${activeSet.id}`" class="text-[#77756e] no-underline">{{ activeSet.name }}</RouterLink>
      <span>/</span><span class="text-[#242323]">Ôn tập</span>
    </nav>

    <section v-if="!complete && currentCard" class="mx-auto max-w-[650px]">
      <div class="mb-[22px] flex items-center justify-between">
        <h1 class="m-0 text-xl font-bold">{{ activeSet.name }}</h1>
        <RouterLink :to="`/sets/${activeSet.id}`" class="text-xs text-[#77756e] no-underline"><ArrowLeftOutlined /> Thoát ôn tập</RouterLink>
      </div>
      <a-progress :percent="progress" :show-info="false" class="mb-[22px] [&_.ant-progress-inner]:!bg-[#e9e6df] [&_.ant-progress-bg]:!bg-[#7657d7]" />
      <p class="mb-[11px] text-center text-xs text-[#898781]">Thẻ {{ index + 1 }} / {{ cards.length }}</p>
      <button class="flashcard relative flex min-h-[335px] w-full flex-col items-center justify-center rounded-[20px] border border-[#e7e2d9] bg-[#fffefa] p-[34px] text-center shadow-[0_14px_40px_rgba(56,49,39,.06)]" type="button" @click="toggleCard">
        <template v-if="!showingMeaning">
          <span class="absolute top-4 text-[10px] font-bold tracking-[1.4px] text-[#aaa69e]">CHỮ TRUNG QUỐC</span>
          <span class="font-chinese text-[clamp(58px,11vw,86px)] leading-[1.15]" lang="zh">{{ currentCard.chinese }}</span>
          <span class="mt-[13px] text-[19px] text-[#7657d7]">{{ currentCard.pinyin }}</span>
          <span class="absolute bottom-5 text-[11px] text-[#aaa69e]"><SwapOutlined /> Chạm để xem nghĩa</span>
        </template>
        <template v-else>
          <span class="absolute top-4 text-[10px] font-bold tracking-[1.4px] text-[#aaa69e]">NGHĨA TIẾNG VIỆT</span>
          <span class="text-[clamp(28px,6vw,40px)] font-semibold">{{ currentCard.meaning }}</span>
          <span class="absolute bottom-5 text-[11px] text-[#aaa69e]"><SwapOutlined /> Chạm để xem chữ Trung</span>
        </template>
      </button>
      <div class="mt-[17px] flex justify-center gap-[10px]">
        <a-button :class="outlineButtonClass" :disabled="index === 0" @click="previousCard"><ArrowLeftOutlined /> Thẻ trước</a-button>
        <a-button type="primary" :class="primaryButtonClass" @click="nextCard">
          {{ index === cards.length - 1 ? "Hoàn thành" : "Thẻ tiếp theo" }} <ArrowRightOutlined />
        </a-button>
      </div>
    </section>

    <section v-else class="mx-auto mt-[88px] max-w-[520px] text-center">
      <div class="mx-auto mb-[25px] grid size-[88px] place-items-center rounded-[26px] border border-[#e5dcff] bg-[#eee9ff] text-[38px] text-[#7657d7]"><CheckOutlined /></div>
      <h1 class="mb-3 text-[clamp(30px,5vw,40px)]">Chúc mừng bạn đã ôn tập thành công!</h1>
      <p class="mb-[25px] text-sm text-[#77756e]">Bạn vừa ôn xong {{ cards.length }} thẻ trong bộ “{{ activeSet.name }}”.</p>
      <RouterLink to="/"><a-button type="primary" :class="primaryButtonClass">Quay lại các bộ thẻ <ArrowRightOutlined /></a-button></RouterLink>
    </section>
  </section>
</template>
