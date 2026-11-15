"use client";

import { motion, useReducedMotion } from "framer-motion";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { DarkMediaHero } from "@/components/hero";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import { Button, Container, SectionHeader } from "@/components/ui";
import Image from "@/components/ui/CdnImage";
import type { AboutProgramCard } from "@/content/repositories/dedicated-pages";
import type { AboutPageContent } from "@/content/types/dedicated-pages";
import type { ReviewsContent } from "@/content/types/shared-sections";
import {
  ArrowRight,
  Flame,
  Lotus,
  Sunrise,
  Wind,
  YogaAllianceSeal,
} from "@/icons";
import { shouldRenderSection } from "@/lib/cms/section-visibility";
import { createEmptyAboutPageContent } from "@/lib/cms/structural-defaults";
import { optionalSectionHtmlId, resolveSectionHtmlId } from "@/lib/html-id";
import { fadeUp, VIEWPORT_ONCE } from "@/lib/motion";

type AboutPageClientProps = {
  content?: AboutPageContent;
  /** Teacher trainings resolved against live course pages */
  trainings: AboutProgramCard[];
  /** Retreats resolved against live retreat pages */
  retreats: AboutProgramCard[];
  reviews?: ReviewsContent | null;
};

const SCROLL_MARGIN =
  "scroll-mt-[calc(var(--site-header-height,4.75rem)+0.5rem)]";

/** Icons for the yoga-style cards, in display order. */
const STYLE_ICONS = [Sunrise, Wind, Flame];

/**
 * Fades its children up once they scroll into view (static when the visitor
 * prefers reduced motion).
 */
function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={fadeUp}
      custom={delay}
    >
      {children}
    </motion.div>
  );
}

/**
 * Body copy paragraphs.
 */
