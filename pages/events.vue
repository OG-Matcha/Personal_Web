<template>
  <EventsPage />
</template>

<script setup>
import EventsPage from '~/components/pages/EventsPage.vue'

const { site } = useContent()

usePageSeo({
  path: '/events/',
  lang: 'zh',
  type: 'CollectionPage',
  dateModified: site.asOf,
  title: '活動紀錄 | 黃鉅燊 Ju-Shen Huang',
  description: '黃鉅燊參加過的培訓和活動：AI郵報 OPEN LAB 2026 社群夥伴、STP 種子人才培訓計畫第 26 屆（葡萄王生技組，專案競賽第三名）、國際扶輪 3482 地區 RYLA 2024-25 學員。',
})
</script>
