"use client";

import Link from "next/link";

import type { BlogPost } from "@/lib/portfolio-api";
import { postFinderItems } from "@/lib/post-finder-items";

import { useFinderSource } from "@/components/finder-source";
import { PostMeta, PostTags } from "@/components/post-meta";

import { useModeStore } from "@/state/mode-store";

export function PostList({ posts }: { posts: BlogPost[] }) {
  const setFocusedIndex = useModeStore((state) => state.setFocusedIndex);
  useFinderSource("blog", postFinderItems(posts));

  return (
    <ul className="flex flex-col gap-4">
      {posts.map((post, index) => (
        <li key={post._id} className="scroll-mt-4">
          <Link
            href={`/blog/${post.slug}`}
            data-nav-item
            onFocus={() => setFocusedIndex(index)}
            className="group focus:border-normal flex flex-col gap-2 border border-[#313346] p-4 transition-colors hover:border-[#4a4d66] focus:outline-none"
          >
            <div className="flex items-baseline gap-3">
              <span className="text-foreground/30 text-sm">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="group-hover:text-normal group-focus:text-normal truncate text-lg font-bold lg:text-xl">
                {post.title}
              </h2>
            </div>

            <PostMeta post={post} className="text-sm" />

            <p className="text-foreground/70 line-clamp-2 text-sm whitespace-pre-line">
              {post.summary}
            </p>

            <div className="flex items-center gap-4 pt-1">
              <PostTags
                tags={post.tags}
                className="min-w-0 flex-1 flex-nowrap overflow-hidden mask-[linear-gradient(to_right,black_80%,transparent)]"
              />

              <span className="text-foreground/60 group-hover:text-foreground group-focus:text-foreground ml-auto shrink-0 px-2 py-1 text-sm whitespace-nowrap group-hover:bg-[#313346] group-focus:bg-[#313346]">
                ▸ read
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
