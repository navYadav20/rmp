import { useState } from "react";
import { toast } from "sonner";

export function useCopyJobLink() {
  const [copiedId, setCopiedId] = useState<string | number | null>(null);

  const copyLink = (id: string | number) => {
    const origin = window.location.origin;
    const url = `${origin}/submit-job?jobid=${id}`;

    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success("Application link copied");

    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  return { copyLink, copiedId };
}
