<template>
  <div>
    <Station id="events" wide :title="t.title" :lede="t.lede" heading-tag="h1">
      <template #meta>
        <p class="figures">{{ t.count }}</p>
      </template>

      <ol class="ev">
        <li v-for="e in list" :id="e.id" :key="e.id" class="ev-item">
          <article :aria-labelledby="`${e.id}-h`">
            <header class="ev-head">
              <p class="ev-when figures"><time :datetime="e.date">{{ e.when }}</time></p>
              <h2 :id="`${e.id}-h`" class="ev-title">{{ keep(e.title) }}</h2>
              <p class="ev-role">{{ e.role }}<span class="ev-place"> · {{ e.place }}</span></p>
              <p v-if="e.result" class="ev-result">{{ keep(e.result) }}</p>
            </header>

            <div class="ev-body">
              <p class="ev-summary">{{ keep(e.summary) }}</p>
              <template v-if="e.did?.length">
              <h3 class="ev-did-h">{{ t.did }}</h3>
              <ul class="ev-did">
                <li v-for="d in e.did" :key="d">{{ keep(d) }}</li>
              </ul>
              </template>
              <p v-if="e.proof" class="ev-proof">
                <a :href="e.proof" v-bind="linkAttrs(e.proof)">{{ t.proof }}&nbsp;→</a>
              </p>
            </div>

            <ul class="ev-photos" :class="`ev-photos--${e.photos.length}`">
              <li v-for="p in e.photos" :key="p.src" class="ev-photo">
                <SiteShot :src="p.src" :alt="p.alt" :fit="p.fit ?? 'cover'" focus="center" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" width="800" height="600" />
              </li>
            </ul>
          </article>
        </li>
      </ol>
    </Station>
  </div>
</template>

<script setup>
import Station from '~/components/studio/Station.vue'

const { events, en } = useContent()
const { locale } = useLocale()

// English merges per event; photo alts merge by position.
const list = computed(() =>
  locale.value === 'en'
    ? events.map((e) => {
        const x = en.events?.[e.id] ?? {}
        const photos = e.photos.map((p, i) => ({ ...p, ...(x.photos?.[i] ?? {}) }))
        return { ...e, ...x, photos, when: x.when ?? e.when }
      })
    : events
)

const t = computed(() =>
  locale.value === 'en'
    ? {
        title: 'Events',
        lede: 'Programmes and events I took part in: what each one was, and what I did there.',
        count: `${events.length} events`,
        did: 'What I did',
        proof: 'Certificate',
      }
    : {
        title: '活動紀錄',
        lede: '參加過的培訓和活動：那是什麼場合，我在裡面做了什麼。',
        count: `${events.length} 場`,
        did: '我做了什麼',
        proof: '結業證書',
      }
)
</script>

<style scoped>
.ev {
  display: grid;
  gap: var(--sp-8, 4rem);
  margin-top: var(--sp-7);
}

.ev-item article {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--sp-4) var(--sp-7);
  padding-top: var(--sp-6);
  border-top: 1px solid var(--rule);
}

@media (min-width: 1024px) {
  .ev-item article {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  }
  .ev-photos {
    grid-column: 1 / -1;
  }
}

.ev-when {
  font-size: var(--step--1);
  color: var(--ink-3);
}

.ev-title {
  margin-top: var(--sp-1);
  font-size: var(--step-2);
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.ev-role {
  margin-top: var(--sp-2);
  font-weight: 600;
}

.ev-place {
  font-weight: 400;
  color: var(--ink-2);
}

.ev-result {
  margin-top: var(--sp-2);
  font-size: var(--step--1);
  font-weight: 600;
  color: var(--pop-ink);
}

.ev-summary {
  color: var(--ink-2);
}

.ev-did-h {
  margin-top: var(--sp-4);
  font-size: var(--step--1);
  font-weight: 700;
  color: var(--ink-3);
}

.ev-did {
  margin-top: var(--sp-2);
  padding-left: 1.2em;
  list-style: disc;
}

.ev-did li + li {
  margin-top: var(--sp-1);
}

.ev-proof {
  margin-top: var(--sp-3);
  font-weight: 600;
}

.ev-proof a {
  color: var(--pop-ink);
}

.ev-photos {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--sp-3);
}

@media (min-width: 640px) {
  .ev-photos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ev-photos--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.ev-photo {
  aspect-ratio: 4 / 3;
  border: 1px solid var(--rule);
  overflow: hidden;
}
</style>
