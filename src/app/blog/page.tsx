import type { Metadata } from "next";

import { getPosts } from "@/lib/portfolio-api";

import { LoadError, PageHeader } from "@/components/page-header";
import { PostList } from "@/components/post-list";

export const metadata: Metadata = {
  title: "Ahmed · Blog",
};

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <main className="mt-5 mb-8 flex w-full flex-col gap-8 px-4 lg:w-3/4 lg:max-w-5xl">
      <PageHeader
        title="blog"
        count={posts?.length}
        hint="j/k select · enter read · mouse wheel to scroll · gb to go back"
      />

      {posts ? <PostList posts={posts} /> : <LoadError what="posts" />}
    </main>
  );
}
