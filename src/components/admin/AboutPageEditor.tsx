"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminSaveBar } from "@/components/admin/AdminSaveBar";
import { CollapsiblePanel } from "@/components/admin/CollapsiblePanel";
import { ImageField } from "@/components/admin/ImageField";
import { PageSeoFields } from "@/components/admin/PageSeoFields";
import { SectionLiveField } from "@/components/admin/SectionLiveField";
import { TextField } from "@/components/admin/TextField";
import { RESIDENTIAL_COURSE_SLUGS, RETREAT_SLUGS } from "@/content/pages/slugs";
import type {
  AboutPageContent,
  AboutProgramLink,
} from "@/content/types/dedicated-pages";

type AboutPageEditorProps = {
  initial: AboutPageContent;
  onSave: (doc: AboutPageContent) => Promise<void>;
  backHref?: string;
  backLabel?: string;
};

/**
 * Edits paragraphs as one textarea, separated by blank lines.
 */
function ParagraphsField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const [text, setText] = useState(value.join("\n\n"));
  return (
    <TextField
      label={label}
      value={text}
      multiline
      rows={Math.min(18, Math.max(5, value.length * 4))}
      hint="Leave a blank line between paragraphs"
      onChange={(next) => {
        setText(next);
        onChange(
          next
            .split(/\n\s*\n/)
            .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
            .filter(Boolean),
        );
      }}
    />
  );
}

/**
 * Up / down / remove controls for a list row.
 */
function RowActions({
  index,
  length,
  onMove,
  onRemove,
}: {
  index: number;
  length: number;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="admin-affiliate-row-actions">
      <button
        type="button"
        className="admin-btn-sm admin-btn-sm--ghost"
        disabled={index === 0}
        aria-label="Move up"
        onClick={() => onMove(index, index - 1)}
      >
        ↑
      </button>
      <button
        type="button"
        className="admin-btn-sm admin-btn-sm--ghost"
        disabled={index === length - 1}
        aria-label="Move down"
        onClick={() => onMove(index, index + 1)}
      >
        ↓
      </button>
      <button
        type="button"
        className="admin-btn-sm admin-btn-sm--danger"
        onClick={onRemove}
      >
        Remove
      </button>
    </div>
  );
}

/**
 * Moves one array item.
 */
function move<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/**
 * Editable list of linked courses or retreats.
 */
function ProgramLinksField({
  idPrefix,
  label,
  slugs,
  value,
  onChange,
}: {
  idPrefix: string;
  label: string;
  slugs: readonly string[];
  value: AboutProgramLink[];
  onChange: (value: AboutProgramLink[]) => void;
}) {
  function patchRow(index: number, next: Partial<AboutProgramLink>) {
    onChange(value.map((row, i) => (i === index ? { ...row, ...next } : row)));
  }

  return (
    <>
      <div className="admin-nested-list-head">
        <span className="admin-label">{label}</span>
        <button
          type="button"
          className="admin-btn-sm"
          onClick={() =>
            onChange([
              ...value,
              { slug: slugs[0] ?? "", title: "", description: "" },
            ])
          }
        >
          Add
        </button>
      </div>
      {value.map((row, index) => {
        const selectId = `${idPrefix}-${index}-slug`;
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: rows have no id
          <div key={index} className="admin-nested-card">
            <div className="admin-field">
              <label className="admin-label" htmlFor={selectId}>
                Linked page
              </label>
              <select
                id={selectId}
                className="admin-input"
                value={row.slug}
                onChange={(event) =>
                  patchRow(index, { slug: event.target.value })
                }
              >
                {(slugs.includes(row.slug) ? slugs : [row.slug, ...slugs]).map(
                  (slug) => (
                    <option key={slug} value={slug}>
                      {slug}
                    </option>
                  ),
                )}
              </select>
              <p className="admin-hint admin-hint--tight">
                Link, price and photo come from this page. Unpublished pages are
                hidden.
              </p>
            </div>
            <TextField
              label="Card title"
              value={row.title}
              hint="Blank uses the page title"
              onChange={(title) => patchRow(index, { title })}
            />
            <TextField
              label="Description"
              value={row.description}
              multiline
              rows={2}
              onChange={(description) => patchRow(index, { description })}
            />
            <ImageField
              label="Photo override (optional)"
              value={row.image ?? ""}
              onChange={(image) => patchRow(index, { image })}
            />
            <RowActions
              index={index}
              length={value.length}
              onMove={(from, to) => onChange(move(value, from, to))}
              onRemove={() => onChange(value.filter((_, i) => i !== index))}
            />
          </div>
        );
      })}
    </>
  );
}

