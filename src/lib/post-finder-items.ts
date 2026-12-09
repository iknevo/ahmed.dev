import { format, isValid } from "date-fns";

import type { BlogPost } from "@/lib/portfolio-api";

import type { FinderItem } from "@/state/finder-store";

/** Blog posts as fuzzy finder items. Plain data, so server pages can pass it to <FinderSource>. */
export function postFinderItems(posts: BlogPost[]): FinderItem[] {
  return posts.map((post) => {
    const date = new Date(post.createdAt);
    return {
      id: post._id,
      label: post.title,
      hint: isValid(date) ? format(date, "MMM d, yyyy") : undefined,
      href: `/blog/${post.slug}`,
    };
  });
}
