<template>
  <div class="st-root">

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
          <button class="hsw-back" type="button" :aria-label="ppBack.label" @click="ppBack.go">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            {{ ppBack.label }}
          </button>
        </div>
      </div>
    </header>

    <main class="hsw-shell stw-main">
      <!-- Breadcrumb -->
      <nav class="stw-crumbs" aria-label="Breadcrumb">
        <button type="button" @click="ppTrail.returnTo(PASSPORT_HOME, PASSPORT_HOME)">Passport</button>
        <span aria-hidden="true">/</span>
        <button type="button" @click="ppTrail.returnTo(backToPassportUrl, backToPassportUrl)">Sections</button>
        <span aria-hidden="true">/</span>
        <strong>{{ currentStep?.title || '' }}</strong>
      </nav>

      <!-- ── Hero (full-width dark card) ─────────────────────────────── -->
      <section class="hero">
        <span class="hero-num" aria-hidden="true">{{ sectionNumberPadded }}</span>

        <div class="hero-body">
          <span class="hero-badge">
            <span class="dot"></span>
            Official record · Section {{ sectionNumber }} of {{ totalSections }}
          </span>
          <h1 class="hero-title">{{ currentStep?.title || '' }}</h1>
          <p class="hero-sub">{{ currentStep?.subtitle || '' }}</p>

          <div class="hero-stats">
            <div class="hero-stat">
              <strong>{{ answeredQuestions }}<em>/{{ totalQuestions }}</em></strong>
              <small>Questions</small>
            </div>
            <span class="hero-divider"></span>
            <div class="hero-stat">
              <strong>{{ totalTaskCount }}</strong>
              <small>Tasks</small>
            </div>
            <span class="hero-divider"></span>
            <div class="hero-stat">
              <strong>{{ completedTaskCount }}</strong>
              <small>Complete</small>
            </div>
          </div>

          <div class="hero-actions">
            <!-- UMU reads each question in this section aloud and helps
                 answer it, by voice or by tap (utils/umuSections) -->
            <button v-if="umuSectionKey" class="hbtn teal" @click="openUmu">
              <Icon name="i-lucide-mic" />
              Answer with UMU
            </button>
            <button class="hbtn ghost" @click="showHelp = true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              Help
            </button>
          </div>
        </div>

        <div class="hero-ring-wrap">
          <div class="hero-ring" :style="{ '--p': questionsPercent }">
            <div class="hero-ring-inner">
              <span class="hero-ring-pct">{{ questionsPercent }}%</span>
              <span class="hero-ring-lbl">Section answered</span>
            </div>
          </div>
          <span class="hero-updated">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            Last updated {{ lastUpdatedDisplay }}
          </span>
        </div>
      </section>

      <!-- ── Seller progress bar card ────────────────────────────────── -->
      <section class="prog-card">
        <div class="prog-avatar">
          <OPIcon name="seller" class="w-[18px] h-[18px]" />
        </div>
        <div class="prog-text">
          <strong>Questions answered by seller</strong>
          <small>You'll see updates here as the seller completes this section.</small>
        </div>
        <div class="prog-track">
          <span class="prog-fill" :style="{ width: questionsPercent + '%' }"></span>
        </div>
        <div class="prog-count">{{ answeredQuestions }} / {{ totalQuestions }}</div>
      </section>

      <!-- ── Two-column body ─────────────────────────────────────────── -->
      <div class="stw-layout">
        <section class="stw-content">
          <div class="section-head">
            <span class="eyebrow">This section</span>
            <h2 class="section-title">Question groups</h2>
            <p class="section-desc">
              {{ totalTaskCount }} {{ totalTaskCount === 1 ? 'task makes' : 'tasks make' }} up the
              {{ currentStep?.title || 'section' }}. Tap any group to review the answers.
            </p>
            <div class="legend">
              <span class="legend-item"><span class="ld done"></span> Complete</span>
              <span class="legend-item"><span class="ld progress"></span> In progress</span>
              <span class="legend-item"><span class="ld none"></span> Not started</span>
            </div>
          </div>

          <div class="tasks-list">
            <button
              v-for="(task, index) in currentStep?.tasks"
              :key="task.id"
              class="task-card"
              :class="getTaskStatus(task)"
              @click="navigateToTask(task.id)"
            >
              <span class="task-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <div class="task-icon" :class="getTaskStatus(task)">
                <!-- Tasks carry no art of their own; they take their section's
                     illustration (the navy open book for Ownership Profile),
                     never the old tan instructions book. -->
                <OPIcon :name="task.icon || currentStep?.icon || 'ownershipProfile'" class="w-[20px] h-[20px]" />
              </div>

              <div class="task-info">
                <h3 class="task-title">
                  {{ toSentenceCase(task.title) }}
                  <span v-if="task.hasPublishRequired" class="task-required-badge">
                    Required to publish
                  </span>
                </h3>
                <p v-if="task.description" class="task-description">{{ task.description }}</p>

                <div class="task-meta">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="11" height="11">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    ~{{ getTaskMinutes(task) }} min
                  </span>
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="11" height="11">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    {{ task.totalQuestions ?? 0 }} {{ (task.totalQuestions ?? 0) === 1 ? 'question' : 'questions' }}
                  </span>
                </div>

                <div class="task-progress-row">
                  <span class="task-badge" :class="getTaskStatus(task)">
                    <svg v-if="task.completed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {{ getTaskBadge(task) }}
                  </span>
                  <template v-if="task.totalQuestions > 0">
                    <div class="task-track">
                      <span class="task-fill" :class="getTaskStatus(task)" :style="{ width: getTaskProgress(task) + '%' }"></span>
                    </div>
                    <span class="task-pct">{{ getTaskProgress(task) }}%</span>
                  </template>
                </div>
              </div>

              <span class="task-arrow" :class="getTaskStatus(task)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </span>
            </button>
          </div>
        </section>

        <aside class="stw-aside">
          <!-- Points balance, level and streak for this seller — a
               point-in-time read of GET /rewards/progress, plus the
               "finish this section for a bonus" nudge. -->
          <SectionProgressCard
            :balance="progressBalance"
            :section-title="currentStep?.title || ''"
            :completed-count="completedTaskCount"
            :total-count="totalTaskCount"
            :section-complete="completedTaskCount >= totalTaskCount && totalTaskCount > 0"
            :section-bonus-points="sectionBonusPoints"
            :level="progressLevel"
            :streak="progressStreak"
            @finish-section="goToNextTask"
          />

          <!-- Expert guidance -->
          <section class="expert-card">
            <span class="expert-badge"><span class="dot"></span> Under review</span>
            <div class="expert-ic">
              <OPIcon name="expertIcon" class="w-[22px] h-[22px]" />
            </div>
            <h3 class="expert-title">Need expert guidance?</h3>
            <p class="expert-desc">
              Get professional advice from a qualified property expert on this section.
            </p>
            <span class="expert-time">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
              Minimum time: 1 day
            </span>
            <button class="expert-btn" @click="handleViewProfile">View expert profile</button>
          </section>

          <!-- Section summary -->
          <section class="summary-card">
            <h3 class="summary-title">Section summary</h3>
            <div class="summary-row">
              <span>Answered</span>
              <strong>{{ answeredQuestions }} of {{ totalQuestions }}</strong>
            </div>
            <div class="summary-row">
              <span>Tasks complete</span>
              <strong>{{ completedTaskCount }} of {{ totalTaskCount }}</strong>
            </div>
            <div class="summary-row">
              <span>Section</span>
              <strong>{{ sectionNumber }} of {{ totalSections }}</strong>
            </div>
            <div class="summary-row">
              <span>Last updated</span>
              <strong>{{ lastUpdatedDisplay }}</strong>
            </div>
          </section>

          <!-- Up next -->
          <button v-if="nextStep" class="upnext-card" @click="goToNextSection">
            <div class="upnext-ic">
              <OPIcon :name="nextStep.icon || 'ownershipProfile'" class="w-[20px] h-[20px]" />
            </div>
            <div class="upnext-text">
              <small>Up next · Section {{ sectionNumber + 1 }}</small>
              <strong>{{ nextStep.title }}</strong>
            </div>
            <svg class="upnext-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </aside>
      </div>
    </main>

    <HelpDrawer
      mode="seller"
      :show="showHelp"
      :content="currentStep?.helpContent ?? null"
      @close="showHelp = false"
    />
    <SiteFooter wide />

  </div>
