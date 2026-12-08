<template>
  <PortfolioPage />
</template>

<script setup>
import PortfolioPage from '~/components/pages/PortfolioPage.vue'

// The case pages this page links to, in the order it shows them (see pages/portfolio.vue).
const { cases, en } = useContent()
const LIST = 'https://www.ogmatcha.com/en/portfolio/#works'

usePageSeo({
  mainEntity: LIST,
  graph: [
    {
      '@type': 'ItemList',
      '@id': LIST,
      itemListElement: cases.map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: en.works?.[w.slug]?.title ?? w.titleEn ?? w.title, url: `https://www.ogmatcha.com/en/work/${w.slug}/` })),
    },
  ],
  path: '/portfolio/',
  lang: 'en',
  type: 'CollectionPage',
  title: 'Work | Ju-Shen Huang 黃鉅燊',
  description:
    "Ju-Shen Huang's products: Finctory, oSave, MedaLink, PhishForge, SurPrice and Taobao Exchange, plus smaller AI, web and security projects.",
})
</script>
