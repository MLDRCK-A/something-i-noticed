import rss from "@astrojs/rss";
import { getCollection } from "astro:content";

export async function GET(context) {
	const pieces = (await getCollection("pieces"))
		.filter((piece) => !piece.data.draft && piece.data.published)
		.map((piece) => ({
			title: piece.data.title,
			description: piece.data.description,
			pubDate: piece.data.published,
			link: `/pieces/${piece.id}/`,
		}));

	const entries = (await getCollection("entries"))
		.filter((entry) => !entry.data.draft && entry.data.published)
		.map((entry) => ({
			title: entry.data.title,
			description: entry.data.description ?? "",
			pubDate: entry.data.published,
			link: `/entries/${entry.id}/`,
		}));

	const items = [...pieces, ...entries].sort(
		(a, b) => b.pubDate.getTime() - a.pubDate.getTime(),
	);

	return rss({
		title: "Something I Noticed",
		description: "Things I notice, and where they take me.",
		site: context.site,
		items,
	});
}