</template>

<script setup>
import { usePassportRuntime } from '~/composables/usePassportRuntime'
import OPIcon from '~/components/ui/OPIcon.vue'
import SectionProgressCard from '@/components/passport-view/SectionProgressCard.vue'
import HelpDrawer from '@/components/passport-view/HelpDrawer.vue'
import SiteFooter from '~/components/homescore/SiteFooter.vue'
import { toSmartTitleCase, toSentenceCase } from '~/utils/titleCase'
import { umuSectionKeyOf, umuAssistantPath } from '~/utils/umuSections'
import {
  usePassportBack,
  usePassportTrail,
  PASSPORT_HOME,
} from '~/composables/usePassportTrail'

const route = useRoute()
const router = useRouter()

const showHelp = ref(false)

const { currentStep, steps, setCurrentStep, loadPassport } =
  usePassportRuntime()

const stepId = route.params.id

const backToPassportUrl = computed(() => {
  return `/passportview/${route.query.propertyId}`
})

// Navbar Back: the passport page the user came from (on the screen they
// left), else this section's passport when they landed here directly.
// Breadcrumbs step back through history too when that is where they lead.
const ppBack = usePassportBack(
  () => (route.query.propertyId ? backToPassportUrl.value : PASSPORT_HOME),
  'Back to passport',
)
const ppTrail = usePassportTrail()

