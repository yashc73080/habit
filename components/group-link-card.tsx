"use client";

import { useState } from "react";

type GroupLinkCardProps = {
  groupId: string;
  groupName: string;
};

export function GroupLinkCard({ groupId, groupName }: GroupLinkCardProps) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/group/${groupId}` : "";

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-900">{groupName}</p>
          <p className="mt-1 truncate text-xs text-gray-500">{url}</p>
        </div>
        <button
          onClick={copyToClipboard}
          className="ml-4 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
        >
          {copied ? "Copied!" : "Copy Link"}
        </button>
      </div>
    </div>
  );
}
