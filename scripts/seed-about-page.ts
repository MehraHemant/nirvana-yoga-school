/**
 * Seeds the About Us page (`pages.content_data`, kind "about").
 *
 * Copy matches https://www.nirvanayogaschoolindia.com/about-us word for word,
 * apart from stray spaces before punctuation. Course and retreat cards only
 * store the linked slug, so their URL, price and photo always come from the
 * live course/retreat pages.
 *
 * Images reuse the Cloudinary copies of the original about-page photos.
 * Page SEO is carried over from the existing `page_seo` row unchanged.
 *
 * Idempotent: overwrites this page's content_data, description and image
 * only. Legacy `page_sections` rows are left in place (no longer rendered).
 * Edit afterwards in Admin → Other pages → About Us.
 *
 * Usage: npm run db:seed:about
 */
import type { AboutPageContent } from "../src/content/types/dedicated-pages";
import { db } from "../src/lib/db/node";

const SLUG = "about-us";

const IMAGES = {
  hero: "https://res.cloudinary.com/dyccxskji/image/upload/v1794561006/nirvana-cms/2-1794561001998.jpg",
  story:
    "https://res.cloudinary.com/dyccxskji/image/upload/v1794561391/nirvana-cms/ab1-1794561389989.jpg",
  training:
    "https://res.cloudinary.com/dyccxskji/image/upload/v1794562208/nirvana-cms/ab2-1794562207337.jpg",
};

