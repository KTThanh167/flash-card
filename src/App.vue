<script setup>
import { BookOutlined } from "@ant-design/icons-vue";
</script>

<template>
  <div
    class="mx-auto flex min-h-screen max-w-[1440px] flex-col overflow-x-hidden font-sans text-[#242323]"
  >
    <header
      class="mx-auto flex h-[82px] w-[min(1120px,calc(100%-64px))] items-center justify-between border-b border-black/[.08] max-sm:h-[68px] max-sm:w-[calc(100%-36px)]"
    >
      <RouterLink
        class="inline-flex items-center gap-2.5 text-[19px] font-bold tracking-[-.8px] text-[#242323] no-underline"
        to="/"
        aria-label="GÓC HỌC TẬP - Trang chủ"
      >
        <span
          class="grid size-[34px] place-items-center rounded-[11px] bg-[#7657d7] text-white"
        >
          <BookOutlined />
        </span>
        <span>GÓC HỌC TẬP</span>
      </RouterLink>
      <span
        class="inline-flex items-center gap-2 text-xs text-[#77756e] max-sm:text-[0px]"
      >
        <span class="size-[7px] rounded-full bg-[#7ab58c]"></span>
        Góc học tập của bạn
      </span>
    </header>

    <main
      class="mx-auto w-[min(1000px,calc(100%-64px))] flex-1 py-[66px] max-md:pt-[46px] max-sm:w-[calc(100%-36px)] max-sm:py-9"
      aria-live="polite"
    >
      <RouterView />
    </main>

    <footer
      class="mx-auto flex w-[min(1120px,calc(100%-64px))] justify-between border-t border-black/[.08] py-[18px] text-[11px] text-[#aaa69e] max-sm:w-[calc(100%-36px)] max-sm:gap-[10px] max-sm:text-[10px]"
    >
      <span>Học một chút mỗi ngày, tiến bộ mỗi ngày.</span>
      <span>Cùng học tiếng Trung, từng thẻ một.</span>
    </footer>
  </div>
</template>
