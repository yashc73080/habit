"use client";

import { useState } from "react";

import { createPersonAction } from "@/lib/actions";

type AddPersonFormProps = {
  groupId: string;
  onSuccess: (personId: string) => void;
};

export function AddPersonForm({ groupId, onSuccess }: AddPersonFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    formData.append("groupId", groupId);

    const result = await createPersonAction(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (result.data?.personId) {
      onSuccess(result.data.personId);
    }
  }

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-6">
      <h2 className="text-lg font-semibold text-gray-900">Add Yourself to this Group</h2>
      <p className="mt-1 text-sm text-gray-600">
        Enter your name to join and start tracking habits
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="personName" className="block text-sm font-medium text-gray-700">
            Your Name
          </label>
          <input
            id="personName"
            name="name"
            type="text"
            required
            disabled={loading}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50"
            placeholder="Alex"
          />
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400"
        >
          {loading ? "Adding..." : "Add Me"}
        </button>
      </form>
    </div>
  );
}
