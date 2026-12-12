import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

export function SectionHeading({ eyebrow, title, body, align = "start", light, as: H = "h2", className }: {
  eyebrow?: string; title: string; body?: string; align?: "start" | "center"; light?: boolean; as?: "h1" | "h2"; className?: string;
}) {
  return (
    <Reveal className={cn(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && <p className={cn("eyebrow", light && "eyebrow-light")}>{eyebrow}</p>}
      <H className={cn("h-section mt-4", light && "text-ivory")}>{title}</H>
      {body && <p className={cn("lead mt-5", light && "!text-limestone/85", align === "center" && "mx-auto")}>{body}</p>}
    </Reveal>
  );
}