// Sections the UMU AI assistant covers get an "Answer with UMU" button
// that opens it straight on this section
const umuSectionKey = computed(() =>
  route.query.propertyId ? umuSectionKeyOf(currentStep.value) : null,
)
const openUmu = () => {
  router.push(umuAssistantPath(String(route.query.propertyId), umuSectionKey.value))
}

// Balance / level / streak for the SectionProgressCard — fetched once on
// mount rather than kept continuously live: it's a point-in-time display,
// not something this page needs to poll.
const progressBalance = ref(0)
const progressLevel = ref({
  level: 1,
  name: 'Property Novice',
  progressPercent: 0,
  next: null,
})
const progressStreak = ref({ current: 0, longest: 0 })
// The section-completion bonus is minted by the backend inside
// POST /tasks/:id/complete. This is only the pre-announcement on the nudge —
// the section-complete screen shows the REAL figure the API returns
// (sectionBonusPoints / balanceAfterBonus). 30 is the value the reference
// build ships; if /rewards/progress ever reports its own, that wins.
const SECTION_BONUS_FALLBACK = 30
const sectionBonusPoints = ref(SECTION_BONUS_FALLBACK)

async function loadProgress() {
  const token =
    typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  try {
    const cfg = useRuntimeConfig()
    const res = await $fetch(`${cfg.public.apiBase}/rewards/progress`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    progressBalance.value = res?.balance ?? 0
    progressLevel.value = res?.level ?? progressLevel.value
    progressStreak.value = res?.streak ?? progressStreak.value
    sectionBonusPoints.value = res?.sectionBonusPoints ?? SECTION_BONUS_FALLBACK
  } catch {
    /* card just falls back to its defaults — non-critical */
  }
}

onMounted(async () => {
  if (route.query.propertyId) {
    await loadPassport(route.query.propertyId)
  }
  await loadProgress()
})

watchEffect(() => {
  if (route.params.id && steps.value.length > 0) {
    setCurrentStep(route.params.id)
  }
})

// ── Task / question tallies ────────────────────────────────────────────────
const completedTaskCount = computed(
  () => currentStep.value?.tasks?.filter((t) => t.completed).length ?? 0,
)
const totalTaskCount = computed(() => currentStep.value?.tasks?.length ?? 0)

const answeredQuestions = computed(
  () =>
    currentStep.value?.tasks?.reduce(
      (sum, t) => sum + (t.answeredQuestions ?? 0),
      0,
    ) ?? 0,
)
const totalQuestions = computed(
  () =>
    currentStep.value?.tasks?.reduce(
      (sum, t) => sum + (t.totalQuestions ?? 0),
      0,
    ) ?? 0,
)
const questionsPercent = computed(() =>
  totalQuestions.value > 0
    ? Math.round((answeredQuestions.value / totalQuestions.value) * 100)
    : 0,
)

// ── Section position within the passport ───────────────────────────────────
const orderedSteps = computed(() => {
  const list = [...steps.value]
  const hasOrder = list.some((step) => typeof step.order === 'number')
  return hasOrder
    ? list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : list
})
const currentIndex = computed(() =>
  orderedSteps.value.findIndex((s) => s.id === currentStep.value?.id),
)
const sectionNumber = computed(() =>
  currentIndex.value >= 0 ? currentIndex.value + 1 : 1,
)
const sectionNumberPadded = computed(() =>
  String(sectionNumber.value).padStart(2, '0'),
)
const totalSections = computed(() => steps.value.length || 0)
const nextStep = computed(() =>
  currentIndex.value >= 0
    ? orderedSteps.value[currentIndex.value + 1] || null
    : null,
)

// ── Last updated ───────────────────────────────────────────────────────────
const fmtDate = (d) =>
  `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleString('en-GB', {
    month: 'short',
  })} ${d.getFullYear()}`

const lastUpdatedDisplay = computed(() => {
  const raw = currentStep.value?.updatedAt || currentStep.value?.lastUpdated
  if (raw) {
    const d = new Date(raw)
    if (!isNaN(d.getTime())) return fmtDate(d)
  }
  return fmtDate(new Date())
})

// ── Task helpers ───────────────────────────────────────────────────────────
const getTaskStatus = (task) => {
  if (task.completed) return 'done'
  if ((task.answeredQuestions ?? 0) > 0) return 'progress'
  return 'none'
}

const getTaskBadge = (task) => {
  if (task.completed) return `All ${task.totalQuestions ?? 0} answered`
  if ((task.answeredQuestions ?? 0) > 0)
    return `${task.answeredQuestions} of ${task.totalQuestions} answered`
  return 'No answers yet'
}

const getTaskProgress = (task) => {
  if (task.completed) return 100
  if ((task.totalQuestions ?? 0) > 0) {
    return Math.round((task.answeredQuestions / task.totalQuestions) * 100)
  }
  return 0
}

// Approx minutes to complete — ~1 min per question, minimum 2.
const getTaskMinutes = (task) => {
  const q = Number(task?.totalQuestions ?? 0)
  if (!q) return 2
  return Math.max(2, Math.round(q * 1))
}

// ── Navigation ─────────────────────────────────────────────────────────────
const navigateToTask = (taskId) => {
  router.push(
    `/passportview/steps/tasks/${taskId}?stepId=${stepId}&propertyId=${route.query.propertyId}`,
  )
}

// Target for the SectionProgressCard's "Finish this section" nudge — the
// first task still carrying unanswered questions, so the seller lands on
// actual work rather than back at the top of a section they've part-done.
const goToNextTask = () => {
  const tasks = currentStep.value?.tasks ?? []
  const next = tasks.find((t) => !t.completed) ?? tasks[0]
  if (next) navigateToTask(next.id)
}

const goToNextSection = () => {
  if (nextStep.value) {
    router.push(
      `/passportview/steps/${nextStep.value.id}?propertyId=${route.query.propertyId}`,
    )
  }
}

const handleViewProfile = () => {
  router.push(
    `/passportview/expert?propertyId=${route.query.propertyId}&stepId=${route.params.id}`,
  )
}

</script>

<style scoped>
/* ── Web canvas ───────────────────────────────────────────────────── */
.st-root {
  --color-border: #ececf2;
  min-height: 100dvh;
  color: #231d45;
  background: #f3f2ef;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont,
    'Segoe UI', Inter, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow: clip;
  position: relative;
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

/* ── Layout ───────────────────────────────────────────────────────── */
.stw-main {
  padding: 26px 0 60px;
}

.stw-crumbs {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 18px;
  color: #9a97a8;
}
.stw-crumbs button {
  border: 0;
  background: transparent;
  color: #8b8799;
  font: inherit;
  cursor: pointer;
  padding: 0;
  transition: color 0.16s;
}
.stw-crumbs button:hover {
  color: #00857f;
}
.stw-crumbs strong {
  color: #00857f;
  font-weight: 800;
}

/* ── Hero (dark) ──────────────────────────────────────────────────── */
.hero {
  position: relative;
  overflow: hidden;
  border-radius: 26px;
  padding: 34px 36px;
  display: flex;
  align-items: center;
  gap: 28px;
  color: #fff;
  background:
    radial-gradient(120% 130% at 88% 8%, rgba(0, 161, 154, 0.28), transparent 46%),
    linear-gradient(135deg, #2c2559 0%, #221d45 52%, #1b1838 100%);
  box-shadow: 0 22px 50px rgba(29, 24, 56, 0.28);
}
.hero-num {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 240px;
  font-weight: 800;
  line-height: 1;
  color: rgba(255, 255, 255, 0.05);
  pointer-events: none;
  letter-spacing: -0.04em;
  z-index: 0;
}
.hero-body {
  flex: 1;
  min-width: 0;
  position: relative;
  z-index: 1;
}
.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 161, 154, 0.16);
  border: 1px solid rgba(47, 208, 198, 0.32);
  color: #7fe6dd;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 6px 13px;
  border-radius: 999px;
}
.hero-badge .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2fd0c6;
}
.hero-title {
  font-size: 40px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  margin: 16px 0 8px;
}
.hero-sub {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.66);
  margin: 0;
  max-width: 520px;
}
.hero-stats {
  display: flex;
  align-items: center;
  gap: 22px;
  margin: 24px 0 26px;
}
.hero-stat strong {
  display: block;
  font-size: 26px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.02em;
}
.hero-stat strong em {
  font-style: normal;
  font-size: 17px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.5);
}
.hero-stat small {
  display: block;
  margin-top: 7px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
}
.hero-divider {
  width: 1px;
  height: 34px;
  background: rgba(255, 255, 255, 0.12);
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.hbtn {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 46px;
  padding: 0 22px;
  border-radius: 999px;
  border: 1px solid transparent;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.16s ease, background 0.16s ease;
}
.hbtn:active {
  transform: scale(0.98);
}
.hbtn svg {
  width: 17px;
  height: 17px;
}
.hbtn.teal {
  background: #00a19a;
  color: #fff;
  box-shadow: 0 12px 24px -10px rgba(0, 161, 154, 0.7);
}
.hbtn.teal:hover {
  background: #00b3ab;
}
.hbtn.ghost {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.18);
  color: #fff;
}
.hbtn.ghost:hover {
  background: rgba(255, 255, 255, 0.14);
}

