/**
 * Client-side search for the blog list. Every published post is already on the
 * page, so matching happens in the browser: no accents, any word order, and
 * all words must appear.
 */

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** The text a post is searched by, ready for matchesSearch */
export function searchTextOf(post: { title: string; description: string; keywords?: string[] | null }): string {
  return fold([post.title, post.description, ...(post.keywords ?? [])].join(' '))
}

export function matchesSearch(searchText: string, query: string): boolean {
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => searchText.includes(word))
}
