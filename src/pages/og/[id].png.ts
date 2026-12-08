import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { renderOgCard } from "~/utils/og";

export async function getStaticPaths() {
  const posts = await getCollection("blog");
  return posts.map((post) => ({
    params: { id: post.id },
    props: { post },
  }));
}

export async function GET({ props }: APIContext) {
  const { post } = props as {
    post: Awaited<ReturnType<typeof getCollection>>[number];
  };

  const date = post.data.pubDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const png = await renderOgCard({
    label: "BLOG",
    title: post.data.title,
    description: post.data.description,
    date,
  });

  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
}
