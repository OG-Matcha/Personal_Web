<template>
  <ContactPage />
</template>

<script setup>
import ContactPage from '~/components/pages/ContactPage.vue'

usePageSeo({
  path: '/contact/',
  lang: 'zh',
  type: 'ContactPage',
  title: '聯絡黃鉅燊：合作、演講與工作坊 | Ju-Shen Huang',
  description: '寫信給黃鉅燊（OG Matcha）。可以找我談生成式 AI／Agent 架構顧問、早期新創技術合作、軟體開發外包，或邀請講座與工作坊。直接在這一頁留言就會送到我手上，不用另外登入；想附檔案或習慣用信件往來，也可以寄 email 到 jushenhuang.jason@gmail.com。',
})
</script>