.hero-ring-wrap {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}
.hero-ring {
  --p: 0;
  width: 168px;
  height: 168px;
  border-radius: 50%;
  background: conic-gradient(
    from -90deg,
    #2fd0c6 calc(var(--p) * 1%),
    rgba(255, 255, 255, 0.12) 0
  );
  display: grid;
  place-items: center;
}
.hero-ring-inner {
  width: 132px;
  height: 132px;
  border-radius: 50%;
  background: #221d44;
  display: grid;
  place-content: center;
  justify-items: center;
  text-align: center;
}
.hero-ring-pct {
  font-size: 38px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1;
}
.hero-ring-lbl {
  margin-top: 8px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
}
.hero-updated {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 12px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.78);
}
.hero-updated svg {
  width: 13px;
  height: 13px;
}

/* ── Seller progress card ─────────────────────────────────────────── */
.prog-card {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-top: 16px;
  padding: 18px 24px;
  background: #fff;
  border: 1px solid #ececf2;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(35, 29, 69, 0.05);
}
.prog-avatar {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 13px;
  background: rgba(0, 161, 154, 0.1);
  display: grid;
  place-items: center;
}
.prog-text {
  flex-shrink: 0;
  min-width: 0;
}
.prog-text strong {
  display: block;
  font-size: 15px;
  font-weight: 800;
  color: #231d45;
}
.prog-text small {
  display: block;
  margin-top: 3px;
  font-size: 12.5px;
  font-weight: 500;
  color: #8b8799;
}
.prog-track {
  flex: 1;
  height: 10px;
  border-radius: 999px;
  background: #ece9e2;
  overflow: hidden;
}
.prog-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #00a19a, #2fd0c6);
  transition: width 0.4s ease;
}
.prog-count {
  flex-shrink: 0;
  font-size: 17px;
  font-weight: 800;
  color: #00857f;
}

