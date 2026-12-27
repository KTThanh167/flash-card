import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import SetDetailView from "../views/SetDetailView.vue";
import PracticeWritingView from "../views/PracticeWritingView.vue";
import WritingView from "../views/WritingView.vue";
import WritingCompleteView from "../views/WritingCompleteView.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/sets/:setId", name: "set-detail", component: SetDetailView },
    { path: "/sets/:setId/study", redirect: (to) => `/sets/${to.params.setId}` },
    { path: "/sets/:setId/practice-writing/:cardId", name: "writing-practice-card", component: PracticeWritingView },
    { path: "/sets/:setId/practice-writing", name: "writing-practice", component: PracticeWritingView },
    { path: "/sets/:setId/check-writing", name: "writing-check", component: WritingView },
    { path: "/sets/:setId/check-writing/complete", name: "writing-check-complete", component: WritingCompleteView },
    { path: "/sets/:setId/writing", redirect: (to) => `/sets/${to.params.setId}/check-writing` },
    { path: "/sets/:setId/writing/complete", redirect: (to) => `/sets/${to.params.setId}/check-writing/complete` },
  ],
});

export default router;
