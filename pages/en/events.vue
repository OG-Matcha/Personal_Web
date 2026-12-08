<template>
  <EventsPage />
</template>

<script setup>
import EventsPage from '~/components/pages/EventsPage.vue'

const { site } = useContent()

usePageSeo({
  path: '/events/',
  lang: 'en',
  type: 'CollectionPage',
  dateModified: site.asOf,
  title: 'Events | Ju-Shen Huang 黃鉅燊',
  description: 'Programmes Ju-Shen Huang took part in: community partner at AI Post OPEN LAB 2026, STP Seed Talent Program Cohort 26 (3rd place, project competition) and Rotary RYLA 2024–25.',
})
</script>
