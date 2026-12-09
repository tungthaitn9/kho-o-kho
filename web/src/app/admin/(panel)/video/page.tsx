import type { Metadata } from "next";
import { getVideoStatus } from "@/app/admin/actions";
import { VideoPanel } from "@/components/admin/VideoPanel";
import { PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Video" };

export default async function VideoPage() {
  const status = await getVideoStatus(); // tự kiểm tra quyền admin
  return (
    <>
      <PageTitle>Video giới thiệu</PageTitle>
      <VideoPanel initial={status} />
    </>
  );
}
