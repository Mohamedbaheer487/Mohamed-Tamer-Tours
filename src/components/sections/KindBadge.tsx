import type { StopKind } from "@/content/journey";
import { cn } from "@/lib/utils";

export const kindStyle: Record<StopKind, string> = {
  included: "border-bronze/40 text-bronze",
  optional: "border-dashed border-stone/60 text-stone",
  upgrade: "border-gold bg-gold/10 text-[#7a6232]",
  rest: "border-sand text-stone",
  transfer: "border-sand text-stone",
};

export function KindBadge({ kind, label }: { kind: StopKind; label: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 border px-2 py-0.5 text-[0.6rem] tracking-[0.16em] uppercase [html[lang=ar]_&]:tracking-normal [html[lang=ar]_&]:text-xs", kindStyle[kind])}>
      {kind === "upgrade" && <span aria-hidden>✦</span>}{label}
    </span>
  );
}