/**
 * Admin editor for `/about-us` content_data.
 *
 * @param props - Initial document and save handler
 */
export function AboutPageEditor({
  initial,
  onSave,
  backHref = "/admin/sections/other",
  backLabel = "Other pages",
}: AboutPageEditorProps) {
  const [doc, setDoc] = useState(initial);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const dirty = JSON.stringify(doc) !== baseline;

  function patch<K extends keyof AboutPageContent>(
    key: K,
    value: AboutPageContent[K],
  ) {
    setDoc((current) => ({ ...current, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await onSave(doc);
      setBaseline(JSON.stringify(doc));
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const { hero, intro, traditions, training, offer, reviews, closing } = doc;

  return (
    <div className="admin-editor">
      <div className="admin-editor-header">
        <div>
          <Link href={backHref} className="admin-back-link">
            ← {backLabel}
          </Link>
          <h1 className="admin-title">About Us</h1>
          <p className="admin-subtitle">
            School story, yoga styles, teacher training, linked programs,
            reviews and the closing call to action.
          </p>
        </div>
        <a
          href="/about-us"
          target="_blank"
          rel="noopener noreferrer"
          className="admin-btn-sm"
        >
          Preview page
        </a>
      </div>

      <div className="admin-editor-sections">
        <CollapsiblePanel
          id="about-meta"
          title="Page metadata"
          subtitle="SEO title, description, OG image"
        >
          <PageSeoFields
            value={doc.meta}
            onChange={(meta) => patch("meta", meta)}
          />
        </CollapsiblePanel>

        <CollapsiblePanel
          id="about-hero"
          title="Hero"
          subtitle="Photo, headline and buttons"
          defaultOpen
        >
          <SectionLiveField
            id="about-hero-live"
            value={hero.live}
            onChange={(live) => patch("hero", { ...hero, live })}
          />
          <ImageField
            label="Hero image"
            value={hero.image}
            onChange={(image) => patch("hero", { ...hero, image })}
          />
          <TextField
            label="Eyebrow"
            value={hero.eyebrow}
            onChange={(eyebrow) => patch("hero", { ...hero, eyebrow })}
          />
          <TextField
            label="Title"
            value={hero.title}
            onChange={(title) => patch("hero", { ...hero, title })}
          />
          <TextField
            label="Lead"
            value={hero.lead}
            multiline
            rows={2}
            onChange={(lead) => patch("hero", { ...hero, lead })}
          />
          <div className="admin-affiliate-pair">
            <TextField
              label="Primary button"
              value={hero.primaryCtaLabel}
              onChange={(primaryCtaLabel) =>
                patch("hero", { ...hero, primaryCtaLabel })
              }
            />
            <TextField
              label="Primary link"
              value={hero.primaryCtaHref}
              onChange={(primaryCtaHref) =>
                patch("hero", { ...hero, primaryCtaHref })
              }
            />
            <TextField
              label="Secondary button"
              value={hero.secondaryCtaLabel}
              onChange={(secondaryCtaLabel) =>
                patch("hero", { ...hero, secondaryCtaLabel })
              }
            />
            <TextField
              label="Secondary link"
              value={hero.secondaryCtaHref}
              hint="#programs scrolls to the programs section"
              onChange={(secondaryCtaHref) =>
                patch("hero", { ...hero, secondaryCtaHref })
              }
            />
          </div>
        </CollapsiblePanel>

        <CollapsiblePanel
          id="about-intro"
          title="Our story"
          subtitle="Introduction with photo"
        >
          <SectionLiveField
            id="about-intro-live"
            value={intro.live}
            onChange={(live) => patch("intro", { ...intro, live })}
          />
          <TextField
            label="Eyebrow"
            value={intro.eyebrow}
            onChange={(eyebrow) => patch("intro", { ...intro, eyebrow })}
          />
          <TextField
            label="Title"
            value={intro.title}
            onChange={(title) => patch("intro", { ...intro, title })}
          />
          <ParagraphsField
            label="Paragraphs (the first is shown larger)"
            value={intro.paragraphs}
            onChange={(paragraphs) => patch("intro", { ...intro, paragraphs })}
          />
          <ImageField
            label="Photo"
            value={intro.image}
            onChange={(image) => patch("intro", { ...intro, image })}
          />
          <TextField
            label="Photo description (alt text)"
            value={intro.imageAlt}
            onChange={(imageAlt) => patch("intro", { ...intro, imageAlt })}
          />
        </CollapsiblePanel>

        <CollapsiblePanel
          id="about-traditions"
          title="Yoga traditions"
          subtitle="Intro and one card per style"
        >
          <SectionLiveField
            id="about-traditions-live"
            value={traditions.live}
            onChange={(live) => patch("traditions", { ...traditions, live })}
          />
          <TextField
            label="Eyebrow"
            value={traditions.eyebrow}
            onChange={(eyebrow) =>
              patch("traditions", { ...traditions, eyebrow })
            }
          />
          <TextField
            label="Title"
            value={traditions.title}
            onChange={(title) => patch("traditions", { ...traditions, title })}
          />
          <ParagraphsField
            label="Intro paragraphs"
            value={traditions.paragraphs}
            onChange={(paragraphs) =>
              patch("traditions", { ...traditions, paragraphs })
            }
          />
          <div className="admin-nested-list-head">
            <span className="admin-label">Styles</span>
            <button
              type="button"
              className="admin-btn-sm"
              onClick={() =>
                patch("traditions", {
                  ...traditions,
                  styles: [...traditions.styles, { name: "", body: "" }],
                })
              }
            >
              Add style
            </button>
          </div>
          {traditions.styles.map((style, index) => {
            const setStyles = (styles: typeof traditions.styles) =>
              patch("traditions", { ...traditions, styles });
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: rows have no id
              <div key={index} className="admin-nested-card">
                <TextField
                  label="Name"
                  value={style.name}
                  onChange={(name) =>
                    setStyles(
                      traditions.styles.map((s, i) =>
                        i === index ? { ...s, name } : s,
                      ),
                    )
                  }
                />
                <TextField
                  label="Description"
                  value={style.body}
                  multiline
                  rows={4}
                  onChange={(body) =>
                    setStyles(
                      traditions.styles.map((s, i) =>
                        i === index ? { ...s, body } : s,
                      ),
                    )
                  }
                />
                <RowActions
                  index={index}
                  length={traditions.styles.length}
                  onMove={(from, to) =>
                    setStyles(move(traditions.styles, from, to))
                  }
                  onRemove={() =>
                    setStyles(traditions.styles.filter((_, i) => i !== index))
                  }
                />
              </div>
            );
          })}
        </CollapsiblePanel>

        <CollapsiblePanel
          id="about-training"
          title="Teacher training"
          subtitle="Approach, photo and Yoga Alliance badge"
        >
          <SectionLiveField
            id="about-training-live"
            value={training.live}
            onChange={(live) => patch("training", { ...training, live })}
          />
          <TextField
            label="Eyebrow"
            value={training.eyebrow}
            onChange={(eyebrow) => patch("training", { ...training, eyebrow })}
          />
          <TextField
            label="Title"
            value={training.title}
            onChange={(title) => patch("training", { ...training, title })}
          />
          <ParagraphsField
            label="Paragraphs (the first is shown larger)"
            value={training.paragraphs}
            onChange={(paragraphs) =>
              patch("training", { ...training, paragraphs })
            }
          />
          <ImageField
            label="Photo"
            value={training.image}
            onChange={(image) => patch("training", { ...training, image })}
          />
          <TextField
            label="Photo description (alt text)"
            value={training.imageAlt}
            onChange={(imageAlt) =>
              patch("training", { ...training, imageAlt })
            }
          />
          <TextField
            label="Badge text beside the Yoga Alliance seal"
            value={training.badge}
            hint="Blank hides the badge"
            onChange={(badge) => patch("training", { ...training, badge })}
          />
        </CollapsiblePanel>

        <CollapsiblePanel
          id="about-offer"
          title="Programs"
          subtitle="Linked teacher trainings and retreats"
        >
          <SectionLiveField
            id="about-offer-live"
            value={offer.live}
            onChange={(live) => patch("offer", { ...offer, live })}
          />
          <TextField
            label="Eyebrow"
            value={offer.eyebrow}
            onChange={(eyebrow) => patch("offer", { ...offer, eyebrow })}
          />
          <TextField
            label="Title"
            value={offer.title}
            onChange={(title) => patch("offer", { ...offer, title })}
          />
          <TextField
            label="Lead"
            value={offer.lead}
            multiline
            rows={4}
            onChange={(lead) => patch("offer", { ...offer, lead })}
          />
          <TextField
            label="Teacher trainings heading"
            value={offer.trainingsTitle}
            onChange={(trainingsTitle) =>
              patch("offer", { ...offer, trainingsTitle })
            }
          />
          <ProgramLinksField
            idPrefix="about-trainings"
            label="Teacher trainings"
            slugs={RESIDENTIAL_COURSE_SLUGS}
            value={offer.trainings}
            onChange={(trainings) => patch("offer", { ...offer, trainings })}
          />
          <TextField
            label="Retreats heading"
            value={offer.retreatsTitle}
            onChange={(retreatsTitle) =>
              patch("offer", { ...offer, retreatsTitle })
            }
          />
          <ProgramLinksField
            idPrefix="about-retreats"
            label="Retreats"
            slugs={RETREAT_SLUGS}
            value={offer.retreats}
            onChange={(retreats) => patch("offer", { ...offer, retreats })}
          />
        </CollapsiblePanel>

        <CollapsiblePanel
          id="about-reviews"
          title="Reviews band"
          subtitle="Header only — reviews come from shared Reviews settings"
        >
          <SectionLiveField
            id="about-reviews-live"
            value={reviews.live}
            onChange={(live) => patch("reviews", { ...reviews, live })}
          />
          <TextField
            label="Eyebrow"
            value={reviews.eyebrow}
            onChange={(eyebrow) => patch("reviews", { ...reviews, eyebrow })}
          />
          <TextField
            label="Title"
            value={reviews.title}
            onChange={(title) => patch("reviews", { ...reviews, title })}
          />
          <TextField
            label="Description"
            value={reviews.description}
            multiline
            rows={2}
            onChange={(description) =>
              patch("reviews", { ...reviews, description })
            }
          />
        </CollapsiblePanel>

        <CollapsiblePanel
          id="about-closing"
          title="Closing call to action"
          subtitle="Dark band at the end of the page"
        >
          <SectionLiveField
            id="about-closing-live"
            value={closing.live}
            onChange={(live) => patch("closing", { ...closing, live })}
          />
          <TextField
            label="Title"
            value={closing.title}
            onChange={(title) => patch("closing", { ...closing, title })}
          />
          <TextField
            label="Lead"
            value={closing.lead}
            multiline
            rows={2}
            onChange={(lead) => patch("closing", { ...closing, lead })}
          />
          <div className="admin-affiliate-pair">
            <TextField
              label="Primary button"
              value={closing.primaryCtaLabel}
              onChange={(primaryCtaLabel) =>
                patch("closing", { ...closing, primaryCtaLabel })
              }
            />
            <TextField
              label="Primary link"
              value={closing.primaryCtaHref}
              onChange={(primaryCtaHref) =>
                patch("closing", { ...closing, primaryCtaHref })
              }
            />
            <TextField
              label="Secondary button"
              value={closing.secondaryCtaLabel}
              onChange={(secondaryCtaLabel) =>
                patch("closing", { ...closing, secondaryCtaLabel })
              }
            />
            <TextField
              label="Secondary link"
              value={closing.secondaryCtaHref}
              onChange={(secondaryCtaHref) =>
                patch("closing", { ...closing, secondaryCtaHref })
              }
            />
          </div>
        </CollapsiblePanel>
      </div>

      <AdminSaveBar
        title="About Us"
        subtitle="content_data"
        saving={saving}
        saved={saved}
        dirty={dirty}
        error={error}
        onSave={handleSave}
        previewHref="/about-us"
      />
    </div>
  );
}
