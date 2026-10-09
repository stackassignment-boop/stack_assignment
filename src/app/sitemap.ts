import { MetadataRoute } from 'next'
import { db } from '@/lib/db'
import { universities } from '@/data/universities'
import { isIndexable, requirementPath } from '@/lib/requirement-url'

// Force fresh data on every request. Without this, Next.js can statically
// cache the sitemap at build time — meaning newly uploaded requirements
// (and any other DB-driven content) wouldn't appear in sitemap.xml until
// the next deployment, slowing down how quickly Google discovers them.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.stackassignment.com'

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/samples`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/integrity`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/order`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/kaplan-assignment-help`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/melbourne-institute-of-technology-assignment-help`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/holmes-institute-assignment-help`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/cquniversity`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/apic`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/torrens-university`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/victoria-university`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/victorian-institute-of-technology`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/deakin-university`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/la-trobe-university`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/southern-cross-institute`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/universities/academies-australasia-polytechnic`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/universities/unsw-sydney`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/universities/university-of-western-australia`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/universities/university-of-newcastle`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/university-of-canberra`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/federation-university`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/university-of-sunshine-coast`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/university-of-new-england`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/universities/de-montfort-university`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/universities/liverpool-hope-university`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/universities/university-of-bedfordshire`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/universities/solent-university`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/tools/referencing-formatter`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/draft-review`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/pdf-to-word`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/image-to-text`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/quiz-generator`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/similarity-report`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/subjects`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    ...['nursing-health','business-management','it-computing-cyber-security','accounting-finance','education-social-sciences','engineering'].map((slug) => ({
      url: `${baseUrl}/subjects/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    })),
    {
      url: `${baseUrl}/requirements`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    // Hub page for the 27 university landing pages, which previously had no
    // parent linking them together.
    {
      url: `${baseUrl}/universities`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    // Free tools. Priority is deliberately high for the WAM calculator: it is
    // the only page here targeting a purely informational AU-specific query, so
    // it is the most likely to attract the organic backlinks the commercial
    // pages can't earn on their own.
    {
      url: `${baseUrl}/tools`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/tools/wam-calculator`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/australia/academic-support`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/uk/academic-support`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/guides`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },

    { url: `${baseUrl}/guides/harvard-referencing-australia`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/kbs-assessment-checklist`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/kaplan-harvard-referencing`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/cqu-apa-referencing`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/deakin-vancouver-referencing`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/torrens-marking-guide`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/uwa-assignment-cover-sheet`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/vun-turnitin`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },

    // These six guide pages exist under src/app/guides and are linked from the
    // /guides index, but were absent from the sitemap. A page missing here is
    // still crawlable, just slower to be discovered.
    { url: `${baseUrl}/guides/aglc4-referencing-australia`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/apa-7-referencing-australia`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/dissertation-proofreading-checklist`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/harvard-referencing-uk`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/plan-uk-university-assignment`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/guides/read-assessment-brief-australia`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 },

    // Added 2026-10-09. The /subjects/engineering page already named "IEEE /
    // Harvard / APA 7th" as the styles for that area while the site had no IEEE
    // guide to link to, so the page named a style and then sent the reader
    // nowhere. Listed at 0.8 rather than 0.7 because it is the only guide on the
    // site covering the numeric system.
    { url: `${baseUrl}/guides/ieee-referencing-australia`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.8 },
  ]

  // Dedicated university landing pages (dynamic route driven by
  // src/data/universities.ts)
  const universityPages = universities.map((u) => ({
    url: `${baseUrl}/universities/${u.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  // Fetch published blog posts
  let blogPosts: { slug: string; updatedAt: Date }[] = []
  try {
    blogPosts = await db.blog.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
    })
  } catch (error) {
    console.error('Failed to fetch blogs for sitemap:', error)
  }

  // Blog post pages
  const blogPages = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  // Fetch published samples
  let samplePages: { slug: string; updatedAt: Date }[] = []
  try {
    samplePages = await db.sample.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
    })
  } catch (error) {
    console.error('Failed to fetch samples for sitemap:', error)
  }

  // Sample pages
  const samples = samplePages.map((sample) => ({
    url: `${baseUrl}/samples/${sample.slug}`,
    lastModified: sample.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  // Fetch active services
  let servicePages: { slug: string; updatedAt: Date }[] = []
  try {
    servicePages = await db.service.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    })
  } catch (error) {
    console.error('Failed to fetch services for sitemap:', error)
  }

  // Service detail pages
  const services = servicePages.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: service.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  // Fetch requirement files. The uploaded document itself is never linked from
  // here — only the detail page, which renders the title, category and the
  // description written for it.
  let requirementFiles: {
    id: string
    title: string
    description: string | null
    updatedAt: Date
  }[] = []
  try {
    requirementFiles = await db.requirementFile.findMany({
      select: { id: true, title: true, description: true, updatedAt: true },
    })
  } catch (error) {
    console.error('Failed to fetch requirements for sitemap:', error)
  }

  // Requirement detail pages, filtered through exactly the same content gate
  // the page's own robots tag uses (`isIndexable`, in src/lib/requirement-url.ts).
  //
  // This replaces a blanket exclusion. The old rule kept every requirement out
  // of the sitemap on the grounds that these pages could carry private
  // assessment detail — which was correct while the page was an unexplained
  // stub. The gate makes that judgement per-record instead: a requirement is
  // submitted only once someone has written a substantial original description
  // for it, which is the only field the page publishes. Anything thinner stays
  // out of both the sitemap and the index, so nothing is ever announced to
  // Google that a person did not deliberately write.
  //
  // Keeping the two rules on one shared predicate is the point. Submitting a
  // URL that then answers `noindex` is a contradictory signal and wastes crawl
  // budget, and the two would drift apart if each carried its own threshold.
  const requirements = requirementFiles.filter(isIndexable).map((req) => ({
    url: `${baseUrl}${requirementPath(req)}`,
    lastModified: req.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  return [
    ...staticPages,
    ...universityPages,
    ...blogPages,
    ...samples,
    ...services,
    ...requirements,
  ]
}
