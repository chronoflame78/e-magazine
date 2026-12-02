import Image from "next/image";
import { mediaUrl } from "@/lib/media";
import type { Image as ImageData } from "@/lib/queries";

// Images are served as-is until the media feature adds R2 + resizing (reading-pages D14).
export function MediaImage({
  image,
  className,
  sizes,
  priority,
}: {
  image: ImageData;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={mediaUrl(image.r2Key)}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      priority={priority}
      unoptimized
      className={className}
    />
  );
}
