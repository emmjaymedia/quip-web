import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireActiveMember } from "@/lib/auth";
import { WritePost } from "@/components/RoomForms";
import { PreviewNotice } from "@/components/ui";

export const metadata = { title: "Write a post" };

export default async function NewThread() {
  await requireActiveMember("/rooms/new");
  return (
    <div className="mx-auto grid max-w-[1200px] gap-6 px-5 py-10 md:px-10 lg:py-12">
      <Link href="/rooms" className="inline-flex min-h-11 w-fit items-center gap-2 t-label-m text-[var(--text-brand)]"><ArrowLeft className="size-4" /> Back to the room</Link>
      <h1 className="t-h1">Write a post</h1>
      <PreviewNotice />
      <WritePost />
    </div>
  );
}