/* ── Two-column body ──────────────────────────────────────────────── */
.stw-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 28px;
  align-items: start;
  margin-top: 34px;
}
.stw-content {
  min-width: 0;
}

.section-head {
  margin-bottom: 18px;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #00857f;
}
.eyebrow-line {
  width: 22px;
  height: 2px;
  border-radius: 2px;
  background: #00a19a;
}
.section-title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #231d45;
  margin: 12px 0 6px;
}
.section-desc {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
  color: #8b8799;
  margin: 0;
  max-width: 480px;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid #ececf2;
  font-size: 12.5px;
  font-weight: 700;
  color: #5a5570;
}
.ld {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.ld.done {
  background: #00a19a;
}
.ld.progress {
  background: #e79a2b;
}
.ld.none {
  background: #cbcdd6;
}

/* ── Task cards ───────────────────────────────────────────────────── */
.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.task-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 18px;
  width: 100%;
  text-align: left;
  padding: 20px 22px 20px 26px;
  background: #fff;
  border: 1px solid #ececf2;
  border-radius: 20px;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 6px 18px rgba(35, 29, 69, 0.04);
  transition: transform 0.14s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}
.task-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 16px;
  bottom: 16px;
  width: 4px;
  border-radius: 0 4px 4px 0;
  background: #e2e0e8;
  transition: background 0.18s ease;
}
.task-card.done::before {
  background: #00a19a;
}
.task-card.progress::before {
  background: #e79a2b;
}
.task-card:hover {
  transform: translateY(-3px);
  border-color: #00a19a;
  box-shadow: 0 18px 36px rgba(0, 161, 154, 0.18);
}
.task-card:hover::before {
  background: #00a19a;
}
/* "Required to publish" is a small amber pill, always - it used to take this
   style only while the card was hovered and otherwise read as part of the
   task title. */
