import { mediaSrcSet, mediaUrl } from "@/lib/media";
import type { Image as ImageData } from "@/lib/queries";

// A stored photo with every size in `srcset`, so the browser downloads the one that fits
// (media-library D5). Plain <img>: next/image's optimizer would need the paid Images service.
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
    // eslint-disable-next-line @next/next/no-img-element -- sizes are pre-made in R2; see above
    <img
      src={mediaUrl(image, 960)}
      srcSet={mediaSrcSet(image)}
      sizes={sizes}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}
