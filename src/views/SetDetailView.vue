<script setup>
import { computed, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowLeftOutlined, DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { getSet, isDefaultSet, makeId, saveSets } from "../flashcardsStore";

const route = useRoute();
const router = useRouter();
const activeSet = computed(() => getSet(route.params.setId));
const cardModalOpen = ref(false);
const setModalOpen = ref(false);
const setForm = reactive({ name: "" });
const cardForm = reactive({ chinese: "", pinyin: "", meaning: "" });

const primaryButtonClass =
  "!inline-flex !h-[46px] !items-center !justify-center !gap-2.5 !rounded-[10px] !border-[#7657d7] !bg-[#7657d7] !px-[19px] !text-[13px] !font-semibold !text-white";
const outlineButtonClass =
  "!inline-flex !h-[42px] !items-center !justify-center !gap-2 !rounded-[10px] !border-[#e8e5de] !bg-[#fffefa] !px-4 !text-[13px] !font-semibold";

function openRenameSet() {
  if (!activeSet.value || isDefaultSet(activeSet.value)) {
    message.info("Bộ mặc định là bộ mẫu và không thể chỉnh sửa.");
    return;
  }
  setForm.name = activeSet.value.name;
  setModalOpen.value = true;
}

function submitSetName() {
  if (!activeSet.value || isDefaultSet(activeSet.value)) return;
  const name = setForm.name.trim();
  if (!name) return;
  activeSet.value.name = name;
  if (saveSets()) setModalOpen.value = false;
}

function openNewCard() {
  if (!activeSet.value || isDefaultSet(activeSet.value)) {
    message.info("Bộ mặc định là bộ mẫu và không thể chỉnh sửa.");
    return;
  }
  cardForm.chinese = "";
  cardForm.pinyin = "";
  cardForm.meaning = "";
  cardModalOpen.value = true;
}

function submitCard() {
  if (!activeSet.value || isDefaultSet(activeSet.value)) return;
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

function deleteCard(cardId) {
  if (!activeSet.value || isDefaultSet(activeSet.value)) return;
  activeSet.value.cards = activeSet.value.cards.filter((card) => card.id !== cardId);
  if (saveSets()) message.success("Đã xóa thẻ.");
}
</script>

<template>
  <section v-if="activeSet">
    <nav class="mb-[30px] flex items-center gap-[9px] text-xs text-[#aaa69e]">
      <RouterLink to="/" class="text-[#77756e] no-underline"><ArrowLeftOutlined /> Tất cả bộ thẻ</RouterLink>
      <span>/</span><span class="text-[#242323]">{{ activeSet.name }}</span>
    </nav>

    <section class="mb-7 flex items-end justify-between gap-5 max-md:items-start max-md:flex-col">
      <div>
        <span class="mb-[13px] block text-[10px] font-bold tracking-[1.65px] text-[#7657d7]">BỘ TỪ VỰNG</span>
        <h1 class="mb-2 text-[clamp(28px,4vw,38px)] tracking-[-1.5px]">{{ activeSet.name }}</h1>
        <p class="mb-0 text-[13px] text-[#898781]">{{ activeSet.cards.length }} từ vựng trong bộ</p>
      </div>
      <div v-if="!isDefaultSet(activeSet)" class="flex gap-[9px] max-sm:w-full">
        <a-button :class="outlineButtonClass" class="max-sm:flex-1" @click="openRenameSet"><EditOutlined /> Đổi tên</a-button>
        <a-button type="primary" :class="primaryButtonClass" class="max-sm:flex-1" @click="openNewCard"><PlusOutlined /> Thêm thẻ</a-button>
      </div>
    </section>

    <section class="mb-[29px] flex items-center justify-between gap-5 rounded-[14px] border border-[#e6defe] bg-gradient-to-r from-[#f1edff] to-[#faf8ff] px-[22px] py-[19px] max-sm:flex-col max-sm:items-start max-sm:p-4">
      <div>
        <strong class="mb-1 block text-[13px]">Chọn cách học phù hợp</strong>
        <span class="text-xs text-[#77718d]">Luyện viết theo thứ tự hoặc kiểm tra khả năng nhớ chữ Hán.</span>
      </div>
      <div class="flex flex-wrap gap-[9px] max-sm:w-full">
        <RouterLink :to="`/sets/${activeSet.id}/practice-writing`" class="max-sm:flex-1">
          <a-button :class="outlineButtonClass" :disabled="!activeSet.cards.length" class="max-sm:w-full">Luyện chữ Hán</a-button>
        </RouterLink>
        <RouterLink :to="`/sets/${activeSet.id}/check-writing`" class="max-sm:flex-1">
          <a-button type="primary" :class="primaryButtonClass" :disabled="!activeSet.cards.length" class="max-sm:w-full">Kiểm tra viết</a-button>
        </RouterLink>
      </div>
    </section>

    <section>
      <div class="mb-3 flex items-center justify-between">
        <h2 class="m-0 text-sm font-bold">Các thẻ trong bộ</h2>
        <span class="text-xs text-[#898781]">{{ activeSet.cards.length }} thẻ</span>
      </div>
      <div v-if="activeSet.cards.length" class="grid gap-[9px]">
        <article v-for="(card, index) in activeSet.cards" :key="card.id" class="grid grid-cols-[38px_minmax(100px,.9fr)_minmax(100px,1.3fr)_auto_32px] items-center gap-[14px] rounded-xl border border-[#e8e5de] bg-[#fffefa] px-[15px] py-[13px] max-sm:grid-cols-[20px_minmax(0,1fr)_minmax(0,1fr)_32px_28px] max-sm:gap-[6px] max-sm:px-[7px]">
          <span class="text-[11px] text-[#b0aca4]">{{ String(index + 1).padStart(2, "0") }}</span>
          <div class="flex min-w-0 items-baseline gap-2">
            <span class="shrink-0 font-chinese text-[21px] max-sm:text-[19px]" lang="zh">{{ card.chinese }}</span>
            <span class="min-w-0 truncate text-xs text-[#77756e]">{{ card.pinyin }}</span>
          </div>
          <span class="min-w-0 text-[13px] text-[#45433f]">{{ card.meaning }}</span>
          <RouterLink :to="{ name: 'writing-practice-card', params: { setId: activeSet.id, cardId: card.id } }">
            <a-button
              size="small"
              :aria-label="`Tập viết từ ${card.chinese}`"
              class="!h-[34px] !rounded-lg !border-[#e8e5de] !px-2 !text-[11px]"
            >
              <EditOutlined /><span class="max-sm:hidden">Tập viết</span>
            </a-button>
          </RouterLink>
          <a-popconfirm v-if="!isDefaultSet(activeSet)" title="Xóa thẻ này?" ok-text="Xóa" cancel-text="Hủy" @confirm="deleteCard(card.id)">
            <a-button aria-label="Xóa thẻ"><DeleteOutlined /></a-button>
          </a-popconfirm>
        </article>
      </div>
    </section>

    <a-modal v-model:open="cardModalOpen" title="Thêm thẻ mới" :footer="null" centered destroy-on-close>
      <form @submit.prevent="submitCard" class="space-y-3">
        <a-input v-model:value="cardForm.chinese" lang="zh" placeholder="Chữ Hán" required />
        <a-input v-model:value="cardForm.pinyin" placeholder="Phiên âm" required />
        <a-input v-model:value="cardForm.meaning" placeholder="Nghĩa tiếng Việt" required />
        <div class="flex justify-end gap-2">
          <a-button @click="cardModalOpen = false">Hủy</a-button>
          <a-button type="primary" html-type="submit" :class="primaryButtonClass">Thêm thẻ <PlusOutlined /></a-button>
        </div>
      </form>
    </a-modal>

    <a-modal v-model:open="setModalOpen" title="Đổi tên bộ thẻ" :footer="null" centered destroy-on-close>
      <form @submit.prevent="submitSetName">
        <a-input v-model:value="setForm.name" :maxlength="80" required />
        <div class="mt-5 flex justify-end">
          <a-button type="primary" html-type="submit" :class="primaryButtonClass">Lưu</a-button>
        </div>
      </form>
    </a-modal>
  </section>
  <section v-else class="text-center">
    <h1>Không tìm thấy bộ thẻ</h1>
    <RouterLink to="/">Quay về trang chủ</RouterLink>
  </section>
</template>
