<template>
  <ResumePage />
</template>

<script setup>
import ResumePage from '~/components/pages/ResumePage.vue'

const { site } = useContent()

usePageSeo({
  path: '/resume/',
  lang: 'zh',
  type: 'WebPage',
  dateModified: site.asOf,
  title: `黃鉅燊 履歷：${site.counts.awards} 項競賽獎、${site.counts.topPrizes} 座全國首獎 | Ju-Shen Huang`,
  // Counted from content/timeline.yml, never remembered.
  // 2026-12-08: 28 days at position 2.5, 73 impressions, 1 click. A name search already shows the homepage
  // first; this snippet has to say what only this page has: the CV to download and the full record.
  description: `黃鉅燊的履歷：中、英文兩頁 PDF 可直接下載。完整年表列出 ${site.counts.awards} 項競賽獎項（含 ${site.counts.topPrizes} 座全國首獎）、${site.counts.researchGrants} 個國科會研究計畫，以及斐闊 Finctory 技術長、醫數行銷 MedaLink 共同創辦人、工研院產科國際所等經歷。`,
})
</script>
