import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          aboutus: path.resolve(__dirname, 'aboutus.html'),
          account: path.resolve(__dirname, 'account.html'),
          admin: path.resolve(__dirname, 'admin.html'),
          cart: path.resolve(__dirname, 'cart.html'),
          checkout: path.resolve(__dirname, 'checkout.html'),
          contact: path.resolve(__dirname, 'contact.html'),
          landing: path.resolve(__dirname, 'landing.html'),
          login: path.resolve(__dirname, 'login.html'),
          offers: path.resolve(__dirname, 'offers.html'),
          orders: path.resolve(__dirname, 'orders.html'),
          register: path.resolve(__dirname, 'register.html'),
          shop: path.resolve(__dirname, 'shop.html'),
          wishlist: path.resolve(__dirname, 'wishlist.html'),
        }
      }
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
