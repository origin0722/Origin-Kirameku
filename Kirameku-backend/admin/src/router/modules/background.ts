import { background } from "@/router/enums";
const Layout = () => import("@/layout/index.vue");

export default {
  path: "/background",
  name: "Background",
  component: Layout,
  redirect: "/background/index",
  meta: {
    icon: "ri:image-line",
    title: "背景图片管理",
    rank: background
  },
  children: [
    {
      path: "/background/index",
      name: "BackgroundIndex",
      component: () => import("@/views/background/index.vue"),
      meta: {
        title: "背景图片管理"
      }
    }
  ]
} satisfies RouteConfigsTable;
