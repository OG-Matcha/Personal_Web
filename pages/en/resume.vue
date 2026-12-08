<template>
  <ResumePage />
</template>

<script setup>
import ResumePage from '~/components/pages/ResumePage.vue'

const { site } = useContent()

usePageSeo({
  path: '/resume/',
  lang: 'en',
  type: 'WebPage',
  dateModified: site.asOf,
  title: `Ju-Shen Huang résumé: ${site.counts.awards} awards, ${site.counts.topPrizes} national top prizes | 黃鉅燊`,
  // 2026-12-08: lead with what only this page has, the CV to download (see pages/resume.vue).
  description: `Ju-Shen Huang's résumé: download a two-page CV (English or Chinese) or read the full record: ${site.counts.awards} awards (${site.counts.topPrizes} national top prizes), ${site.counts.researchGrants} NSTC grants, Finctory CTO.`,
})
</script>
