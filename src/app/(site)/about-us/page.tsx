import type { Metadata } from "next";
import PageStructuredData from "@/components/seo/PageStructuredData";
import {
  ABOUT_SLUG,
  getAboutPageContent,
  resolveAboutProgramCards,
} from "@/content/repositories/dedicated-pages";
import { getReviews } from "@/content/repositories/shared-sections";
import { metadataForSlug } from "../_shared/metadata";
import AboutPageClient from "./AboutPageClient";

/**
 * About page SEO from CMS meta.
 */
export async function generateMetadata(): Promise<Metadata> {
  const result = await getAboutPageContent().catch(() => null);
  return metadataForSlug(ABOUT_SLUG, result?.data?.meta);
}

/**
 * About page — CMS content_data, live course/retreat cards and shared reviews.
 */
export default async function AboutUsPage() {
  const [result, reviewsResult] = await Promise.all([
    getAboutPageContent().catch(() => null),
    getReviews().catch(() => null),
  ]);
  const content = result?.data;

  const [trainings, retreats] = content
    ? await Promise.all([
        resolveAboutProgramCards(content.offer.trainings).catch(() => []),
        resolveAboutProgramCards(content.offer.retreats).catch(() => []),
      ])
    : [[], []];

  return (
    <>
      <PageStructuredData slug={ABOUT_SLUG} />
      <AboutPageClient
        content={content}
        trainings={trainings}
        retreats={retreats}
        reviews={reviewsResult?.data ?? null}
      />
    </>
  );
}
