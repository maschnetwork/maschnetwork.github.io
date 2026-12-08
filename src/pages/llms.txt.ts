import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { siteConfig } from "~/settings";

export async function GET(context: APIContext) {
  const site = context.site?.toString().replace(/\/$/, "") ?? "";

  const posts = (await getCollection("blog")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const pages = [
    ["Blog", "/blog/"],
    ["Work", "/work/"],
    ["About", "/about/"],
    ["Imprint", "/imprint/"],
  ];

  const lines = [
    `# ${siteConfig.title}`,
    "",
    `> ${siteConfig.description}`,
    "",
    siteConfig.author.summary,
    "",
    "## Pages",
    "",
    ...pages.map(([label, path]) => `- [${label}](${site}${path})`),
    "",
    ...(posts.length > 0
      ? [
          "## Blog Posts",
          "",
          ...posts.map(
            (post) =>
              `- [${post.data.title}](${site}/blog/${post.id}/): ${post.data.description}`,
          ),
          "",
        ]
      : []),
    "## Links",
    "",
    ...siteConfig.author.sameAs.map((url) => {
      const label = url.includes("github")
        ? "GitHub"
        : url.includes("linkedin")
          ? "LinkedIn"
          : url.includes("x.com") || url.includes("twitter")
            ? "X"
            : url;
      return `- [${label}](${url})`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
