"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { createGroupAction } from "@/lib/actions";

export function LandingPage() {
  const router = useRouter();
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");
  const [joinGroupId, setJoinGroupId] = useState("");

  async function handleCreateGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError("");

    const formData = new FormData(e.currentTarget);
    const result = await createGroupAction(formData);

    if (result.error) {
      setCreateError(result.error);
      setCreateLoading(false);
      return;
    }

    if (result.data?.groupId) {
      router.push(`/group/${result.data.groupId}`);
    }
  }

  function handleJoinGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (joinGroupId.trim()) {
      router.push(`/group/${joinGroupId.trim()}`);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Habit House</h1>
          <p className="mt-2 text-sm text-gray-600">
            Track habits together with your group
          </p>
        </div>

        <div className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold">Create New Group</h2>
            <form onSubmit={handleCreateGroup} className="mt-4 space-y-4">
              <div>
                <label htmlFor="groupName" className="block text-sm font-medium text-gray-700">
                  Group Name
                </label>
                <input
                  id="groupName"
                  name="name"
                  type="text"
                  required
                  disabled={createLoading}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50"
                  placeholder="My Habit Group"
                />
              </div>

              {createError && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                  {createError}
                </div>
              )}

              <button
                type="submit"
                disabled={createLoading}
                className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400"
              >
                {createLoading ? "Creating..." : "Create Group"}
              </button>
            </form>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-gray-500">Or</span>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold">Join Existing Group</h2>
            <form onSubmit={handleJoinGroup} className="mt-4 space-y-4">
              <div>
                <label htmlFor="groupId" className="block text-sm font-medium text-gray-700">
                  Group ID
                </label>
                <input
                  id="groupId"
                  type="text"
                  required
                  value={joinGroupId}
                  onChange={(e) => setJoinGroupId(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="Paste group ID or URL"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Join Group
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
