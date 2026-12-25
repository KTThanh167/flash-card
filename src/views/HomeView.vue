<script setup>
import { reactive, ref } from "vue";
import { DeleteOutlined, EditOutlined, PlusOutlined, PushpinFilled } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { isDefaultSet, makeId, orderedSets, saveSets, sets, STARTER_SET } from "../flashcardsStore";

const setModalOpen = ref(false);
const editingSetId = ref(null);
const setForm = reactive({ name: "" });

const primaryButtonClass =
  "!inline-flex !h-[46px] !items-center !justify-center !gap-2.5 !rounded-[10px] !border-[#7657d7] !bg-[#7657d7] !px-[19px] !text-[13px] !font-semibold !text-white !shadow-[0_7px_16px_rgba(118,87,215,.17)] transition-transform duration-200 hover:-translate-y-px hover:!border-[#6142c5] hover:!bg-[#6142c5]";

function openCreateSet() {
  editingSetId.value = null;
  setForm.name = "";
  setModalOpen.value = true;
}

function openRenameSet(set) {
  if (isDefaultSet(set)) {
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
    if (isDefaultSet(sets.value.find((item) => item.id === editingSetId.value))) return;
    const set = sets.value.find((item) => item.id === editingSetId.value);
    if (set) set.name = name;
  } else {
    sets.value.push({ id: makeId(), name, cards: [] });
  }
  if (saveSets()) {
    setModalOpen.value = false;
    message.success(editingSetId.value ? "Đã đổi tên bộ thẻ." : "Đã tạo bộ thẻ mới.");
  }
}

function deleteSet(setId) {
  if (isDefaultSet(sets.value.find((set) => set.id === setId))) {
    message.info("Bộ mặc định là bộ mẫu và không thể xóa.");
    return;
  }
  sets.value = sets.value.filter((set) => set.id !== setId);
  if (saveSets()) message.success("Đã xóa bộ thẻ.");
}
</script>

<template>
  <section>
    <section class="mb-[46px] flex items-end justify-between gap-6 max-sm:mb-8 max-sm:flex-col max-sm:items-start">
      <div>
        <span class="mb-[13px] block text-[10px] font-bold tracking-[1.65px] text-[#7657d7]">XIN CHÀO, BẠN HỌC</span>
        <h1 class="mb-[9px] text-[clamp(32px,5vw,46px)] leading-[1.1] tracking-[-2px]">Mỗi ngày một<br />chút tiếng Trung.</h1>
        <p class="mb-0 text-sm text-[#77756e]">Gom từ vựng thành từng bộ nhỏ. Học theo cách của bạn.</p>
      </div>
      <a-button type="primary" size="large" :class="primaryButtonClass" class="max-sm:w-full" @click="openCreateSet">
        Tạo bộ thẻ mới <PlusOutlined />
      </a-button>
    </section>

    <section>
      <div class="mb-[17px] flex items-center justify-between">
        <h2 class="m-0 text-sm font-bold">Các bộ thẻ của bạn</h2>
      </div>
      <div class="grid grid-cols-2 gap-[14px] max-sm:grid-cols-1">
        <article
          v-for="set in orderedSets"
          :key="set.id"
          :class="isDefaultSet(set)
            ? 'border-[#dcd3f7] bg-gradient-to-br from-[#f5f1ff] to-[#fffefa] shadow-[0_8px_24px_rgba(118,87,215,.08)]'
            : 'border-[#e7e2da] bg-[#fffefa] shadow-[0_5px_18px_rgba(56,49,39,.025)]'"
          class="relative rounded-[14px] border p-[20px]"
        >
          <RouterLink :to="`/sets/${set.id}`" class="block no-underline">
            <div v-if="isDefaultSet(set)" class="absolute right-[14px] top-[14px] inline-flex items-center gap-1.5 rounded-full border border-[#ded4f7] bg-[#eee8ff] px-2.5 py-1 text-[9px] font-bold tracking-[.8px] text-[#7657d7]">
              <PushpinFilled /> MẶC ĐỊNH
            </div>
            <strong class="mb-2 block text-[15px] text-[#242323]">{{ set.name }}</strong>
            <span class="text-xs text-[#898781]">{{ set.cards.length }} thẻ</span>
          </RouterLink>
          <div v-if="!isDefaultSet(set)" class="absolute right-[14px] top-[14px] flex gap-1">
            <a-button
              type="text"
              aria-label="Đổi tên bộ thẻ"
              class="!h-7 !min-w-7 !p-0 text-[#9c9992]"
              @click.stop="openRenameSet(set)"
            >
              <EditOutlined />
            </a-button>
            <a-button
              type="text"
              aria-label="Xóa bộ thẻ"
              class="!h-7 !min-w-7 !p-0 text-[#9c9992] hover:!text-[#c75445]"
              @click.stop="deleteSet(set.id)"
            >
              <DeleteOutlined />
            </a-button>
          </div>
        </article>
      </div>
    </section>

    <a-modal v-model:open="setModalOpen" :title="editingSetId ? 'Đổi tên bộ thẻ' : 'Tạo bộ thẻ mới'" :footer="null" centered destroy-on-close>
      <form @submit.prevent="submitSet">
        <label class="mb-[7px] block text-xs font-semibold" for="set-name">Tên bộ thẻ</label>
        <a-input id="set-name" v-model:value="setForm.name" :maxlength="80" required placeholder="Ví dụ: Bài 1 - Chào hỏi" />
        <div class="mt-5 flex justify-end gap-2">
          <a-button @click="setModalOpen = false">Hủy</a-button>
          <a-button type="primary" html-type="submit" :class="primaryButtonClass">{{ editingSetId ? "Lưu" : "Tạo bộ thẻ" }}</a-button>
        </div>
      </form>
    </a-modal>
  </section>
</template>
