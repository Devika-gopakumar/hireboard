"use client";

import { signIn } from "next-auth/react";

export function GoogleLoginButton({ disabled = false }: { disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
      className="inline-flex items-center justify-center gap-3 rounded-md border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-900 shadow-sm transition hover:border-gray-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:hover:border-gray-200 disabled:hover:shadow-sm"
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gray-200 text-xs font-semibold">
        G
      </span>
      Continue with Google
    </button>
  );
}
