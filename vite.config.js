import { defineConfig } from 'vite';
import { cloudDrop } from 'vite-plugin-clouddrop';

export default defineConfig({
  plugins: [cloudDrop()],
  server: {
    port: 3000,
    open: true,
  },
});
