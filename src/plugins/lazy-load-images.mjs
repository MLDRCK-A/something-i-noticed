import sharp from "sharp";
import { resolve, sep } from "node:path";
import { stat } from "node:fs/promises";

export default function lazyLoadImages() {
    const publicDirectory = resolve(process.cwd(), "public");
    const imageCache = new Map();

    async function getDimensions(src) {
        if (!src.startsWith("/") || src.startsWith("//")) {
            return null;
        }

        const pathname = src.split(/[?#]/, 1)[0];

        let decodedPath;

        try {
            decodedPath = decodeURIComponent(pathname);
        } catch {
            return null;
        }

        const filePath = resolve(publicDirectory, "." + decodedPath);

        if (!filePath.startsWith(publicDirectory + sep)) {
            return null;
        }

        try {
            const fileStats = await stat(filePath);
            const cacheKey = `${filePath}:${fileStats.mtimeMs}:${fileStats.size}`;

            if (!imageCache.has(cacheKey)) {
                const metadata = await sharp(filePath).metadata();

                imageCache.set(cacheKey, {
                    width: metadata.autoOrient?.width ?? metadata.width,
                    height: metadata.autoOrient?.height ?? metadata.height,
                });
            }

            return imageCache.get(cacheKey);
        } catch {
            return null;
        }
    }

    return async function (tree) {
        let imageCount = 0;

        async function visit(node) {
            if (node.type === "element" && node.tagName === "img") {
                node.properties ??= {};

                imageCount++;

                node.properties.loading ??=
                    imageCount === 1 ? "eager" : "lazy";

                node.properties.decoding ??= "async";

                const src = node.properties.src;

                if (
                    typeof src === "string" &&
                    (node.properties.width == null ||
                        node.properties.height == null)
                ) {
                    const dimensions = await getDimensions(src);

                    if (dimensions?.width && dimensions?.height) {
                        node.properties.width ??= dimensions.width;
                        node.properties.height ??= dimensions.height;
                    }
                }
            }

            if (node.children) {
                for (const child of node.children) {
                    await visit(child);
                }
            }
        }

        await visit(tree);
    };
}