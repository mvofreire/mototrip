'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { ArrowRight, BookOpen, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { matchesSearch } from '@/lib/blog/search'

export interface BlogListPost {
  slug: string
  title: string
  description: string
  /** Already formatted for the page's language */
  date: string
  cover: string | null
  /** From searchTextOf */
  searchText: string
}

// useLayoutEffect warns when it runs on the server
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * The blog's cards with a search box. The server renders every post, newest
 * first and featured; a search shows the matches in equal cards and stays in
 * the URL (?q=), so it can be shared and survives going back from a post.
 */
export function BlogList({ locale, posts }: { locale: string; posts: BlogListPost[] }) {
  const t = useTranslations('blog')
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)

  // Read after hydration: useSearchParams would leave the posts out of the
  // server's HTML
  useBrowserLayoutEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q')
    if (q) setQuery(q)
  }, [])

  const search = (value: string) => {
    setQuery(value)
    const url = new URL(window.location.href)
    if (value.trim()) url.searchParams.set('q', value.trim())
    else url.searchParams.delete('q')
    window.history.replaceState(window.history.state, '', url)
  }

  const clear = () => {
    search('')
    input.current?.focus()
  }

  const searching = query.trim() !== ''
  const results = searching ? posts.filter((p) => matchesSearch(p.searchText, query)) : posts

  return (
    <div>
      <div role="search" className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          ref={input}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchLabel')}
          className="h-11 pl-10 pr-11 [&::-webkit-search-cancel-button]:hidden"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {query && (
          <button
            type="button"
            aria-label={t('clearSearch')}
            onClick={clear}
            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Fixed height, so the cards don't move when a search starts */}
      <p className="flex h-10 items-center text-sm text-muted-foreground" aria-live="polite">
        {searching && t('searchResults', { count: results.length })}
      </p>

      {results.length > 0 ? (
        <div className="grid gap-8 md:grid-cols-2">
          {results.map((post, i) => {
            const featured = !searching && i === 0
            return (
              <Link
                key={post.slug}
                href={`/${locale}/blog/${post.slug}`}
                className={`group overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-lg ${featured ? 'md:col-span-2' : ''}`}
              >
                <div className={`relative overflow-hidden bg-muted ${featured ? 'aspect-[21/9]' : 'aspect-[16/9]'}`}>
                  {post.cover ? (
                    <Image
                      src={post.cover}
                      alt=""
                      fill
                      priority={featured}
                      sizes={featured ? '(max-width: 1024px) 100vw, 1024px' : '(max-width: 768px) 100vw, 512px'}
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-brand">
                      <BookOpen className="h-12 w-12 text-white/80" aria-hidden />
                    </div>
                  )}
                </div>
                <div className="space-y-2 p-6">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{post.date}</p>
                  <h2 className={`font-bold leading-tight group-hover:text-primary ${featured ? 'text-3xl' : 'text-2xl'}`}>{post.title}</h2>
                  <p className="text-muted-foreground">{post.description}</p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                    {t('readMore')} <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        searching && (
          <div className="rounded-lg border border-dashed px-4 py-12 text-center">
            <p className="break-words text-muted-foreground">{t('searchEmpty', { query: query.trim() })}</p>
            <Button variant="outline" className="mt-4" onClick={clear}>
              {t('searchShowAll')}
            </Button>
          </div>
        )
      )}
    </div>
  )
}
