import type { Metadata } from 'next'
import { buildAlternates } from '@/lib/seo'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { BlogList } from '@/components/features/blog/blog-list'
import { coverOf, getPublishedPosts, pickTranslation } from '@/lib/blog/posts'
import { searchTextOf } from '@/lib/blog/search'

export const revalidate = 3600

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'blog' })
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: buildAlternates(locale, '/blog'),
  }
}

export default async function BlogPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'blog' })
  // Newest first; the cover is an uploaded image or the map of the post's main route
  const published = await getPublishedPosts().catch(() => [])
  const date = (iso: string | null) => (iso ? new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(iso)) : '')
  const posts = published.flatMap((post) => {
    const c = pickTranslation(post, locale)
    if (!c) return []
    return {
      slug: post.slug,
      title: c.title,
      description: c.description,
      date: date(post.published_at),
      cover: coverOf(post),
      searchText: searchTextOf(c),
    }
  })

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
          <p className="text-lg text-muted-foreground">{t('subtitle')}</p>
        </div>

        <BlogList locale={locale} posts={posts} />
      </div>
    </div>
  )
}
