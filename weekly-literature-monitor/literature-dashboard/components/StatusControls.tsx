"use client";

import { useEffect, useState } from "react";
import type { PaperStatus } from "@/lib/types";

const statuses: PaperStatus[] = ["saved", "cited", "ignore", "read later"];

export function StatusControls({ id, initialStatus }: { id: string; initialStatus: PaperStatus }) {
  const storageKey = `paper-status:${id}`;
  const [status, setStatus] = useState<PaperStatus>(initialStatus);

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey) as PaperStatus | null;
    if (stored && statuses.includes(stored)) setStatus(stored);
  }, [storageKey]);

  function update(nextStatus: PaperStatus) {
    setStatus(nextStatus);
    window.localStorage.setItem(storageKey, nextStatus);
  }

  return (
    <div className="statusGrid">
      {statuses.map((value) => (
        <button
          className={value === status ? "statusButton active" : "statusButton"}
          key={value}
          onClick={() => update(value)}
          type="button"
        >
          {value}
        </button>
      ))}
    </div>
  );
}