async function main() {
  const existing = await db.page.findUnique({
    where: { slug: SLUG },
    select: { id: true, image: true },
  });
  if (!existing) {
    throw new Error(`Page "${SLUG}" not found — create it in admin first.`);
  }
  const seo = await db.pageSeo.findUnique({
    where: { pageId: existing.id },
  });

  const content: AboutPageContent = {
    kind: "about",
    meta: seo
      ? {
          title: seo.title,
          description: seo.description,
          ogImage: seo.ogImage,
          keywords: seo.keywords,
          noIndex: seo.noIndex,
        }
      : undefined,
    hero: {
      image: IMAGES.hero,
      eyebrow: "About Us",
      title: "About Nirvana Yoga School",
      lead: "Traditional yoga practice and genuine human connection, in the sacred city of Rishikesh — the ‘Yoga Capital of the World’.",
      primaryCtaLabel: "Enquire Now",
      primaryCtaHref: "/enquire-now",
      secondaryCtaLabel: "Explore Programs",
      secondaryCtaHref: "#programs",
    },
    intro: {
      eyebrow: "Our Story",
      title: "Welcome to the Nirvana Yoga School",
      paragraphs: [
        "At Nirvana Yoga Retreat, we see yoga as a welcoming, grounding, and accessible practice, no matter who you are. Recognized as the Best Yoga School in Rishikesh, we have built a place where traditional yoga practice and genuine human connection can truly go hand in hand. We want every student to grow at their own pace while feeling supported along the way.",
        "The name of our school Nirvana comes from the ancient Sanskrit concept of liberation - a state beyond worldly suffering and inner unrest. It reflects the core of what yoga was always meant to be: more than movement… a way for transformation. That is why, here, yoga becomes a path toward balance, clarity, and a more centered way of living.",
        "Known for offering the Best Yoga School in Rishikesh, our programs are designed for those seeking more than just certification. Our experienced teachers provide thoughtful guidance, personal attention, and a learning environment that feels both inspiring and invigorating.",
        "In the lap of the Himalayan foothills, set in the sacred city of Rishikesh, the ‘Yoga Capital of the World’, our retreats also offer the opportunity to slow down and return to yourself. From our 3-Day Yoga Retreat to immersive 5-Day and 7-Day experiences, each retreat is thoughtfully designed to leave you feeling lighter, clearer, and deeply renewed.",
      ],
      image: IMAGES.story,
      imageAlt: "Traditional Yoga School in Rishikesh, India",
    },
    traditions: {
      eyebrow: "Our Practice",
      title: "Rooted in the Ancient Traditions of Yoga",
      paragraphs: [
        "Hatha, Vinyasa, Kundalini, and many more; we teach a variety of yoga practices, all inspired by how they were taught thousands of years ago. Each style offers something different and focuses on a unique aspect.",
        "Our conventional yoga workshops are ideal for both beginners and professionals who wish to understand the fundamentals of yoga and build a solid foundation for their practice.",
      ],
      styles: [
        {
          name: "Hatha Yoga",
          body: "Hatha yoga is the most popular in this case. It is a gentle, slow-paced practice that focuses on breath control, flexibility, and relaxation. Our expert instructors walk you through each position and help you improve your alignment and posture.",
        },
        {
          name: "Vinyasa Yoga",
          body: "If you're searching for a more dynamic and energetic practice, our Vinyasa yoga courses may be for you. This branch of yoga is purely flow-based, which connects breath and movement. You will progress through a sequence of poses that are synced with your breath in our Vinyasa courses, gaining strength, endurance, and focus.",
        },
        {
          name: "Kundalini Yoga",
          body: "Our Kundalini yoga courses are a beautiful way to learn the deeper layers of the practice. Kundalini yoga mainly centres around awakening the body's energies and creating inner peace and harmony. That is why our Kundalini sessions blend dance, breathwork, and meditation to help you connect with your true self and tap into your inner knowledge.",
        },
      ],
    },
    training: {
      eyebrow: "Teacher Training",
      title: "Training the Future Yoga Teachers of the World",
      paragraphs: [
        "Teaching yoga is not a skill you acquire by watching it done well. It demands a deep understanding of alignment, breath mechanics, sequencing, anatomy, and the subtle art of reading a room full of students at different stages of their journey. That is exactly what we built at Nirvana Yoga School.",
        "Recognized as the best yoga teacher training in Rishikesh, our programs are rooted in the classical traditions that the city has been the custodian of for centuries. From Hatha and Ashtanga to Kundalini and beyond, students move through a structured curriculum that is as demanding as it is rewarding. You get to cover asana practice, yoga philosophy, pranayama, and teaching methodology in real depth.",
        "What sets our graduates apart is the live teaching experience. Students step onto the mat as teachers, receiving direct feedback from instructors who have spent years in the classroom and on the mat themselves. There are no shortcuts here. By the time you complete your certification, you will know how to hold a space, adapt to your students, and carry the lineage of this practice forward with confidence and integrity.",
        "And with a Yoga Alliance certification, your skills will be recognized globally.",
      ],
      image: IMAGES.training,
      imageAlt: "Yoga Courses and facilities offered at Nirvana Yoga School",
      badge: "Yoga Alliance certification, recognized globally",
    },
    offer: {
      eyebrow: "Programs",
      title: "Everything We Offer",
      lead: "We provide intense yoga retreats and teacher training courses in addition to our regular yoga lessons. Our retreats are designed to give a comprehensive yoga experience, combining daily yoga instruction, meditation sessions, nutritious meals, and outdoor activities in a tranquil and natural location. Our Yoga Alliance-approved teacher training programs provide in-depth knowledge and practical skills for people seeking to become certified yoga instructors.",
      trainingsTitle: "Our popular training programs",
      trainings: [
        {
          slug: "200-hour-yoga-teacher-training-in-rishikesh-india",
          title: "200 Hour Yoga Teacher Training in Rishikesh, India",
          description:
            "Designed to help you build a strong foundation in traditional yoga, philosophy, alignment, and teaching practices.",
        },
        {
          slug: "300-hour-yoga-teacher-training-in-rishikesh-india",
          title: "300 Hour Advanced Yoga Teacher Training",
          description:
            "Deepen your knowledge, refine your teaching skills, and take the next step in your yoga practice.",
        },
        {
          slug: "500-hour-yoga-teacher-training-in-rishikesh-india",
          title: "500 Hour Master Yoga Teacher Training",
          description:
            "A complete and immersive journey designed for serious practitioners and aspiring master teachers.",
        },
      ],
      retreatsTitle: "Short-term options",
      retreats: [
        {
          slug: "3-day-yoga-retreat-in-rishikesh-india",
          title: "3-Day Yoga Retreat",
          description:
            "A refreshing short escape to relax, recharge, and reconnect with yourself.",
        },
        {
          slug: "5-day-yoga-retreat-in-rishikesh-india",
          title: "5-Day Yoga Retreat",
          description:
            "Dive deeper into yoga and mindfulness while enjoying the peaceful energy of Rishikesh.",
        },
        {
          slug: "7-day-yoga-retreat-in-rishikesh-india",
          title: "7-Day Yoga Retreat",
          description:
            "A transformative week of yoga, meditation, healing, and inner exploration.",
        },
      ],
    },
    reviews: {
      eyebrow: "Trusted by students worldwide",
      title: "What our students say",
      description: "Real reviews from students who trained with us.",
    },
    closing: {
      title: "Begin your journey in Rishikesh",
      lead: "Have a question about a course or retreat? Our team is happy to help you choose the right program.",
      primaryCtaLabel: "Enquire Now",
      primaryCtaHref: "/enquire-now",
      secondaryCtaLabel: "Contact Us",
      secondaryCtaHref: "/contact",
    },
  };

  await db.page.update({
    where: { id: existing.id },
    data: {
      description:
        "Discover the essence of our yoga community on our About us page. Learn about our commitment to providing transformative experiences rooted in tradition.",
      image: IMAGES.hero,
      published: true,
      contentData: content,
    },
    select: { id: true },
  });

  console.log(
    `Updated ${SLUG} (${existing.id}): ${content.intro.paragraphs.length} story paragraphs, ${content.traditions.styles.length} styles, ${content.offer.trainings.length} trainings, ${content.offer.retreats.length} retreats. SEO ${seo ? "carried over" : "not found — set it in admin"}.`,
  );
  console.log(
    "Restart the dev server or save the page once in admin to clear the cached copy.",
  );
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
