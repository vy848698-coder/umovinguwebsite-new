<template>
  <div class="cl-root">

    <!-- ── Web nav ──────────────────────────────────────────────────── -->
    <header class="hsw-nav">
      <div class="hsw-shell hsw-nav-inner">
        <button class="hsw-brand" type="button" @click="navigateTo('/')">
          <img src="/op-icons/logo.png" alt="" class="hsw-brand-logo" />
          <span>umovingu</span><span class="hsw-brand-beta">BETA</span>
        </button>
        <nav class="hsw-links" aria-label="Primary navigation">
          <button type="button" @click="navigateTo('/dashboard')">Dashboard</button>
          <button type="button" @click="navigateTo('/homescore')">HomeScore</button>
          <button type="button" class="active" @click="navigateTo('/passport')">Passport</button>
          <button type="button" @click="navigateTo('/marketplace')">Marketplace</button>
          <button type="button" @click="navigateTo('/profile/learn')">Learn</button>
        </nav>
        <div class="hsw-actions">
          <button class="hsw-back" type="button" @click="onBack">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back
          </button>
        </div>
      </div>
    </header>

    <main class="hsw-shell clw-main">
      <!-- The old title/subtitle/progress head block is removed (matching
           umu-website-integration's claim/index.vue, client feedback,
           2026-10-01) - go straight into the stepper and the search card. -->
      <ClaimStepTracker
        :current="1"
        class="clw-tracker clw-tracker--centered"
      />

      <div class="clw-layout">
        <!-- Search card -->
        <section class="clw-card">
          <div class="cl-icon-square">
            <img src="/dashboard-art/searchHouse.png" alt="" />
          </div>
          <h2 class="cl-h2">Which property are you claiming?</h2>
          <p class="cl-body">
            Enter your postcode and select your address. We'll verify ownership
            via HM Land Registry.
          </p>

          <div class="cl-field-wrap">
            <div class="cl-field-label">
              {{ selectedProperty ? 'Your property' : 'Postcode or address' }}
            </div>
            <template v-if="selectedProperty">
              <SelectedAddressCard
                :property="selectedProperty"
                @change="clearSelection"
              />
              <button
                class="cl-continue"
                type="button"
                :disabled="resolving"
                @click="continueToClaim"
              >
                <span v-if="resolving" class="cl-resolving-spinner" />
                {{ resolving ? 'Opening your property…' : 'Continue with this address' }}
                <svg
                  v-if="!resolving"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </template>
            <template v-else>
              <PropertySearchInput
                placeholder="e.g. SK7 4BL"
                variant="light"
                @select="onPropertySelect"
              />
              <AddressHelp />
            </template>
          </div>

          <div class="cl-lock-note">
            <div class="cl-lock-ic">
              <img src="/build/padlock.png" alt="" />
            </div>
            <div class="cl-lock-body">
              <strong>Private by design.</strong> Your personal details are
              encrypted and never sold.
            </div>
          </div>
        </section>

        <!-- What your Founder status gives you (matching
             umu-website-integration's claim/index.vue) - replaces the old
             "What happens next" steps list. -->
        <aside class="clw-aside">
          <div class="clw-aside-card">
            <h3 class="clw-aside-title">What your Founder status gives you</h3>
            <ul class="clw-benefits">
              <li v-for="b in FOUNDER_BENEFITS" :key="b.title">
                <span class="clw-benefit-ic"><img :src="b.image" alt="" /></span>
                <div>
                  <div class="clw-step-h">{{ b.title }}</div>
                  <p>{{ b.text }}</p>
                </div>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </main>

    <SiteFooter wide />

  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import PropertySearchInput from '~/components/property/PropertySearchInput.vue'
import SiteFooter from '~/components/homescore/SiteFooter.vue'
import ClaimStepTracker from '~/components/claim/ClaimStepTracker.vue'
import SelectedAddressCard from '~/components/claim/SelectedAddressCard.vue'
import AddressHelp from '~/components/claim/AddressHelp.vue'

definePageMeta({
  middleware: 'auth',
  title: 'Claim your Property Passport',
})

const router = useRouter()
const resolving = ref(false)
const selectedProperty = ref<any>(null)

// "What your Founder status gives you" (matching umu-website-integration's
// claim/index.vue) - same 3D-render icon style the step tracker above uses
// (utils/claimSteps.ts), not flat line icons, to match the rest of this page.
const FOUNDER_BENEFITS = [
  {
    image: '/dashboard-art/passportBadge.png',
    title: 'Your Property Passport, free for life',
    text: "Build, store and share your home's record. We only pass on third-party costs where they apply.",
  },
  {
    image: '/homescore-icon/wrench.png',
    title: 'New UMU tools, free for life',
    text: 'First access to core tools we build together. External costs are separate.',
  },
  {
    image: '/build/people.png',
    title: 'A real voice',
    text: 'Vote on priorities and help shape a better way to buy and sell.',
  },
  {
    image: '/op-icons/rewards/stampTool.png',
    title: 'A permanent Founder Homeowner Number',
    text: 'Your certificate marks your place among the first million. More to come.',
  },
]

// Picking an address shows it back to the user first; the claim itself only
// starts once they confirm with "Continue" (matching
// umu-website-integration's claim/index.vue).
function onPropertySelect(property: any) {
  if (!property?.id) return
  selectedProperty.value = property
}

function clearSelection() {
  selectedProperty.value = null
}

function continueToClaim() {
  if (!selectedProperty.value?.id || resolving.value) return
  resolving.value = true
  router.push(`/claim/${selectedProperty.value.id}`)
}

const onBack = useGoBack('/dashboard')
</script>

<style scoped>
/* ── Web canvas ───────────────────────────────────────────────────── */
.cl-root {
  --brand: #00a19a;
  --brand-pale: #f0fdfa;
  --brand-soft: #99f6e4;
  --brand-dark: #007d78;
  --navy: #231d45;
  --ink: #1a1a2e;
  --ink-soft: #4a4a6a;
  --ink-faint: #9090a8;
  --line: #dbe7f5;
  --color-border: #e7ecf2;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  color: var(--navy);
  background: #f3f2ef;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont,
    'Segoe UI', Inter, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  /* `clip` keeps the sticky nav working. */
  overflow: clip;
  position: relative;
}

.cl-ambient,
.cl-mesh {
  pointer-events: none;
  position: fixed;
}

.cl-ambient {
  border-radius: 999px;
  filter: blur(48px);
  opacity: 0.16;
}

.cl-ambient-a {
  width: 300px;
  height: 300px;
  left: -100px;
  top: 120px;
  background: #00a19a;
}

.cl-ambient-b {
  width: 320px;
  height: 320px;
  right: -120px;
  top: 160px;
  background: #5a4cf0;
}

.cl-mesh {
  inset: 0;
  opacity: 0.02;
  background-image:
    linear-gradient(rgba(18, 42, 72, 0.8) 1px, transparent 1px),
    linear-gradient(90deg, rgba(18, 42, 72, 0.8) 1px, transparent 1px);
  background-size: 36px 36px;
  mask-image: linear-gradient(180deg, #000, transparent 86%);
}

/* ── Web nav (shared HomeScore pattern) ───────────────────────────── */
.hsw-shell {
  width: min(1180px, calc(100% - 48px));
  margin: 0 auto;
  position: relative;
  z-index: 2;
}

.hsw-nav {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(243, 242, 239, 0.88);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(35, 29, 69, 0.07);
}

.hsw-nav-inner {
  min-height: 66px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.hsw-brand {
  border: 0;
  background: transparent;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #0d1835;
  cursor: pointer;
  font-size: 20px;
  font-weight: 800;
  flex-shrink: 0;
  font-family: inherit;
}

.hsw-brand-logo {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.hsw-brand-beta {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: #00857f;
  background: rgba(0, 161, 154, 0.1);
  border: 1px solid rgba(0, 161, 154, 0.3);
  border-radius: 6px;
  padding: 2px 7px;
  margin-left: 2px;
}

.hsw-links {
  display: flex;
  gap: 6px;
}

.hsw-links button {
  border: 0;
  background: transparent;
  color: #475a7b;
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  padding: 10px 14px;
  border-radius: 10px;
  white-space: nowrap;
  font-family: inherit;
  transition: background 0.18s, color 0.18s;
}

.hsw-links button:hover {
  color: #0c2342;
  background: rgba(0, 161, 154, 0.08);
}

.hsw-links button.active {
  color: #00857f;
  background: rgba(0, 161, 154, 0.1);
  box-shadow: inset 0 0 0 1px rgba(0, 161, 154, 0.24);
}

.hsw-actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.hsw-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 42px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid #d8e3ee;
  background: #fff;
  color: #0c2342;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.18s, background 0.18s;
}

.hsw-back:hover {
  border-color: #bfd1e4;
  background: #f8fbff;
}

.hsw-back svg {
  width: 15px;
  height: 15px;
}

/* ── Page head ────────────────────────────────────────────────────── */
.clw-main {
  flex: 1 0 auto;
  padding: 48px 0 60px;
}

.clw-tracker {
  margin-top: 28px;
  max-width: 560px;
}

/* Below the removed title/subtitle/progress head block (matching
   umu-website-integration's claim/index.vue) - centered across the page
   instead of left-aligned under a heading, since there's no longer a
   left-aligned heading block above it. */
.clw-tracker--centered {
  max-width: 640px;
  margin: 32px auto 0;
}

.cl-continue {
  width: 100%;
  margin-top: 14px;
  height: 52px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 0;
  border-radius: 14px;
  background: #00a19a;
  color: #fff;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(0, 161, 154, 0.26);
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
}

.cl-continue:hover:not(:disabled) {
  transform: translateY(-1px);
  background: #00857f;
}

.cl-continue:disabled {
  opacity: 0.8;
  cursor: default;
}

.cl-continue svg {
  width: 17px;
  height: 17px;
}

.cl-continue .cl-resolving-spinner {
  border-color: rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
}

/* ── Two-column layout ────────────────────────────────────────────── */
.clw-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 36px;
  margin-top: 40px;
  align-items: start;
}

/* ── Search card ──────────────────────────────────────────────────── */
.clw-card {
  padding: 32px 30px 34px;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 252, 255, 0.94) 52%, rgba(239, 255, 251, 0.95) 100%);
  border: 1px solid rgba(174, 201, 231, 0.48);
  border-radius: 22px;
  box-shadow:
    0 18px 44px rgba(17, 52, 88, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.96);
}

