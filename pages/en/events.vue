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
  description: 'Programmes and events Ju-Shen Huang took part in: community partner at AI Post OPEN LAB 2026, STP Seed Talent Program Cohort 26 (3rd place, project competition), and RYLA 2024–25, Rotary District 3482.',
})
</script>
