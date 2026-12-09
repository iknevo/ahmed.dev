import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { type BlogPost, getPost, getPosts } from "@/lib/portfolio-api";
import { postFinderItems } from "@/lib/post-finder-items";

import { FinderSource } from "@/components/finder-source";
import { PageHeader } from "@/components/page-header";
import { PostContent } from "@/components/post-content";
import { PostMeta, PostTags } from "@/components/post-meta";
import { TrackPostView } from "@/components/track-post-view";

export async function generateStaticParams() {
  const posts = await getPosts();
  return (posts ?? []).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  return {
    title: post ? `Ahmed · ${post.title}` : "Ahmed · Blog",
    description: post?.summary,
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getPost(slug), getPosts()]);
  if (!post || post.hide) notFound();

  // The API lists newest first, so "previous" is the next entry in the list.
  const index = posts?.findIndex((p) => p.slug === post.slug) ?? -1;
  const previous = index >= 0 ? posts?.[index + 1] : undefined;
  const next = index > 0 ? posts?.[index - 1] : undefined;

  return (
    <main className="mt-5 mb-8 flex w-full flex-col gap-8 px-4 lg:w-3/4 lg:max-w-5xl">
      <TrackPostView postId={post._id} />
      {posts && <FinderSource title="blog" items={postFinderItems(posts)} />}
      <PageHeader />

      <article className="flex flex-col gap-6 select-text">
        <header className="flex flex-col gap-3 border-b border-[#313346] pb-6">
          <h1 className="text-2xl font-bold lg:text-4xl">{post.title}</h1>
          <PostMeta post={post} className="text-sm lg:text-base" />
          <PostTags tags={post.tags} className="flex-wrap" />
        </header>

        <p className="text-foreground/90 text-base whitespace-pre-line lg:text-xl">
          {post.summary}
        </p>

        {post.image && (
          <Image
            src={post.image}
            alt=""
            width={1600}
            height={900}
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="h-auto w-full border border-[#313346]"
          />
        )}

        <PostContent markdown={post.doc} />
      </article>

      {(previous || next) && (
        <nav
          aria-label="More posts"
          className="grid gap-4 border-t border-[#313346] pt-6 sm:grid-cols-2"
        >
          {previous && <AdjacentPost post={previous} direction="previous" />}
          {next && <AdjacentPost post={next} direction="next" />}
        </nav>
      )}
    </main>
  );
}

// No data-nav-item: on post pages j/k scrolls, and nav items would turn it into selection.
function AdjacentPost({ post, direction }: { post: BlogPost; direction: "previous" | "next" }) {
  const isNext = direction === "next";

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group focus:border-normal flex flex-col gap-1 border border-[#313346] p-4 transition-colors hover:border-[#4a4d66] focus:outline-none ${
        isNext ? "text-right sm:col-start-2" : ""
      }`}
    >
      <span className="text-foreground/50 text-sm">{isNext ? "next →" : "← previous"}</span>
      <span className="group-hover:text-normal group-focus:text-normal font-bold">
        {post.title}
      </span>
    </Link>
  );
}
