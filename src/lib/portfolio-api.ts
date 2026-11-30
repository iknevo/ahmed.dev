export const API_URL = "https://nevo.is-a.dev/api";

export type Project = {
  _id: string;
  name: string;
  year: number;
  liveUrl?: string;
  sourceCode?: string;
  description: string;
  features: string[];
  techStack: string[];
  thumbnail: string;
  slug: string;
};

export type StackItem = {
  _id: string;
  name: string;
  icon: string;
  type: string;
};

export type StackGroup = {
  type: string;
  items: StackItem[];
};

export type Experience = {
  _id: string;
  title: string;
  company: string;
  /** "MM/YYYY" */
  startDate: string;
  /** "MM/YYYY" or "Present" */
  endDate: string;
};

export type BlogPost = {
  _id: string;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  /** Cover image URL; empty string when the post has none. */
  image: string;
  hide?: boolean;
  views: number;
  readingTime: string;
  /** ISO timestamp */
  createdAt: string;
};

export type BlogPostWithContent = BlogPost & {
  /** Markdown body */
  doc: string;
};

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const json = (await res.json()) as { data: T };
    return json.data;
  } catch {
    return null;
  }
}

export const getProjects = () => get<Project[]>("/projects");
export const getStack = () => get<StackGroup[]>("/stack");
export const getExperience = () => get<Experience[]>("/experience");

export async function getPosts() {
  const posts = await get<BlogPost[]>("/blog");
  return posts?.filter((post) => !post.hide) ?? null;
}

export const getPost = (slug: string) =>
  get<BlogPostWithContent>(`/blog/${encodeURIComponent(slug)}`);
