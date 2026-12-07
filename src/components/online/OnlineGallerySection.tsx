"use client";

import { useState } from "react";
import { MediaLightbox } from "@/components/ui";
import Image from "@/components/ui/CdnImage";

export type OnlineGalleryImage = {
  url: string;
  alt?: string;
};

type OnlineGallerySectionProps = {
  id?: string;
  images: OnlineGalleryImage[];
  /** Fallback alt text and lightbox title */
  title?: string;
};

/**
 * Course gallery strip under the overview, matching the live site's slider:
 * a continuous scroll showing three images on desktop and one on mobile.
 * Pauses on hover; clicking an image opens it full screen. With reduced
 * motion the strip stops and scrolls sideways by hand instead.
 *
 * @param props.images - Gallery images from the overview module
 * @param props.title - Course title for alt text
 */
export default function OnlineGallerySection({
  id = "gallery",
  images,
  title = "Course gallery",
}: OnlineGallerySectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (images.length === 0) return null;

  // Duplicate the list so the -50% marquee loop is seamless.
  const loop = images.length > 1;
  const track = loop ? [...images, ...images] : images;

  return (
    <section
      id={id}
      aria-label={`${title} gallery`}
      className="scroll-mt-28 border-b border-ink/8 section-padding-y"
    >
      <div className="marquee-hover-pause overflow-hidden rounded-3xl motion-reduce:overflow-x-auto">
        <ul
          className={`flex w-max ${loop ? "animate-marquee-slow" : ""}`}
          style={
            loop
              ? { animationDuration: `${Math.max(images.length * 5, 20)}s` }
              : undefined
          }
        >
          {track.map((image, index) => {
            const original = index % images.length;
            const duplicate = index >= images.length;
            const alt = image.alt || title;
            return (
              <li
                key={`${image.url}-${index}`}
                aria-hidden={duplicate || undefined}
                className={`w-[calc(100vw-3rem)] shrink-0 px-1.5 sm:w-[18rem] lg:w-[16rem] xl:w-[19rem] ${
                  duplicate ? "motion-reduce:hidden" : ""
                }`}
              >
                <button
                  type="button"
                  tabIndex={duplicate ? -1 : undefined}
                  onClick={() => setLightboxIndex(original)}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-ink/10"
                  aria-label={`View ${alt} (image ${original + 1} of ${images.length}) full screen`}
                >
                  <Image
                    src={image.url}
                    alt={duplicate ? "" : alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 320px"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <MediaLightbox
        isOpen={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        items={images.map((image) => ({ type: "image", url: image.url }))}
        activeIndex={lightboxIndex ?? 0}
        onChangeActiveIndex={setLightboxIndex}
        title={title}
      />
    </section>
  );
}
