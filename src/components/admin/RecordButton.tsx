"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "../ui/primitives";

/** Teklif/sipariş kaydını siler ya da geri getirir; confirmText verilirse önce onay sorar */
export function RecordButton({ url, method, body, label, confirmText, danger }: { url: string; method: "DELETE" | "PATCH"; body?: unknown; label: string; confirmText?: string; danger?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "İşlem başarısız");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant={danger ? "ghost" : "outline"} className={danger ? "text-danger" : undefined} disabled={busy} onClick={run}>
        {label}
      </Button>
      {err && <span role="alert" className="text-xs text-danger">{err}</span>}
    </span>
  );
}