/* The house render carries its own transparent background, so it sits straight
   on the card. The white plate only boxed it in against an already-white card,
   and its overflow:hidden clipped the art's corners. The lift moves onto the
   artwork itself so the house still reads as raised off the page. */
.cl-icon-square {
  width: 92px;
  height: 92px;
  display: grid;
  place-items: center;
  margin: 0 0 16px;
}

.cl-icon-square img {
  width: 92px;
  height: 92px;
  object-fit: contain;
  filter: drop-shadow(0 10px 18px rgba(0, 110, 104, 0.2));
}

.cl-h2 {
  font-size: 26px;
  font-weight: 800;
  color: var(--navy);
  letter-spacing: -0.02em;
  margin: 0 0 10px;
  line-height: 1.2;
}

.cl-body {
  font-size: 15px;
  color: var(--ink-soft);
  line-height: 1.6;
  margin: 0 0 22px;
}

.cl-field-wrap {
  margin-bottom: 16px;
}

.cl-field-label {
  font-size: 12px;
  font-weight: 800;
  color: var(--ink-soft);
  margin-bottom: 7px;
  letter-spacing: 0.04em;
}

.cl-lock-note {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px 14px;
  background: #f2faf8;
  border: 1px solid #cceeea;
  border-radius: 14px;
}

