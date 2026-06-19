"use client";

import { useParams } from "next/navigation";
import { PostEditPage } from "../../edit-form";

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  return <PostEditPage postId={Number(id)} />;
}
