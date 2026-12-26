import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import BlogDetailPage from '@/components/blog/BlogDetailPage'
import { db } from '@/lib/db'
import { region } from '@/lib/seo-config'

interface PageProps {
  params: Promise<{
    slug: string
  }>
}

// Generate metadata for each blog post
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params

  try {
    const blog = await db.blog.findUnique({
      where: { slug },
    })

    if (!blog) {
      return {
        title: 'Blog Post Not Found',
      }
    }

    return {
      title: blog.title,
      description: blog.excerpt || 'Read this article from Stack Assignment blog',
      keywords: blog.tags ? JSON.parse(blog.tags).join(', ') : 'academic writing, blog',
      alternates: { canonical: `https://www.stackassignment.com/blog/${blog.slug}` },
      openGraph: {
        title: blog.title,
        description: blog.excerpt || 'Read this article from Stack Assignment blog',
        url: `https://www.stackassignment.com/blog/${blog.slug}`,
        type: 'article',
        locale: region.ogLocale,
        publishedTime: blog.createdAt.toISOString(),
        images: blog.featuredImage ? [blog.featuredImage] : [],
      },
    }
  } catch (error) {
    return {
      title: 'Blog Post',
    }
  }
}

// Generate static params for all blog posts
export async function generateStaticParams() {
  try {
    const blogs = await db.blog.findMany({
      where: { isPublished: true },
      select: { slug: true },
    })

    return blogs.map((blog) => ({
      slug: blog.slug,
    }))
  } catch (error) {
    console.error('Failed to generate static params for blogs:', error)
    return []
  }
}

export const dynamic = 'force-dynamic'

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  let blog = null
  try {
    blog = await db.blog.findUnique({
      where: { slug },
      include: { author: { select: { id: true, name: true, avatar: true } } },
    })
    if (blog && !blog.isPublished) blog = null
  } catch (e) {
    console.error('Failed to fetch blog for SSR:', e)
  }
  return <BlogDetailPage slug={slug} initialBlog={blog} />
}