.task-required-badge {
  display: inline-block;
  margin-left: 8px;
  padding: 2px 7px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #b45309;
  background: #fff3dc;
  border: 1px solid #fbe4bd;
  border-radius: 999px;
  vertical-align: middle;
  white-space: nowrap;
}

.task-title {
  color: #00857f;
}
.task-card:active {
  transform: translateY(-1px);
}
.task-index {
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 800;
  color: #b8b5c4;
  letter-spacing: 0.02em;
  width: 22px;
}
/* Section icons are full-colour illustrations (white pages, navy, teal), so
   they sit bare on the white card at a readable size with a soft light
   shadow. Status is carried by the card's left bar, not the icon. */
.task-icon {
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
}
.task-icon :deep(img) {
  width: 52px !important;
  height: 52px !important;
  object-fit: contain;
  filter: drop-shadow(0 6px 8px rgba(35, 29, 69, 0.14));
}
.task-info {
  flex: 1;
  min-width: 0;
}
.task-title {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #231d45;
  margin: 0 0 4px;
  transition: color 0.18s ease;
}
.task-description {
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.5;
  color: #8b8799;
  margin: 0;
}
.task-meta {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 8px;
}
.task-meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: #8b8799;
}
.task-meta svg {
  flex-shrink: 0;
  opacity: 0.8;
}
.task-progress-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
}
.task-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  background: #f1f0f4;
  color: #8b8799;
}
.task-badge svg {
  width: 12px;
  height: 12px;
}
.task-badge.done {
  background: rgba(0, 161, 154, 0.1);
  color: #00857f;
}
.task-badge.progress {
  background: rgba(231, 154, 43, 0.12);
  color: #c97e18;
}
.task-track {
  flex: 1;
  max-width: 260px;
  height: 8px;
  border-radius: 999px;
  background: #ece9e2;
  overflow: hidden;
}
.task-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #cbcdd6;
  transition: width 0.4s ease;
}
.task-fill.done {
  background: linear-gradient(90deg, #00a19a, #2fd0c6);
}
.task-fill.progress {
  background: linear-gradient(90deg, #f6b63f, #e79a2b);
}
.task-pct {
  flex-shrink: 0;
  font-size: 12.5px;
  font-weight: 800;
  color: #8b8799;
}
.task-arrow {
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #f4f3f7;
  border: 1px solid #ececf2;
  color: #8b8799;
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}
.task-arrow svg {
  width: 16px;
  height: 16px;
}
.task-arrow.done {
  background: #00a19a;
  border-color: #00a19a;
  color: #fff;
}
.task-card:hover .task-arrow {
  background: rgba(0, 161, 154, 0.1);
  border-color: rgba(0, 161, 154, 0.24);
  color: #00a19a;
}
.task-card:hover .task-arrow.done {
  background: #00857f;
  color: #fff;
}

/* ── Aside ────────────────────────────────────────────────────────── */
.stw-aside {
  position: sticky;
  top: 90px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.expert-card {
  border-radius: 22px;
  padding: 24px;
  color: #fff;
  background:
    radial-gradient(120% 120% at 90% 6%, rgba(0, 161, 154, 0.26), transparent 50%),
    linear-gradient(160deg, #2a2355 0%, #201c42 60%, #1a1736 100%);
  box-shadow: 0 18px 40px rgba(29, 24, 56, 0.2);
}
.expert-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7fe6dd;
}
.expert-badge .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2fd0c6;
}
.expert-ic {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  margin: 18px 0 14px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: grid;
  place-items: center;
}
.expert-title {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.01em;
  margin: 0 0 8px;
}
.expert-desc {
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.66);
  margin: 0 0 16px;
}
.expert-time {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 12px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.82);
  margin-bottom: 18px;
}
.expert-time svg {
  width: 13px;
  height: 13px;
}
.expert-btn {
  width: 100%;
  height: 48px;
  border: 0;
  border-radius: 14px;
  background: #00a19a;
  color: #fff;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 14px 26px -10px rgba(0, 161, 154, 0.7);
  transition: background 0.16s ease, transform 0.12s ease;
}
.expert-btn:hover {
  background: #00b3ab;
}
.expert-btn:active {
  transform: scale(0.98);
}

