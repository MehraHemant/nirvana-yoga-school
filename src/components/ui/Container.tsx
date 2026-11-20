import type { ElementType, ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  /** When true, omits default horizontal padding (for edge-to-edge inner layouts). */
  flush?: boolean;
};

const sizes = {
  sm: "max-w-3xl",
  md: "max-w-5xl",
  lg: "max-w-6xl",
  xl: "max-w-7xl",
  // 1800px+ only: 1400–1600 is the common Windows 125% DPI band for
  // 1920 displays, where 92rem was effectively full-bleed.
  "2xl": "max-w-7xl min-[1800px]:max-w-[min(92rem,90vw)]",
};

export default function Container({
  children,
  className = "",
  as: Tag = "div",
  size = "2xl",
  flush = false,
}: Props) {
  const padding = flush
    ? ""
    : "px-5 sm:px-6 md:px-8 lg:px-8 xl:px-10 2xl:px-12";

  return (
    <Tag className={`mx-auto w-full ${padding} ${sizes[size]} ${className}`}>
      {children}
    </Tag>
  );
}