.cl-lock-ic {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.cl-lock-ic img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.cl-lock-body {
  font-size: 12.5px;
  color: var(--ink-soft);
  line-height: 1.5;
}

.cl-lock-body strong {
  color: var(--ink);
}

.cl-resolving {
  margin-top: 22px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ink-soft);
  font-size: 13px;
  font-weight: 600;
}

.cl-resolving-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--line);
  border-top-color: var(--brand);
  border-radius: 50%;
  animation: cl-spin 0.7s linear infinite;
}

@keyframes cl-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ── What happens next ────────────────────────────────────────────── */
.clw-aside {
  position: sticky;
  top: 90px;
}

.clw-aside-card {
  padding: 28px 26px;
  border: 1px solid rgba(231, 236, 242, 0.9);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 14px 34px rgba(17, 52, 88, 0.06);
}

.clw-aside-title {
  margin: 0 0 18px;
  font-size: 17px;
  font-weight: 900;
  color: #231d45;
  letter-spacing: -0.01em;
}

/* "What your Founder status gives you" (matching
   umu-website-integration's claim/index.vue) - replaces the old numbered
   "What happens next" steps list. */
.clw-benefits {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 20px;
}

.clw-benefits li {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.clw-benefit-ic {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
}
.clw-benefit-ic img {
  width: 48px;
  height: 48px;
  object-fit: contain;
}

.clw-step-h {
  font-size: 14.5px;
  font-weight: 800;
  color: #1a1535;
  margin-bottom: 3px;
}

.clw-benefits p {
  margin: 0;
  font-size: 13px;
  color: #6b6783;
  line-height: 1.5;
}

.cl-mobile-nav {
  display: none;
}

/* ── Responsive ───────────────────────────────────────────────────── */
@media (max-width: 980px) {
  .clw-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }

  .clw-aside {
    position: static;
    top: auto;
  }
}

@media (max-width: 899px) {
  .hsw-links {
    display: none;
  }

  .hsw-shell {
    width: calc(100% - 32px);
  }

  .hsw-nav-inner {
    min-height: 58px;
  }

  .clw-main {
    padding-top: 32px;
    padding-bottom: 96px;
  }

  .cl-mobile-nav {
    display: block;
  }
}

@media (max-width: 640px) {
  .hsw-shell {
    width: calc(100% - 24px);
  }

  .clw-card {
    padding: 24px 18px 26px;
  }

  .cl-h2 {
    font-size: 23px;
  }
}

/* Small phones: the brand, BETA tag and Back button no longer fit on one
   row, so the nav tightens and drops the BETA tag. */
@media (max-width: 460px) {
  .hsw-nav-inner {
    gap: 12px;
  }

  .hsw-brand {
    font-size: 18px;
    gap: 8px;
    min-width: 0;
  }

  .hsw-brand-beta {
    display: none;
  }

  .hsw-back {
    height: 38px;
    padding: 0 12px;
    font-size: 13px;
  }

  .clw-main {
    padding-top: 26px;
  }

  .clw-aside-card {
    padding: 22px 18px;
  }

  .cl-h2 {
    font-size: 21px;
  }
}

/* ── Big screens (>1366px) ────────────────────────────────────────
   The 1366px laptop layout is the design; wider monitors show that same
   layout scaled up (--wide-zoom = width / 1366, set in nuxt.config.ts). */
@media (min-width: 1367px) {
  .hsw-nav-inner,
  main.hsw-shell {
    zoom: var(--wide-zoom, 1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hsw-back {
    transition: none;
  }
}
</style>
