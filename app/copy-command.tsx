"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function CopyCommand({ command, enabled }: {
  command: string;
  enabled: boolean;
}) {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setStatus("Copied");
    } catch {
      setStatus("Clipboard unavailable. Select the command and press Ctrl+C.");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 3000);
  }

  return (
    <>
      <div className="install-command">
        <code>{command}</code>
        <button type="button" disabled={!enabled} onClick={copy}
          aria-label="Copy PowerShell command" data-copied={status === "Copied"}>
          <Copy aria-hidden />
          <Check aria-hidden />
        </button>
      </div>
      <span role="status" className={status === "Copied" ? "sr-only" : undefined}>{status}</span>
    </>
  );
}
