import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import rehypeRaw from "rehype-raw";

import lazyLoadImages from "./src/plugins/lazy-load-images.mjs";

export default defineConfig({
    site: "https://something-i-noticed.pages.dev",

    integrations: [sitemap()],

    markdown: {
        processor: unified({
            rehypePlugins: [
                rehypeRaw,
                lazyLoadImages,
            ],
        }),
    },
});