function Paragraphs({
  paragraphs,
  className = "",
}: {
  paragraphs: string[];
  className?: string;
}) {
  return (
    <div className={`space-y-4 text-ink/80 ${className}`}>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="type-body leading-relaxed">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

/**
 * About page — school story, yoga traditions, teacher training approach,
 * programs (live prices), reviews and a closing call to action.
 *
 * @param props - CMS content, resolved programme cards and shared reviews
 */
export default function AboutPageClient({
  content = createEmptyAboutPageContent(),
  trainings,
  retreats,
  reviews = null,
}: AboutPageClientProps) {
  const { hero, intro, traditions, training, offer, closing } = content;
  const programsId = resolveSectionHtmlId("programs", offer._id);

  return (
    <div className="bg-white">
      {shouldRenderSection(hero, Boolean(hero.title)) ? (
        <AboutHero content={content} />
      ) : null}

      {shouldRenderSection(intro, intro.paragraphs.length > 0) ? (
        <StorySection content={content} />
      ) : null}

      {shouldRenderSection(
        traditions,
        traditions.paragraphs.length > 0 || traditions.styles.length > 0,
      ) ? (
        <TraditionsSection content={content} />
      ) : null}

      {shouldRenderSection(training, training.paragraphs.length > 0) ? (
        <TrainingSection content={content} />
      ) : null}

      {shouldRenderSection(
        offer,
        Boolean(offer.title) || trainings.length + retreats.length > 0,
      ) ? (
        <OfferSection
          content={content}
          htmlId={programsId}
          trainings={trainings}
          retreats={retreats}
        />
      ) : null}

      {shouldRenderSection(
        content.reviews,
        Boolean(reviews && content.reviews.title),
      ) ? (
        <TestimonialsSection reviews={reviews} content={content.reviews} />
      ) : null}

      {shouldRenderSection(closing, Boolean(closing.title)) ? (
        <ClosingSection content={content} />
      ) : null}
    </div>
  );
}

function AboutHero({ content }: { content: AboutPageContent }) {
  const { hero } = content;
  return (
    <DarkMediaHero
      id={optionalSectionHtmlId(hero._id)}
      image={hero.image}
      imageAlt=""
    >
      <Container
        size="2xl"
        className="relative z-10 flex min-h-[56svh] flex-col justify-center pb-16 pt-[calc(var(--site-header-height,4.75rem)+3rem)] sm:pb-20 lg:min-h-[64svh] lg:pt-[calc(var(--site-header-height,4.75rem)+4rem)]"
      >
        <Reveal className="max-w-2xl space-y-5">
          {hero.eyebrow ? (
            <span className="type-eyebrow text-white/80">{hero.eyebrow}</span>
          ) : null}
          <h1 className="type-h1 text-white">{hero.title}</h1>
          {hero.lead ? (
            <p className="type-lead max-w-xl text-white/85">{hero.lead}</p>
          ) : null}
          <div className="flex flex-wrap gap-3 pt-2">
            {hero.primaryCtaLabel && hero.primaryCtaHref ? (
              <Button href={hero.primaryCtaHref} variant="primary" size="md">
                {hero.primaryCtaLabel}
              </Button>
            ) : null}
            {hero.secondaryCtaLabel && hero.secondaryCtaHref ? (
              <Button
                href={hero.secondaryCtaHref}
                variant="outline-light"
                size="md"
              >
                {hero.secondaryCtaLabel}
              </Button>
            ) : null}
          </div>
        </Reveal>
      </Container>
    </DarkMediaHero>
  );
}

function StorySection({ content }: { content: AboutPageContent }) {
  const { intro } = content;
  const [lead, ...rest] = intro.paragraphs;

  return (
    <section
      id={resolveSectionHtmlId("our-story", intro._id)}
      className={`bg-white section-padding-y ${SCROLL_MARGIN}`}
    >
      <Container size="2xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Reveal className="min-w-0 lg:col-span-7">
            <SectionHeader eyebrow={intro.eyebrow} title={intro.title} />
            {lead ? (
              <p className="mt-6 type-lead leading-relaxed text-ink">{lead}</p>
            ) : null}
            {rest.length > 0 ? (
              <Paragraphs paragraphs={rest} className="mt-4" />
            ) : null}
          </Reveal>
          {intro.image ? (
            <Reveal className="min-w-0 lg:col-span-5" delay={0.1}>
              <div className="relative">
                <span
                  aria-hidden
                  className="absolute -bottom-4 -right-4 hidden h-full w-full rounded-[2rem] border border-primary/25 sm:block"
                />
                <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-surface-muted shadow-card">
                  <Image
                    src={intro.image}
                    alt={intro.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </Reveal>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

function TraditionsSection({ content }: { content: AboutPageContent }) {
  const { traditions } = content;

  return (
    <section
      id={resolveSectionHtmlId("traditions", traditions._id)}
      className={`bg-surface-muted section-padding-y ${SCROLL_MARGIN}`}
    >
      <Container size="2xl">
        <Reveal className="mx-auto text-center">
          <SectionHeader
            eyebrow={traditions.eyebrow}
            title={traditions.title}
            align="center"
          />
          {traditions.paragraphs.length > 0 ? (
            <Paragraphs paragraphs={traditions.paragraphs} className="mt-6" />
          ) : null}
        </Reveal>

        {traditions.styles.length > 0 ? (
          <ul className="mt-10 grid gap-4 md:grid-cols-3 lg:mt-12 lg:gap-6">
            {traditions.styles.map((style, index) => {
              const Icon = STYLE_ICONS[index] ?? Lotus;
              return (
                <li key={style.name} className="min-w-0">
                  <Reveal
                    delay={index * 0.08}
                    className="flex h-full flex-col rounded-3xl border border-secondary/10 bg-white p-6 shadow-card sm:p-7"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-primary/8 text-primary">
                      <Icon size={24} />
                    </span>
                    <h3 className="mt-5 type-h3 text-ink">{style.name}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink/80 sm:text-base">
                      {style.body}
                    </p>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        ) : null}
      </Container>
    </section>
  );
}

function TrainingSection({ content }: { content: AboutPageContent }) {
  const { training } = content;
  const [lead, ...rest] = training.paragraphs;

  return (
    <section
      id={resolveSectionHtmlId("teacher-training", training._id)}
      className={`bg-white section-padding-y ${SCROLL_MARGIN}`}
    >
      <Container size="2xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          {training.image ? (
            <Reveal className="order-2 min-w-0 lg:order-1 lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-surface-muted shadow-card">
                <Image
                  src={training.image}
                  alt={training.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
                {training.badge ? (
                  <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-4 shadow-soft backdrop-blur-sm sm:inset-x-auto sm:left-5 sm:bottom-5">
                    <YogaAllianceSeal size={44} />
                    <span className="text-sm font-semibold leading-snug text-ink">
                      {training.badge}
                    </span>
                  </div>
                ) : null}
              </div>
            </Reveal>
          ) : null}
          <Reveal
            className={`order-1 min-w-0 lg:order-2 ${training.image ? "lg:col-span-7" : "lg:col-span-12"}`}
            delay={0.1}
          >
            <SectionHeader eyebrow={training.eyebrow} title={training.title} />
            {lead ? (
              <p className="mt-6 type-lead leading-relaxed text-ink">{lead}</p>
            ) : null}
            {rest.length > 0 ? (
              <Paragraphs paragraphs={rest} className="mt-4" />
            ) : null}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function OfferSection({
  content,
  htmlId,
  trainings,
  retreats,
}: {
  content: AboutPageContent;
  htmlId: string;
  trainings: AboutProgramCard[];
  retreats: AboutProgramCard[];
}) {
  const { offer } = content;

  return (
    <section
      id={htmlId}
      className={`bg-surface-muted section-padding-y ${SCROLL_MARGIN}`}
    >
      <Container size="2xl">
        <Reveal className="mx-auto max-w-7xl text-center">
          <SectionHeader
            eyebrow={offer.eyebrow}
            title={offer.title}
            description={offer.lead}
            align="center"
            descriptionClassName="text-ink/80"
          />
        </Reveal>

        {trainings.length > 0 ? (
          <ProgramGroup title={offer.trainingsTitle} cards={trainings} />
        ) : null}
        {retreats.length > 0 ? (
          <ProgramGroup title={offer.retreatsTitle} cards={retreats} />
        ) : null}
      </Container>
    </section>
  );
}

function ProgramGroup({
  title,
  cards,
}: {
  title: string;
  cards: AboutProgramCard[];
}) {
  return (
    <div className="mt-12 lg:mt-14">
      {title ? (
        <h3 className="mb-6 flex items-center gap-4 type-h3 text-ink">
          <span className="shrink-0">{title}</span>
          <span aria-hidden className="h-px flex-1 bg-secondary/10" />
        </h3>
      ) : null}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {cards.map((card, index) => (
          <li key={card.slug} className="min-w-0">
            <Reveal delay={index * 0.06} className="h-full">
              <ProgramCard card={card} />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProgramCard({ card }: { card: AboutProgramCard }) {
  return (
    <NextLink
      href={card.href}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-secondary/10 bg-white shadow-card transition-shadow duration-300 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
        {card.image ? (
          <Image
            src={card.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : null}
        {card.fee ? (
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-primary shadow-sm">
            {card.fee}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h4 className="type-ui text-lg font-semibold leading-snug text-ink">
          {card.title}
        </h4>
        {card.description ? (
          <p className="mt-2 text-sm leading-relaxed text-ink/80">
            {card.description}
          </p>
        ) : null}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary">
          Course details
          <ArrowRight
            size={16}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </span>
      </div>
    </NextLink>
  );
}

function ClosingSection({ content }: { content: AboutPageContent }) {
  const { closing } = content;
  return (
    <section
      id={optionalSectionHtmlId(closing._id)}
      className="bg-white pb-16 sm:pb-20"
    >
      <Container size="2xl">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 text-white/5"
          >
            <Lotus size={220} />
          </span>
          <h2 className="relative type-h2 text-white">{closing.title}</h2>
          {closing.lead ? (
            <p className="relative mx-auto mt-4 max-w-xl type-body text-white/80">
              {closing.lead}
            </p>
          ) : null}
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            {closing.primaryCtaLabel && closing.primaryCtaHref ? (
              <Button href={closing.primaryCtaHref} variant="primary" size="md">
                {closing.primaryCtaLabel}
              </Button>
            ) : null}
            {closing.secondaryCtaLabel && closing.secondaryCtaHref ? (
              <Button
                href={closing.secondaryCtaHref}
                variant="outline-light"
                size="md"
              >
                {closing.secondaryCtaLabel}
              </Button>
            ) : null}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
