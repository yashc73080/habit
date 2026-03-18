import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { getProgressData } from "@/lib/queries";
import { ProgressChart } from "@/components/progress-chart";

export default async function ProgressPage({
  params
}: {
  params: { groupId: string };
}) {
  const progress = await getProgressData(params.groupId, 30);

  if (!progress) {
    notFound();
  }

  return (
    <div className="mx-auto min-h-screen max-w-2xl space-y-6 p-4 pb-20">
      <div className="flex items-center gap-3">
        <Link
          href={`/group/${params.groupId}`}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-foreground/60 transition hover:bg-muted/80"
          aria-label="Back to group"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{progress.groupName}</h1>
          <p className="text-sm text-foreground/60">Progress Tracking</p>
        </div>
      </div>

      <ProgressChart progress={progress} />
    </div>
  );
}