.summary-card {
  border-radius: 22px;
  padding: 22px 24px;
  background: #fff;
  border: 1px solid #ececf2;
  box-shadow: 0 8px 24px rgba(35, 29, 69, 0.05);
}
.summary-title {
  font-size: 17px;
  font-weight: 800;
  color: #231d45;
  margin: 0 0 6px;
}
.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 0;
  border-bottom: 1px solid #f1f0f4;
}
.summary-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.summary-row span {
  font-size: 13.5px;
  font-weight: 600;
  color: #8b8799;
}
.summary-row strong {
  font-size: 13.5px;
  font-weight: 800;
  color: #231d45;
}

.upnext-card {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  text-align: left;
  padding: 18px 20px;
  border-radius: 20px;
  border: 1px solid rgba(0, 161, 154, 0.2);
  background: linear-gradient(135deg, #e7f7f4, #edf9f6);
  cursor: pointer;
  font-family: inherit;
  transition: transform 0.14s ease, box-shadow 0.16s ease;
}
.upnext-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 28px rgba(0, 161, 154, 0.16);
}
.upnext-ic {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 13px;
  background: #e6f8f7;
  border: 1px solid #9fdcd8;
  box-sizing: border-box;
  display: grid;
  place-items: center;
}
.upnext-ic :deep(img) {
  width: 30px !important;
  height: 30px !important;
  object-fit: contain;
}
.upnext-text {
  flex: 1;
  min-width: 0;
}
.upnext-text small {
  display: block;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #00857f;
  margin-bottom: 4px;
}
.upnext-text strong {
  font-size: 16px;
  font-weight: 800;
  color: #231d45;
}
.upnext-arrow {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: #00857f;
}

