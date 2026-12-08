export function tagToSlug(tag: string): string {
  return tag.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function getUniqueTags(
  posts: { data: { tags?: string[] } }[],
): string[] {
  return [...new Set(posts.flatMap((post) => post.data.tags ?? []))];
}
