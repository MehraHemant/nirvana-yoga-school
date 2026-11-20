"use client";

import { useEffect, useRef, useState } from "react";

type LazyIframeProps = {
  /** Embed URL, requested only once the frame is near the viewport */
  src: string;
  /** Accessible frame title */
  title: string;
  /** Classes for the reserved box and the iframe */
  className?: string;
  /** Reserved height so mounting causes no layout shift */
  height?: string;
};

/**
 * Third-party embed that mounts (and downloads) only when scrolled near view.
 * Native `loading="lazy"` still fetches heavy embeds such as Google Maps
 * early on tall pages; this keeps them off the initial load entirely.
 *
 * @param props - Embed URL, title, size, and classes
 */
export default function LazyIframe({
  src,
  title,
  className = "w-full border-0",
  height = "50vh",
}: LazyIframeProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={boxRef} style={{ height }}>
      {visible ? (
        <iframe
          title={title}
          src={src}
          className={`h-full ${className}`}
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : null}
    </div>
  );
}
