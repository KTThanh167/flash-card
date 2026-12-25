import { createApp } from "vue";
import { Button, Input, Modal, Popconfirm, Progress, Tooltip } from "ant-design-vue";
import "ant-design-vue/dist/reset.css";
import "./tailwind.css";
import App from "./App.vue";
import router from "./router";

const app = createApp(App);

app.component("AButton", Button);
app.component("AInput", Input);
app.component("AModal", Modal);
app.component("APopconfirm", Popconfirm);
app.component("AProgress", Progress);
app.component("ATooltip", Tooltip);
app.use(router);
app.mount("#app");
