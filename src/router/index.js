import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import SetDetailView from "../views/SetDetailView.vue";
import StudyView from "../views/StudyView.vue";
import WritingView from "../views/WritingView.vue";
import WritingCompleteView from "../views/WritingCompleteView.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/sets/:setId", name: "set-detail", component: SetDetailView },
    { path: "/sets/:setId/study", name: "study", component: StudyView },
    { path: "/sets/:setId/writing", name: "writing", component: WritingView },
    { path: "/sets/:setId/writing/complete", name: "writing-complete", component: WritingCompleteView },
  ],
});

export default router;