/* ── Responsive ───────────────────────────────────────────────────── */
@media (max-width: 1040px) {
  .stw-layout {
    grid-template-columns: 1fr;
  }
  .stw-aside {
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
  .hero {
    flex-direction: column;
    align-items: flex-start;
    padding: 26px 24px;
    gap: 24px;
  }
  .hero-ring-wrap {
    flex-direction: row;
    align-self: stretch;
    justify-content: space-between;
    align-items: center;
  }
  .hero-title {
    font-size: 32px;
  }
  .prog-card {
    flex-wrap: wrap;
  }
  /* Text takes the room beside the icon and wraps, instead of keeping its
     one-line width and running past the card. */
  .prog-text {
    flex: 1 1 0;
  }
  .prog-track {
    order: 3;
    flex-basis: 100%;
  }
  .hero-body {
    align-self: stretch;
  }
}

@media (max-width: 640px) {
  .hsw-shell {
    width: calc(100% - 24px);
  }
  .hero-num {
    font-size: 150px;
  }
  .task-track {
    display: none;
  }
  .task-pct {
    display: none;
  }

  /* Hero: everything stays inside the card. */
  .hero {
    padding: 22px 18px;
    border-radius: 22px;
    gap: 20px;
  }
  .hero-badge {
    font-size: 10px;
    letter-spacing: 0.06em;
    padding: 5px 11px;
    line-height: 1.35;
  }
  .hero-title {
    font-size: 28px;
    margin: 14px 0 6px;
  }
  .hero-sub {
    font-size: 14px;
  }
  .hero-stats {
    flex-wrap: wrap;
    gap: 14px 16px;
    margin: 20px 0 22px;
  }
  .hero-stat strong {
    font-size: 22px;
  }
  .hero-stat strong em {
    font-size: 15px;
  }
  .hero-ring-wrap {
    flex-wrap: wrap;
    gap: 14px;
  }
  .hero-ring {
    width: 128px;
    height: 128px;
  }
  .hero-ring-inner {
    width: 100px;
    height: 100px;
  }
  .hero-ring-pct {
    font-size: 28px;
  }
  .hero-ring-lbl {
    margin-top: 5px;
    font-size: 8.5px;
  }

  .prog-card {
    padding: 16px 18px;
    gap: 14px;
  }

  /* Task cards: icon and arrow share the top row, the copy gets the full
     card width underneath rather than a narrow column between them. */
  .task-card {
    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-areas:
      'icon . arrow'
      'info info info';
    align-items: center;
    gap: 12px;
    padding: 16px 16px 16px 20px;
  }
  .task-index {
    display: none;
  }
  .task-icon {
    grid-area: icon;
    width: 52px;
    height: 52px;
  }
  .task-icon :deep(img) {
    width: 48px !important;
    height: 48px !important;
  }
  .task-arrow {
    grid-area: arrow;
    width: 38px;
    height: 38px;
  }
  .task-info {
    grid-area: info;
  }
  .task-title {
    font-size: 16px;
  }
  .task-description {
    font-size: 13px;
  }
  .task-required-badge {
    display: block;
    width: fit-content;
    margin: 6px 0 2px;
  }
  .task-progress-row {
    margin-top: 12px;
    flex-wrap: wrap;
  }
}
@media (max-width: 520px) {
  /* Breadcrumb wraps as a line of text instead of squeezing the section
     name into a narrow column beside the first two crumbs. */
  .stw-crumbs {
    flex-wrap: wrap;
    row-gap: 4px;
    line-height: 1.4;
  }
}
@media (max-width: 380px) {
  /* The count joins the bar's row so the text keeps the top row. */
  .prog-text {
    flex: 1 1 calc(100% - 64px);
  }
  .prog-track {
    flex: 1 1 0;
  }
  .prog-count {
    order: 4;
    font-size: 15px;
  }
  .hero-title {
    font-size: 24px;
  }
  .hero-stat strong {
    font-size: 20px;
  }
  .hero-actions > * {
    flex: 1 1 auto;
    justify-content: center;
  }
}

/* ── Big screens ──────────────────────────────────────────────────────
   Scale with the window width (--wide-zoom = width / 1366, set in
   nuxt.config.ts) so a desktop monitor shows this exactly as a 1366px
   laptop does, only bigger. Zoom multiplies vh/dvh too, so any
   viewport-height rule divides the zoom back out. Nothing changes at
   1366px or below. */
@media (min-width: 1367px) {
  .hsw-shell { zoom: var(--wide-zoom, 1); }
}

/* Phones: Back shrinks to its arrow so a long label ("Back to questions")
   can't push it off the bar. The label stays its accessible name. */
@media (max-width: 520px) {
  .hsw-back {
    width: 42px;
    padding: 0;
    gap: 0;
    justify-content: center;
    font-size: 0;
  }
}

/* Small phones: logo, "?" and Back must all fit the bar. */
@media (max-width: 380px) {
  .hsw-brand-beta {
    display: none;
  }
  .hsw-actions {
    gap: 6px;
  }
  .hsw-nav-inner {
    gap: 10px;
  }
}
</style>
