import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Vite 配置：@ 指向 src，便于后续调整目录结构时无需改相对路径
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
  build: {
    // antd 组件库体积基本固定（gzip ≈ 300 kB），阈值调高避免误导性告警
    chunkSizeWarningLimit: 1200,
    // 第三方依赖单独分包，利于浏览器长缓存
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          antd: ['antd'],
          icons: ['@ant-design/icons'],
          charts: ['recharts'],
          dayjs: ['dayjs'],
        },
      },
    },
  },
});
