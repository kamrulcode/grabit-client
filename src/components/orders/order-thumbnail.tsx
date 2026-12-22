import Image from "next/image";
import { Package } from "lucide-react";

import { cn } from "@/lib/utils";

/** Hosts next.config.ts allows; any other image would break the render. */
const IMAGE_HOSTS = ["https://res.cloudinary.com/", "https://images.unsplash.com/"];

export function OrderThumbnail({
  image,
  className,
}: {
  image: string | null;
  className?: string;
}) {
  const src = IMAGE_HOSTS.some((host) => image?.startsWith(host)) ? image : null;

  return (
    <span
      className={cn(
        "relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-paper-200 text-ink-300",
        className,
      )}
    >
      {src ? (
        <Image src={src} alt="" fill sizes="96px" className="object-cover" />
      ) : (
        <Package className="size-5" aria-hidden="true" />
      )}
    </span>
  );
}
