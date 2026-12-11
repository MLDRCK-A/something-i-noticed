import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const pieces = defineCollection({
	loader: glob({
		pattern: "**/*.md",
		base: "./src/data/pieces",
	}),

	schema: z
		.object({
			number: z.number(),
			title: z.string(),
			coverImage: z.string().optional(),
			coverImageAlt: z.string().optional(),
			description: z.string(),
			published: z.coerce.date().optional(),
			draft: z.boolean().default(false),
			socialImage: z.string().optional(),
			socialImageAlt: z.string().optional(),
			readingTimeLabel: z.string().optional(),
			tableOfContents: z.boolean().optional(),

			epilogue: z
				.object({
					message: z.string().default("Thanks for reading."),
					supportText: z.string().optional(),
					image: z.string().default("/images/site/support-caveman.webp"),
					imageAlt: z.string().default("A friendly caveman giving a thumbs-up"),
					showSupport: z.boolean().default(false),
				})
				.prefault({}),
		})
		.refine((piece) => piece.draft || piece.published, {
			message: "Published pieces must have a publication date.",
			path: ["published"],
		}),
});

const entries = defineCollection({
	loader: glob({
		pattern: "**/*.md",
		base: "./src/data/entries",
	}),

	schema: z
		.object({
			title: z.string(),
			description: z.string().optional(),
			published: z.coerce.date().optional(),
			draft: z.boolean().default(false),

			coverImage: z.string().optional(),
			coverImageAlt: z.string().optional(),

			socialImage: z.string().optional(),
			socialImageAlt: z.string().optional(),
		})
		.refine((entry) => entry.draft || entry.published, {
			message: "Published entries must have a publication date.",
			path: ["published"],
		}),
});

export const collections = { pieces, entries };
