"use server";

import { API_URL } from "@/lib/portfolio-api";

export async function recordPostView(id: string) {
  // Server functions are publicly reachable; only forward well-formed Mongo ids.
  if (!/^[a-f\d]{24}$/i.test(id)) return;

  try {
    await fetch(`${API_URL}/blog/${id}/view`, { method: "PATCH", cache: "no-store" });
  } catch {
    // A missed view isn't worth surfacing to the reader.
  }
}
