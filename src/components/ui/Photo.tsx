import Image from "next/image";
import type { ImageKey } from "@/content/journey";
import { img } from "@/content/images";
import { cn } from "@/lib/utils";

/** Responsive photograph with an unobtrusive credit (required by CC licences). */
export function Photo({ k, sizes, className, imgClassName, credit = true, priority }: {
  k: ImageKey; sizes: string; className?: string; imgClassName?: string; credit?: boolean; priority?: boolean;
}) {
  const i = img[k];
  return (
    <figure className={cn("relative overflow-hidden bg-limestone", className)}>
      <Image src={i.src} alt={i.alt} fill sizes={sizes} priority={priority} className={cn("object-cover", imgClassName)} style={{ objectPosition: i.position }} />
      {credit && i.credit && (
        <figcaption className="absolute bottom-0 end-0 bg-obsidian/45 px-2 py-0.5 text-[0.55rem] text-ivory/80 backdrop-blur-sm" dir="ltr">
          © {i.credit} · {i.license}
        </figcaption>
      )}
    </figure>
  );
}
