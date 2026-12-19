"use client";

import { useFormStatus } from "react-dom";

/** Submit button that asks for confirmation before a destructive action. */
export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="btn btn-sm border border-red-200 bg-white text-red-700 hover:bg-red-50"
    >
      {pending ? "…" : children}
    </button>
  );
}
