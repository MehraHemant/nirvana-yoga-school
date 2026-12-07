"use client";

import dynamic from "next/dynamic";
import { CourseStickyNav, PageHeroRenderer } from "@/components/courses";
import { OnlinePricingCard, OnlineTrustBar } from "@/components/online";
import {
  DEFAULT_ONLINE_GALLERY_IMAGES,
  DEFAULT_ONLINE_OVERVIEW_VIDEO,
  resolvePreviewHref,
} from "@/components/online/utils";
import { Container } from "@/components/ui";
import {
  hasExamCertificationContent,
  isSectionLive,
  shouldRenderSection,
} from "@/lib/cms/section-visibility";
import { resolveSectionHtmlId } from "@/lib/html-id";
import type { OnlineCoursePageData } from "./types";

/** Lightweight placeholder while a section chunk loads. */
function SectionSkeleton() {
  return <div className="w-full" aria-hidden="true" />;
}

const OnlineOverviewSection = dynamic(
  () => import("@/components/online/OnlineOverviewSection"),
  { loading: () => <SectionSkeleton /> },
);
const OnlineGallerySection = dynamic(
  () => import("@/components/online/OnlineGallerySection"),
  { loading: () => <SectionSkeleton /> },
);
const OnlineInclusionsSection = dynamic(
  () => import("@/components/online/OnlineInclusionsSection"),
  { loading: () => <SectionSkeleton /> },
);
const OnlineCurriculumSection = dynamic(
  () => import("@/components/online/OnlineCurriculumSection"),
  { loading: () => <SectionSkeleton /> },
);
const ExamCertification = dynamic(
  () => import("@/components/courses/ExamCertification"),
  { loading: () => <SectionSkeleton /> },
);
const OnlineTeachersSection = dynamic(
  () => import("@/components/online/OnlineTeachersSection"),
  { loading: () => <SectionSkeleton /> },
);
const OnlineTestimonialsSection = dynamic(
  () => import("@/components/online/OnlineTestimonialsSection"),
  { loading: () => <SectionSkeleton /> },
);
const OnlineFAQSection = dynamic(
  () => import("@/components/online/OnlineFAQSection"),
  { loading: () => <SectionSkeleton /> },
);

/**
 * Online course page — hero, trust bar, sticky nav, and pricing stay eager;
 * below-fold sections are code-split.
 *
 * @param props - Online course document, media, and modules
 */
