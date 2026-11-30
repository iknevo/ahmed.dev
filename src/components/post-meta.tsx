import { format, isValid } from "date-fns";

import type { BlogPost } from "@/lib/portfolio-api";

export function PostMeta({ post, className = "" }: { post: BlogPost; className?: string }) {
  const date = new Date(post.createdAt);

  return (
    <p className={`text-foreground/50 flex flex-wrap items-center gap-x-2 ${className}`}>
      {isValid(date) && <time dateTime={post.createdAt}>{format(date, "MMM d, yyyy")}</time>}
      <span aria-hidden>·</span>
      <span>{post.readingTime}</span>
      {post.views > 0 && (
        <>
          <span aria-hidden>·</span>
          <span>
            {post.views} {post.views === 1 ? "view" : "views"}
          </span>
        </>
      )}
    </p>
  );
}

export function PostTags({ tags, className }: { tags: string[]; className: string }) {
  return (
    <ul className={`flex gap-1.5 text-xs ${className}`}>
      {tags.map((tag) => (
        <li key={tag} className="text-normal shrink-0 bg-[#1f2130] px-1.5 py-0.5 whitespace-nowrap">
          #{tag}
        </li>
      ))}
    </ul>
  );
}
