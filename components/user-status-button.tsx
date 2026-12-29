"use client";

import { useState, useTransition } from "react";
import { setUserActiveAction } from "@/app/actions/users";

export default function UserStatusButton({
  userId,
  isActive,
  disabled = false,
}: {
  userId: string;
  isActive: boolean;
  disabled?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      try {
        await setUserActiveAction(userId, !isActive);
      } catch {
        setError("Unable to update user status.");
      }
    });
  }

  return (
    <div>
      <button
        type="button"
        className={`button ${isActive ? "button-danger" : "button-success"}`}
        onClick={handleClick}
        disabled={disabled || isPending}
      >
        {isPending ? "Updating..." : isActive ? "Deactivate" : "Activate"}
      </button>
      {error ? <div className="field-error">{error}</div> : null}
    </div>
  );
}