export default function OnlineCourseClient({
  course,
  media,
  modules,
  examCertification,
}: OnlineCoursePageData) {
  const overview = modules?.overview;
  const inclusions = modules?.inclusions;
  const syllabus = modules?.syllabus;
  const pricingModule = modules?.pricing;
  const faqs = modules?.faqs;
  const pricing = pricingModule?.options[0] ?? course.pricing[0];
  const previewVideoId = media.videos[0];
  const showHero = isSectionLive(modules?.hero);
  const showStickyNav = isSectionLive(modules?.stickyNav);
  const showOverview = isSectionLive(overview);
  const showInclusions = shouldRenderSection(
    inclusions,
    (inclusions?.items ?? course.inclusions).length > 0,
  );
  const showSyllabus = shouldRenderSection(
    syllabus,
    (syllabus?.chapters ?? course.syllabus).length > 0,
  );
  const showPricing = shouldRenderSection(
    pricingModule,
    (pricingModule?.options ?? course.pricing).length > 0,
  );
  const showFaqs = shouldRenderSection(
    faqs,
    (faqs?.items ?? course.faqs).length > 0,
  );
  const showExam =
    (modules?.flags.showExam ?? false) &&
    shouldRenderSection(
      examCertification,
      hasExamCertificationContent(examCertification),
    );

  // Overview images become the gallery strip. The importer's default single
  // item (the course's main image, already in the hero) is left out. Courses
  // without a gallery of their own get the shared online-course slider.
  const ownGallery = (overview?.media.items ?? [])
    .filter(
      (item) =>
        item.type === "image" &&
        item.url?.trim() &&
        item.url.trim() !== course.image?.trim(),
    )
    .map((item) => ({ url: item.url.trim(), alt: item.alt || item.title }));
  const galleryImages =
    ownGallery.length > 0
      ? ownGallery
      : DEFAULT_ONLINE_GALLERY_IMAGES.map((url) => ({
          url,
          alt: course.title,
        }));
  const showGallery = showOverview && galleryImages.length > 0;

  // Every online course shows a video in the overview: its own when set in
  // admin, otherwise the shared student-review film.
  const overviewMedia = overview?.media.items ?? [];
  const overviewVideos = overviewMedia.some(
    (item) => item.type === "video" && item.url?.trim(),
  )
    ? overviewMedia
    : [
        {
          type: "video" as const,
          url: DEFAULT_ONLINE_OVERVIEW_VIDEO,
          title: "Student Review 200hr Online Yoga Teacher Training Course",
        },
      ];

  const previewHref = resolvePreviewHref({
    previewHref: overview?.ctaHref,
    ctaSecondaryHref: course.ctaSecondaryHref,
    ctaPrimaryHref: course.ctaPrimaryHref,
  });
  const previewLabel =
    overview?.ctaLabel?.trim() ||
    (/preview|trial/i.test(course.ctaSecondary) ? course.ctaSecondary : "") ||
    "Free Preview";

  const pricingCard =
    showPricing && pricing ? (
      <OnlinePricingCard
        pricing={pricing}
        pricingDescription={
          pricingModule?.description ?? course.pricingDescription
        }
        certification={course.certification}
        level={course.level}
        ctaPrimary={course.ctaPrimary}
        ctaPrimaryHref={course.ctaPrimaryHref}
        ctaSecondary={previewHref ? previewLabel : course.ctaSecondary}
        ctaSecondaryHref={previewHref ?? course.ctaSecondaryHref}
      />
    ) : null;

  return (
    <div className="online-course-theme bg-white">
      {showHero && modules ? (
        <PageHeroRenderer modules={modules} />
      ) : !modules ? (
        <PageHeroRenderer
          modules={{
            hero: {
              type: "split-copy",
              title: course.title,
              subtitle: course.subtitle,
              metaItems: [
                { label: "Duration", value: course.duration },
                { label: "Level", value: course.level },
                { label: "Certification", value: course.certification },
                { label: "Fee", value: course.fee },
              ],
              ctaPrimary: course.ctaPrimary,
              ctaPrimaryHref: course.ctaPrimaryHref,
              ctaSecondary: course.ctaSecondary,
              ctaSecondaryHref: course.ctaSecondaryHref,
              previewType: previewVideoId ? "video" : "image",
              previewUrl: previewVideoId ?? course.image,
            },
            stickyNav: { items: course.navItems },
            overview: {
              eyebrow: "",
              title: "",
              lead: course.overview,
              glance: [],
              media: { mode: "image", items: [] },
            },
            inclusions: { items: course.inclusions },
            eligibility: { requirements: [] },
            syllabus: { description: "", chapters: course.syllabus },
            schedule: { description: "", items: [] },
            pricing: { description: "", options: course.pricing },
            faqs: { items: course.faqs },
            flags: {
              showExam: false,
              showAccommodation: false,
              showWhyNirvana: false,
              showTravel: false,
              showInstagram: false,
              showMap: false,
            },
          }}
        />
      ) : null}

      <OnlineTrustBar />

      {showStickyNav ? (
        <CourseStickyNav
          items={modules?.stickyNav.items ?? course.navItems}
          variant="online"
        />
      ) : null}

      <Container size="2xl">
        <div className="online-course-layout">
          <main className="online-course-main min-w-0">
            {showOverview ? (
              <OnlineOverviewSection
                id={resolveSectionHtmlId("overview", overview?._id)}
                title={overview?.title}
                description={overview?.supportingCopy}
                overview={overview?.lead ?? course.overview}
                media={overviewVideos}
                mediaTitle={course.title}
                previewHref={previewHref}
                previewLabel={previewLabel}
              />
            ) : null}
            {showGallery ? (
              <OnlineGallerySection
                images={galleryImages}
                title={course.title}
              />
            ) : null}
            {showInclusions ? (
              <OnlineInclusionsSection
                id={resolveSectionHtmlId("inclusions", inclusions?._id)}
                title={inclusions?.title}
                description={inclusions?.description}
                inclusions={inclusions?.items ?? course.inclusions}
              />
            ) : null}

            {pricingCard && (
              <div className="border-b border-secondary/10 section-padding-y lg:hidden">
                {pricingCard}
              </div>
            )}

            {showSyllabus ? (
              <OnlineCurriculumSection
                id={resolveSectionHtmlId("syllabus", syllabus?._id)}
                description={
                  syllabus?.description ?? course.syllabusDescription
                }
                syllabus={syllabus?.chapters ?? course.syllabus}
              />
            ) : null}

            {showExam && examCertification ? (
              <ExamCertification content={examCertification} />
            ) : null}

            <OnlineTeachersSection teachers={course.teachers} />

            <OnlineTestimonialsSection testimonials={course.testimonials} />

            {showFaqs ? (
              <OnlineFAQSection
                id={resolveSectionHtmlId("faq", faqs?._id)}
                faqs={faqs?.items ?? course.faqs}
              />
            ) : null}
          </main>

          {pricingCard && (
            <aside className="online-course-sidebar hidden lg:block">
              {pricingCard}
            </aside>
          )}
        </div>
      </Container>
    </div>
  );
}
