/**
 * What each case study actually is, as JSON-LD: the product node and the
 * breadcrumb. Shared by the Chinese and English pages, which used to differ:
 * the English ones had neither, so an English search knew the page only as
 * "about a person".
 */
const SITE = 'https://www.ogmatcha.com'

const NODE_TYPE: Record<string, Record<string, unknown>> = {
  // A product with an official site of its own: `url` is that site, so the product entity (and searches for its
  // name) belong there; this page stays the case study, linked to it by the WebPage's mainEntity.
  // (2026-12-08: /en/work/osave/ drew 109 impressions for "osave" at 8.6 and no clicks; MedaLink the same at 5.1.)
  osave: { '@type': 'SoftwareApplication', applicationCategory: 'FinanceApplication', operatingSystem: 'iOS, Android', url: 'https://www.finctory.com/products/osave/' },
  medalink: { '@type': 'SoftwareApplication', applicationCategory: 'BusinessApplication', url: 'https://medalink.ai/' },
  phishforge: { '@type': 'CreativeWork', sourceOrganization: { '@id': ID.ncu } },
  // A four-person hackathon entry: he is one contributor, not its creator.
  catalyst: { '@type': 'CreativeWork', award: '6th TSMC IT CareerHack, AI Ops track, 1st place (2025)', team: true },
  // The lab's site: he led the redo, members keep their own pages, so he is a
  // contributor. The live site is in sameAs (from links); url is this case page.
  // `about` names the lab itself by the @id its own site declares (2026-11-29: this page outranked the lab's site
  // for 中央資管 IFA Lab; the page is about the redo, the lab is the lab site's entity)
  ifalab: { '@type': 'CreativeWork', genre: 'Website', team: true, about: { '@type': 'ResearchOrganization', '@id': 'https://ifalab-ncu.com/#org', name: 'IFA Lab', url: 'https://ifalab-ncu.com/' } },
  finctory: { '@type': 'Organization', '@id': 'https://www.finctory.com/#org' },
  surprice: { '@type': 'WebApplication', applicationCategory: 'ShoppingApplication', operatingSystem: 'Web', browserRequirements: 'Requires a modern mobile or desktop browser' },
  taobao: { '@type': 'SoftwareApplication', applicationCategory: 'ShoppingApplication', operatingSystem: 'Chrome' },
}

const ok = (v: unknown) => Boolean(v) && !String(v).startsWith('TODO')

/**
 * `zh` is the Chinese work (links, cover, period live there); `name` and
 * `description` are in the page's own language.
 */
export function workSchema(zh: any, opts: { lang: 'zh' | 'en'; name: string; description: string }) {
  const url = `${SITE}${opts.lang === 'en' ? '/en' : ''}/work/${zh.slug}/`
  const { team, ...base } = NODE_TYPE[zh.slug] ?? { '@type': 'CreativeWork' }
  // Finctory reuses the Organization @id the Person's worksFor declares, so the
  // two are one entity across the site; everything else gets a page-local id.
  // Each language's page is its own node (one @id carrying two different
  // descriptions and urls read as one entity contradicting itself); the English
  // one names the Chinese as what it translates.
  const zhId = `${SITE}/work/${zh.slug}/#work`
  const id = (base['@id'] as string) ?? (opts.lang === 'en' ? `${url}#work` : zhId)
  const translation = !base['@id'] && opts.lang === 'en' ? { translationOfWork: { '@id': zhId }, inLanguage: 'en' } : !base['@id'] ? { inLanguage: 'zh-Hant-TW' } : {}
  const links = (zh.links ?? []).map((l: any) => l.href).filter(ok)
  // Only store listings are install URLs; the official site goes in sameAs.
  const install = links.filter((h: string) => /apps\.apple\.com|play\.google\.com|chromewebstore\.google\.com/.test(h))
  const site = links.filter((h: string) => !install.includes(h))
  const node = {
    ...base,
    '@id': id,
    name: opts.name,
    ...(zh.titleEn ? { alternateName: opts.lang === 'en' ? zh.title : zh.titleEn } : {}),
    description: opts.description,
    url: (base.url as string) ?? url,
    ...translation,
    // finctory.yml has `cover: null`; an unguarded spread would emit "image": null.
    ...(zh.cover ? { image: `${SITE}${zh.cover}` } : {}),
    ...(zh.period?.start ? { datePublished: String(zh.period.start) } : {}),
    ...(base['@type'] === 'Organization' ? { founder: { '@id': ID.person } } : team ? { contributor: { '@id': ID.person } } : { creator: { '@id': ID.person } }),
    ...(install.length && /Application$/.test(base['@type'] as string) ? { installUrl: install } : {}),
    ...(site.filter((h: string) => h !== base.url).length && base['@type'] !== 'Organization' ? { sameAs: site.filter((h: string) => h !== base.url) } : {}),
  }
  const en = opts.lang === 'en'
  const crumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: en ? 'Home' : '首頁', item: `${SITE}${en ? '/en/' : '/'}` },
      { '@type': 'ListItem', position: 2, name: en ? 'Work' : '作品集', item: `${SITE}${en ? '/en' : ''}/portfolio/` },
      { '@type': 'ListItem', position: 3, name: opts.name },
    ],
  }
  return { id, url, node, crumbs }
}
