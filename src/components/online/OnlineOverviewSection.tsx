import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import type { OverviewMediaItem } from "@/content/types";
import { Play } from "@/icons";
import OnlineOverviewMedia from "./OnlineOverviewMedia";
import OnlineSectionShell from "./OnlineSectionShell";

type OnlineOverviewSectionProps = {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  overview: string;
  /** Video + images shown above the copy (from the overview module) */
  media?: OverviewMediaItem[];
  /** Plain-text course title for media labels */
  mediaTitle?: string;
  /** Free-preview link; the button is hidden when empty */
  previewHref?: string | null;
  previewLabel?: string;
};

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** True for links that leave this site (opened in a new tab). */
function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export default function OnlineOverviewSection({
  id = "overview",
  title = "Overview",
  description,
  overview,
  media = [],
  mediaTitle,
  previewHref,
  previewLabel = "Free Preview",
}: OnlineOverviewSectionProps) {
  const paragraphs = splitParagraphs(overview);
  const external = previewHref ? isExternal(previewHref) : false;

  return (
    <OnlineSectionShell id={id} title={title} description={description}>
      <div className="space-y-8">
        <OnlineOverviewMedia items={media} title={mediaTitle} />

        <div className="space-y-5">
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="type-body text-ink">
              {paragraph}
            </p>
          ))}
        </div>

        {previewHref ? (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-primary/5 px-5 py-4">
            <p className="type-body flex-1 text-ink">
              Start your free trial today
            </p>
            <Button
              href={previewHref}
              variant="primary"
              size="md"
              {...(external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              <Play size={14} />
              {previewLabel}
            </Button>
          </div>
        ) : null}
      </div>
    </OnlineSectionShell>
  );
}
