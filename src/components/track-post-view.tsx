"use client";

import { useEffect } from "react";

import { recordPostView } from "@/lib/post-views";

export function TrackPostView({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `viewed_${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch (err) {
      console.error(err);
    }
    void recordPostView(postId);
  }, [postId]);

  return null;
}
