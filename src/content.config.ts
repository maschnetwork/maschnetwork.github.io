import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      tags: z.array(z.string()).optional(),
      cover: z
        .object({
          image: image(),
          alt: z.string(),
          credit: z.string().optional(),
          creditUrl: z.string().url().optional(),
          sourceUrl: z.string().url().optional(),
        })
        .optional(),
    }),
});

export const collections = { blog };
