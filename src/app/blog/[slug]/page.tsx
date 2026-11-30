import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { getPost, getPosts } from "@/lib/portfolio-api";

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
  const post = await getPost(slug);
  if (!post || post.hide) notFound();

  return (
    <main className="mt-5 mb-8 flex w-full flex-col gap-8 px-4 lg:w-3/4 lg:max-w-5xl">
      <TrackPostView postId={post._id} />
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
    </main>
  );
}
