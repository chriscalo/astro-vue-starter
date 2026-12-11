// Full Astro Configuration API Documentation:
// https://docs.astro.build/en/reference/configuration-reference/
import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";

export default defineConfig({
  integrations: [
    vue(),
  ],
});
