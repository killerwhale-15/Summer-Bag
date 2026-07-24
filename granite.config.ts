import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "whats-in-my-summer-bag",
  brand: {
    displayName: "왓츠 인 섬머 백", // 화면에 노출될 앱의 한글 이름으로 바꿔주세요.
    primaryColor: "#3182F6", // 화면에 노출될 앱의 기본 색상으로 바꿔주세요.
    icon: "https://static.toss.im/appsintoss/58297/e3a2e5cc-d448-4aa2-99d6-80e969696943.png", // 화면에 노출될 앱의 아이콘 이미지 주소로 바꿔주세요.
  },
  web: {
    host: "localhost",
    port: 5173,
    commands: {
      dev: "vite dev",
      build: "vite build",
    },
  },
  permissions: [],
  outdir: "dist",
  webViewProps: {
    type: "partner",
  },
});
