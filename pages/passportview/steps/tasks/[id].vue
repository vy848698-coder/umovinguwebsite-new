<template>
  <div v-if="!showSectionComplete" class="tk-root">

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

    <div class="tk-split">

      <!-- ── Left dark sidebar ─────────────────────────────────────── -->
      <aside class="tk-side">
        <span class="side-badge">
          <span class="dot"></span>
          {{ currentStep?.title || '' }}
        </span>

        <div v-if="currentStep?.icon" class="side-icon">
          <OPIcon :name="currentStep.icon" class="w-[116px] h-[88px]" />
        </div>

        <h1 class="side-title">{{ currentStep?.title || '' }}</h1>
        <p class="side-sub">{{ toSentenceCase(currentTask?.title) }}</p>

        <div class="side-divider"></div>

        <div class="side-progress" data-tour="q-progress">
          <div class="side-ring" :style="{ '--p': taskProgress }">
            <span>{{ totalQuestions - remainingQuestions }}/{{ totalQuestions }}</span>
          </div>
          <div class="side-progress-text">
            <small>Task Progress</small>
            <strong>
              {{ remainingQuestions }}
              {{ remainingQuestions === 1 ? 'question' : 'questions' }} remaining
            </strong>
            <span>~{{ estimatedMinutesLeft }} min left</span>
          </div>
        </div>

      </aside>

      <!-- ── Right content ─────────────────────────────────────────── -->
      <main class="tk-main">
        <div class="tk-content">
          <!-- Help + Property Photos moved here from the left rail (client
               feedback, 2026-10-06: on a narrower window the rail could
               crowd the question itself down past the fold - matches
               mobile-webapp, where this sits at the top of the question
               column, not in a separate side panel). -->
          <div class="side-actions" data-tour="q-help-video">
            <button class="side-btn ghost" @click="openHelp">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              Help
            </button>
          </div>

          <!-- Property photos upload — only for "What we love about our home?" task -->
          <div
            v-if="currentTask?.key === 'give_your_home_a_story'"
            class="property-photos-section"
          >
            <h3 class="property-photos-title">Property Photos</h3>
            <p class="property-photos-sub">
              Upload photos of your property (outside, rooms, garden), or a PDF such as a
              floor plan or brochure. Photos will appear in your listing and buyer passport.
            </p>
            <p class="property-photos-hint">{{ UPLOAD_HINT_IMAGES_AND_PDF }}</p>

            <div v-if="propertyImages.length > 0" class="property-photos-grid">
              <div
                v-for="(img, index) in propertyImages"
                :key="img"
                class="property-photo-item"
              >
                <a
                  v-if="isPropertyFileTile(img)"
                  :href="img"
                  target="_blank"
                  rel="noopener"
                  class="property-file-tile"
                  :title="`Open ${uploadFileName(img)}`"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="property-file-icon">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span class="property-file-kind">{{ isPdfUpload(img) ? 'PDF' : 'File' }}</span>
                  <span class="property-file-name">{{ uploadFileName(img) }}</span>
                  <span class="property-file-open">Open ↗</span>
                </a>
                <img
                  v-else
                  :src="img"
                  :alt="`Photo ${index + 1}`"
                  class="property-photo-thumb"
                  @error="onPropertyPhotoError(img)"
                />
                <button
                  class="property-photo-delete"
                  @click="removePropertyImage(index)"
                  title="Remove photo"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="white" stroke-width="2.5" stroke-linecap="round" />
                    <line x1="6" y1="6" x2="18" y2="18" stroke="white" stroke-width="2.5" stroke-linecap="round" />
                  </svg>
                </button>
              </div>
            </div>

            <div class="property-photos-actions">
              <label class="add-photos-btn" :class="{ disabled: uploadingImages }">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
                </svg>
                {{ uploadingImages ? 'Uploading...' : 'Add Photos or PDF' }}
                <input
                  type="file"
                  :accept="UPLOAD_ACCEPT_IMAGES_AND_PDF"
                  multiple
                  class="hidden-file-input"
                  :disabled="uploadingImages"
                  @change="handlePropertyImageUpload"
                />
              </label>
            </div>
            <ul v-if="propertyUploadErrors.length" class="property-photos-errors" role="alert">
              <li v-for="(msg, i) in propertyUploadErrors" :key="i">{{ msg }}</li>
            </ul>
          </div>

          <!-- The section's Notes task isn't a real, counted question (see
               numberedQuestions) - it has its own full-screen drawer with
               its own open/close affordance, so the "Question N of M"
               header/progress chrome above it is redundant and, worse,
               used to show the wrong "Question 1" it was explicitly
               excluded from (client bug report, 2026-10-08). -->
          <template v-if="currentQuestionType !== 'note'">
          <span class="eyebrow">This section</span>

          <div class="q-head" data-tour="q-nav">
            <div class="q-head-left">
              <h2 class="q-head-title">Question {{ questionNumber }}</h2>
              <div class="q-head-sub">
                {{ questionNumber }} of {{ numberedTotal }} in this section
              </div>
            </div>
            <div class="q-nav">
              <button
                v-if="currentQuestionIndex !== 0"
                class="q-nav-btn ghost-muted"
                @click="goToPreviousQuestion"
              >
                ← Previous
              </button>
              <button
                v-if="currentQuestionIndex < totalQuestions - 1"
                class="q-nav-btn"
                @click="skipQuestion"
              >
                Skip →
              </button>
            </div>
          </div>

          <div v-if="totalQuestions > 0" class="q-segments" aria-hidden="true">
            <span
              v-for="i in numberedTotal"
              :key="i"
              class="q-seg"
              :class="{
                done: i < questionNumber,
                current: i === questionNumber,
              }"
            />
          </div>
          <div v-if="totalQuestions > 0" class="q-seg-labels">
            <span>Question {{ questionNumber }} of {{ numberedTotal }}</span>
            <span>{{ remainingQuestions }} remaining</span>
          </div>
          </template>

          <QuestionPointsCard
            data-tour="q-points"
            ref="pointsCardEl"
            :balance="runningBalance"
            :question-points="currentQuestion?.points || 0"
            :question-number="currentQuestionIndex + 1"
            :total-questions="totalQuestions"
            :saved="justSaved"
            :saved-points="lastSavedPoints"
            :balance-before="balanceBeforeSave"
          />

          <!-- "What is this?" tip, as in the app. Suppressed for question types
               whose own component already renders an inner "What is this?"
               (see TYPES_WITH_INNER_TIP), otherwise the same help text shows
               twice. Text, address, chips, multi-text, multi-field and
               collaborators questions have no inner tip, so this is theirs. -->
          <div v-if="showOuterTip" class="qtip">
            <div class="qtip-ic">
              <img src="/op-icons/homescore/lightbulb.png" alt="" />
            </div>
            <div class="qtip-body">
              <strong>What is this?</strong>
              <p>{{ tipBody }}</p>
              <button
                v-if="serviceOrderItemId"
                type="button"
                class="qtip-order-btn"
                @click="navigateToServiceOrderForTask"
              >
                Ask UMovingU to arrange this instead
              </button>
            </div>
          </div>

          <div class="question-section">
            <div v-if="currentQuestion" class="question-content">
              <div
                v-if="showOptions"
                class="answer-section answer-section--visible"
              >
                <div
                  v-if="
                    currentQuestionType !== 'multipart' ||
                    currentQuestion?.repeatable
                  "
                  class="question-card"
                >
                  <component
                    :key="currentQuestion?.id"
                    :is="getQuestionComponent"
                    :question="currentQuestion"
                    :answer="currentQuestion.answer"
                    :display="
                      currentQuestion.display || currentQuestion.type?.toLowerCase()
                    "
                    :passport-id="route.query.propertyId || ''"
                    :property-facts="propertyFacts"
                    :displayed-question="displayedQuestion"
                    :show-question-cursor="showQuestionCursor"
                    :displayed-description="displayedDescription"
                    :show-description-cursor="showDescriptionCursor"
                    :displayed-help="displayedHelp"
                    :show-help-cursor="showHelpCursor"
                    :show-order-cta="!!serviceOrderItemId"
                    @update="updateAnswer"
                    @part-ready-to-advance="onPartReadyToAdvance"
                    @order-cta="navigateToServiceOrderForTask"
                    @corrected="onTenureCorrected"
                  />
                </div>
                <component
                  v-else
                  :key="currentQuestion?.id"
                  :is="getQuestionComponent"
                  :question="currentQuestion"
                  :answer="currentQuestion.answer"
                  :display="
                    currentQuestion.display || currentQuestion.type?.toLowerCase()
                  "
                  :passport-id="route.query.propertyId || ''"
                  :property-facts="propertyFacts"
                  :displayed-question="displayedQuestion"
                  :show-question-cursor="showQuestionCursor"
                  :displayed-description="displayedDescription"
                  :show-description-cursor="showDescriptionCursor"
                  :displayed-help="displayedHelp"
                  :show-help-cursor="showHelpCursor"
                  :show-order-cta="!!serviceOrderItemId"
                  @update="updateAnswer"
                  @part-ready-to-advance="onPartReadyToAdvance"
                  @order-cta="navigateToServiceOrderForTask"
                  @corrected="onTenureCorrected"
                />

                <div v-if="hasAdditionalInfo" class="question-card">
                  <TextUploadQuestion
                    :question="{
                      description:
                        'Please provide additional supporting information',
                      uploadInstruction: currentQuestion.uploadInstruction,
                      instructionText: currentQuestion.instructionText,
                      placeholder: currentQuestion.placeholder,
                    }"
                    :answer="additionalInfoAnswer"
                    :display="additionalInfoDisplay"
                    @update="updateAdditionalInfo"
                  />
                </div>

                <!-- Resolution pathway (client handoff, 2026-09-29): opened
                     inline below the question when the just-saved answer
                     matched a known trigger. Most questions aren't mapped to
                     pathway content yet, so this stays empty for now.
                     Matches the source prototype's own flow: every answered
                     step stays on screen (not collapsed away) and stays
                     editable - picking a different answer on an earlier one
                     supersedes whatever came after it, exactly like the
                     prototype's cascading resets. New steps append below,
                     they don't replace what's already shown. -->
                <TransitionGroup v-if="activePathway" name="pw-step" tag="div" class="pw-flow">
                  <PathwayStepCard
                    v-for="(visible, i) in pathwayVisibleSteps"
                    :key="`${visible.stepId}:${pathwayAttempt}`"
                    :passport-id="String(route.query.propertyId || '')"
                    :pathway="activePathway.pathway"
                    :current-step-id="visible.stepId"
                    :step-position="i"
                    :total-steps="pathwayVisibleSteps.length"
                    :selected-label="visible.answerLabel"
                    :answered-evidence-file-urls="visible.evidenceFileUrls"
                    @answer="onPathwayAnswer"
                    @defer="onPathwayDefer"
                  />
                  <PathwayOutcomeCard
                    v-if="activePathway.journey.status !== 'IN_PROGRESS'"
                    key="outcome"
                    :pathway="activePathway.pathway"
                    :status="activePathway.journey.status"
                    @continue="onPathwayContinue"
                  />
                </TransitionGroup>
              </div>
            </div>
          </div>

          <button
            v-if="!activePathway"
            class="submit-btn"
            data-tour="q-save"
            @click="saveAnswer"
            :disabled="!isAnswerValid || isSaving"
            :class="{ 'submit-btn--saving': isSaving }"
          >
            <span v-if="isSaving" class="submit-btn-spinner" />
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
            {{ isSaving ? 'Saving…' : 'Save and go to next question' }}
          </button>
          <p v-if="!isAnswerValid && submitHint" class="submit-hint">
            {{ submitHint }}
          </p>
        </div>
      </main>

    </div>

    <SiteFooter wide />

  </div>

  <div v-if="showSectionComplete">
    <SectionCompleteCelebration
      v-model="showSectionComplete"
      :section-bonus-points="sectionBonusPoints"
      :total-points-before="totalPointsBefore"
      :total-points-after="totalPointsAfter"
      @continue="handleContinue"
    />
  </div>

  <OnboardingTour
    ref="questionTourRef"
    :steps="questionTourSteps"
    storage-key="umu_tour_question_v1"
  />

  <HelpDrawer
    :show="showHelp"
    :content="activeHelpContent"
    mode="seller"
    @close="showHelp = false"
  />

  <ArrangeServiceModal
    :show="showArrangeServiceModal"
    :passport-id="String(route.query.propertyId || '')"
    :section="currentStep?.key || ''"
    :item-id="serviceOrderItemId || ''"
    :item-label="serviceOrderItemId ? SERVICE_ORDER_ITEM_LABELS[serviceOrderItemId] : ''"
    :property-address="propertyFacts?.addressLine1 || ''"
    :postcode="propertyFacts?.postcode || ''"
    @close="showArrangeServiceModal = false"
  />

</template>

<script setup>
import ArrangeServiceModal from '~/components/passport-view/ArrangeServiceModal.vue'
import { isQuestionAnswerValid } from '~/utils/questionAnswer'
import { cleanHelpText, cleanDescription } from '~/utils/umuGuide'
import { usePassportRuntime } from '~/composables/usePassportRuntime'
import QuestionPointsCard from '~/components/passport-view/QuestionPointsCard.vue'
import SectionCompleteCelebration from '~/components/passport-view/SectionCompleteCelebration.vue'
import RadioQuestion from '~/components/passport-view/questions/RadioQuestion.vue'
import TextUploadQuestion from '~/components/passport-view/questions/TextUploadQuestion.vue'
import CheckboxQuestion from '~/components/passport-view/questions/CheckboxQuestion.vue'
import ChipsQuestion from '~/components/passport-view/questions/ChipsQuestion.vue'
import NoteQuestion from '~/components/passport-view/questions/NoteQuestion.vue'
import DateQuestion from '~/components/passport-view/questions/DateQuestion.vue'
import ScaleQuestion from '~/components/passport-view/questions/ScaleQuestion.vue'
import MultipartQuestion from '~/components/passport-view/questions/MultipartQuestion.vue'
import RepeatableItemQuestion from '~/components/passport-view/questions/RepeatableItemQuestion.vue'
import MultiTextInputQuestion from '@/components/passport-view/questions/MultiTextInputQuestion.vue'
import MultiFieldFormQuestion from '@/components/passport-view/questions/MultiFieldFormQuestion.vue'
import BoundaryResponsibilityQuestion from '~/components/passport-view/questions/BoundaryResponsibilityQuestion.vue'
import OPIcon from '~/components/ui/OPIcon.vue'
import HelpDrawer from '~/components/passport-view/HelpDrawer.vue'
import OnboardingTour from '~/components/ui/OnboardingTour.vue'
import { toSentenceCase } from '~/utils/titleCase'
import { normalizeUploadUrl, normalizeUploadUrls } from '~/utils/normalizeUploadUrl'
import {
  UPLOAD_ACCEPT_IMAGES_AND_PDF,
  UPLOAD_HINT_IMAGES_AND_PDF,
  UPLOAD_MAX_MB,
  validateUploadFile,
  withInferredType,
  isPdfUpload,
  uploadFileName,
} from '~/utils/uploadRules'
import SiteFooter from '~/components/homescore/SiteFooter.vue'
import PathwayStepCard from '~/components/passport-view/PathwayStepCard.vue'
import PathwayOutcomeCard from '~/components/passport-view/PathwayOutcomeCard.vue'
import { usePathways } from '~/composables/usePathways'
import { usePassportBack, usePassportTrail } from '~/composables/usePassportTrail'

const route = useRoute()
const router = useRouter()

const {
  currentStep,
  currentTask,
  currentQuestions,
  currentQuestionIndex,
  currentQuestion,
  setCurrentStep,
  setCurrentTask,
  loadPassport,
  loadQuestions,
  loadSectionQuestions,
  goToQuestion,
  saveAnswer: apiSaveAnswer,
  completeTask,
  moveToNextQuestion,
  moveToPreviousQuestion,
} = usePassportRuntime()

const { checkForCelebrations, waitForCelebrations } = usePassportAchievement()

const showSectionComplete = ref(false)
const sectionBonusPoints = ref(0)
const totalPointsBefore = ref(0)
const totalPointsAfter = ref(0)
const isSaving = ref(false)

// Resolution pathway opened by the last-saved answer, if any (client
// handoff, 2026-09-29). null for the overwhelming majority of questions,
// which aren't mapped to pathway content yet — see usePathways.ts.
const { getGuidanceAndPathway, advanceJourney, deferJourney } = usePathways()
const activePathway = ref(null) // { pathway, journey } | null
// Bumped when advancing a pathway step fails, to remount the step card
// with its options enabled again so the user can retry.
const pathwayAttempt = ref(0)
let pendingFinishAfterSaveQuestionId = null

// The full pathway flow rendered as one continuous, always-visible list —
// every already-answered step, in order, plus the live unanswered one at
// the end (only while the journey is still IN_PROGRESS). Matches the source
// prototype: nothing collapses or disappears as you progress, and every
// entry stays clickable (see PathwayStepCard) so an earlier answer can be
// changed, which supersedes whatever was answered after it.
const pathwayVisibleSteps = computed(() => {
  if (!activePathway.value) return []
  const { journey } = activePathway.value
  const steps = journey.stepAnswers.map((a) => ({
    stepId: a.stepId,
    answerLabel: a.answerLabel,
    evidenceFileUrls: a.evidenceFileUrls,
  }))
  if (journey.status === 'IN_PROGRESS') {
    steps.push({ stepId: journey.currentStepId, answerLabel: '', evidenceFileUrls: [] })
  }
  return steps
})

async function onPathwayAnswer(payload) {
  if (!activePathway.value) return
  const passportId = String(route.query.propertyId || '')
  try {
    const journey = await advanceJourney(
      passportId,
      activePathway.value.journey.id,
      payload.stepId,
      payload.answerLabel,
      payload.evidenceFileUrls,
    )
    activePathway.value = { pathway: activePathway.value.pathway, journey }
  } catch (err) {
    console.error('Failed to advance pathway:', err)
    pathwayAttempt.value++
  }
}

async function onPathwayDefer() {
  if (!activePathway.value) return
  const passportId = String(route.query.propertyId || '')
  try {
    await deferJourney(passportId, activePathway.value.journey.id)
  } catch (err) {
    console.error('Failed to defer pathway:', err)
  } finally {
    await continueAfterPathway()
  }
}

async function onPathwayContinue() {
  await continueAfterPathway()
}

// Restore an already-open (or already-resolved) pathway when navigating
// back to a question that has one, e.g. after a reload, Previous/Skip, or
// simply revisiting the section later — checkPathwayThenFinish() only ever
// runs right after a fresh save, so without this a journey that was opened
// earlier becomes invisible the moment you leave the question, even though
// it's still sitting IN_PROGRESS server-side.
watch(
  currentQuestion,
  async (q) => {
    activePathway.value = null
    if (!q?.id || !q?.answer) return
    try {
      const { journey, pathway } = await getGuidanceAndPathway(q.id, '')
      // Skip/Previous can move on before this resolves; don't show one
      // question's pathway under another.
      if (currentQuestion.value?.id !== q.id) return
      if (journey && pathway) activePathway.value = { pathway, journey }
    } catch (err) {
      console.error('Pathway restore failed (non-blocking):', err)
    }
  },
  { immediate: true },
)

async function continueAfterPathway() {
  activePathway.value = null
  const questionId = pendingFinishAfterSaveQuestionId
  pendingFinishAfterSaveQuestionId = null
  if (questionId) await finishAfterSave(questionId)
}

async function checkPathwayThenFinish(questionId, answerValueForGuidance) {
  try {
    const value =
      typeof answerValueForGuidance === 'string'
        ? answerValueForGuidance
        : JSON.stringify(answerValueForGuidance)
    const { journey, pathway } = await getGuidanceAndPathway(questionId, value)
    if (journey && pathway) {
      activePathway.value = { pathway, journey }
      pendingFinishAfterSaveQuestionId = questionId
      return
    }
  } catch (err) {
    console.error('Pathway guidance lookup failed (non-blocking):', err)
  }
  await finishAfterSave(questionId)
}

// Running points balance shown on the per-question points card, plus the
// transient "Answer Saved" state it flashes into after each save. Live
// from page load, updated optimistically on every answer.
const runningBalance = ref(0)
const justSaved = ref(false)
const lastSavedPoints = ref(0)
const balanceBeforeSave = ref(0)
const pointsCardEl = ref(null)
let justSavedTimeout = null

// The points card sits above the question, which on long forms (multipart,
// repeatable items) can be well below the fold — without this, saving while
// scrolled down silently advances and the "Saved" animation plays entirely
// off-screen.
function scrollToPointsCard() {
  const el = pointsCardEl.value?.$el
  if (!el || typeof el.scrollIntoView !== 'function') return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function recordPointsEarned(pointsAwarded) {
  // 0 means the backend's idempotency guard fired (question already
  // answered before) — nothing new was earned, so don't flash "Saved".
  if (!pointsAwarded) return
  balanceBeforeSave.value = runningBalance.value
  runningBalance.value += pointsAwarded
  lastSavedPoints.value = pointsAwarded
  justSaved.value = true
  scrollToPointsCard()
  if (justSavedTimeout) clearTimeout(justSavedTimeout)
  // Long enough to read the SAVED! state and watch the balance count-up
  // (1600ms, see QuestionPointsCard's startCountUp) finish with a beat to
  // spare, rather than reverting to the next question mid-animation.
  justSavedTimeout = setTimeout(() => {
    justSaved.value = false
  }, 3200)
}

async function loadRunningBalance() {
  const token =
    typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  try {
    const cfg = useRuntimeConfig()
    const res = await $fetch(`${cfg.public.apiBase}/rewards/balance`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    runningBalance.value = res?.balance ?? 0
  } catch {
    /* card just starts at 0 — non-critical */
  }
}

onBeforeUnmount(() => {
  if (justSavedTimeout) clearTimeout(justSavedTimeout)
})
const additionalInfoAnswer = ref(null)

const showHelp = ref(false)

// Use question-level content if available, fall back to step (section) level
const activeHelpContent = computed(
  () =>
    currentQuestion.value?.helpContent ??
    currentStep.value?.helpContent ??
    null,
)
const hasHelp = computed(() => !!activeHelpContent.value)

function openHelp() {
  showHelp.value = true
}

const stepId = route.query.stepId
const taskId = route.params.id

const backToStepsUrl = computed(() => {
  return `/passportview/steps/${stepId}?propertyId=${route.query.propertyId}`
})

// Navbar Back: the passport page the user came from (on the screen they
// left), else this question's section when they landed here directly.
const ppBack = usePassportBack(() => backToStepsUrl.value, 'Back to section')
// The question on screen is saved onto this page's trail entry, so coming
// Back here (from Help, the expert page, the section...) lands on it again.
const ppTrail = usePassportTrail()

// A finished section goes back to its section page: stepping back through
// history when that's where the user came from, so the browser's Back
// doesn't lead into the questions they have just finished.
function goToSection() {
  return ppTrail.returnTo(`/passportview/steps/${stepId}`, backToStepsUrl.value)
}

// Only saved once the questions have loaded (and any saved question has been
// reopened), so the previous task's question can't overwrite it first.
const questionRestored = ref(false)
watch(
  () => currentQuestion.value?.id,
  (id) => {
    if (questionRestored.value && id) ppTrail.saveScreen(route.path, { questionId: id })
  },
)

const displayedQuestion = ref('')
const displayedDescription = ref('')
const displayedHelp = ref('')

const showQuestionCursor = ref(false)
const showDescriptionCursor = ref(false)
const showHelpCursor = ref(false)

const showOptions = ref(false)

// ── Property image upload (give_your_home_a_story task) ────────────────────
const { getPropertyImages, updatePropertyImages, uploadPropertyImage } =
  usePassportApi()
const uploadApiBase = String(useRuntimeConfig().public.apiBase ?? '')
const propertyImages = ref([])
const uploadingImages = ref(false)
const propertyUploadErrors = ref([])
// URLs to render as a file tile instead of an <img>: PDFs (detected by
// isPdfUpload) plus any stored upload whose thumbnail failed to load - a
// tappable "Open" tile is more useful than a dead "Image unavailable"
// picture (client report, 2026-12-01: Property Photos now also accepts
// PDFs, e.g. a floor plan).
const propertyFileTiles = ref(new Set())

function isPropertyFileTile(url) {
  return isPdfUpload(url) || propertyFileTiles.value.has(url)
}
function markPropertyFileTile(url) {
  const next = new Set(propertyFileTiles.value)
  next.add(url)
  propertyFileTiles.value = next
}

async function loadPropertyImages() {
  const passportId = route.query.propertyId
  if (!passportId) return
  try {
    const res = await getPropertyImages(passportId)
    // Heal legacy URLs pointing at localhost:3002 from an earlier
    // misconfigured backend deploy so old uploads still render.
    propertyImages.value = normalizeUploadUrls(res.images, uploadApiBase)
  } catch {
    // ignore — not critical
  }
}

async function handlePropertyImageUpload(event) {
  const files = Array.from(event.target.files ?? [])
  if (!files.length) return
  const passportId = route.query.propertyId
  if (!passportId) return

  const errors = []
  const valid = []
  for (const file of files) {
    const problem = validateUploadFile(file)
    if (problem) errors.push(problem)
    else valid.push(withInferredType(file))
  }
  propertyUploadErrors.value = errors
  event.target.value = ''
  if (!valid.length) return

  uploadingImages.value = true
  try {
    // allSettled: one bad file shouldn't throw away the ones that worked.
    const results = await Promise.allSettled(
      valid.map((file) => uploadPropertyImage(passportId, file)),
    )
    const added = []
    results.forEach((r, i) => {
      const file = valid[i]
      if (r.status === 'fulfilled' && r.value?.url) {
        added.push(normalizeUploadUrl(r.value.url, uploadApiBase))
      } else {
        console.error('Failed to upload property file:', r.reason)
        errors.push(uploadFailureMessage(file, r.reason))
      }
    })
    if (added.length) {
      const newImages = [...propertyImages.value, ...added]
      propertyImages.value = newImages
      try {
        await updatePropertyImages(passportId, newImages)
      } catch (err) {
        console.error('Failed to save property images:', err)
        errors.push("Your files uploaded but we couldn't save them to your property. Please try again.")
      }
    }
  } finally {
    propertyUploadErrors.value = errors
    uploadingImages.value = false
  }
}

function uploadFailureMessage(file, err) {
  const status = err?.statusCode ?? err?.status ?? err?.response?.status
  const raw = err?.data?.message ?? err?.data?.error
  const serverMsg = Array.isArray(raw) ? raw.join(', ') : raw
  if (status === 413) {
    return `"${file.name}" is too large to upload. The limit is ${UPLOAD_MAX_MB} MB per file.`
  }
  if (status === 401) {
    return `"${file.name}" couldn't be uploaded because your session expired. Please refresh the page and try again.`
  }
  if (status === 403) {
    return `"${file.name}" couldn't be uploaded: you don't have permission to add files to this property.`
  }
  if (status === 502 || status === 503 || status === 504) {
    return `"${file.name}" couldn't be uploaded because our server didn't respond. Please try again in a moment (error ${status}).`
  }
  if (status) {
    return `"${file.name}" couldn't be uploaded${serverMsg ? `: ${serverMsg}` : ''} (error ${status}).`
  }
  return `"${file.name}" couldn't be uploaded. Please check your connection and try again.`
}

async function removePropertyImage(index) {
  const passportId = route.query.propertyId
  if (!passportId) return
  const updated = propertyImages.value.filter((_, i) => i !== index)
  propertyImages.value = updated
  try {
    await updatePropertyImages(passportId, updated)
  } catch (err) {
    console.error('Failed to update property images:', err)
  }
}
// A thumbnail that won't render (a PDF stored without a .pdf extension, or
// a format the browser can't preview) becomes a file tile with an "Open"
// link instead of a dead "Image unavailable" picture.
function onPropertyPhotoError(url) {
  markPropertyFileTile(url)
}
// ──────────────────────────────────────────────────────────────────────────

onMounted(async () => {
  if (!currentStep.value) {
    await loadPassport(route.query.propertyId)
  }

  setCurrentStep(stepId)
  setCurrentTask(taskId)
  // Load all questions from the entire section, starting at the clicked task
  await loadSectionQuestions(stepId, taskId)

  // Deep-linked from the publish-readiness checklist ("N required questions
  // left") — jump straight to that exact question instead of wherever
  // loadSectionQuestions would otherwise land (first unanswered in this task).
  if (route.query.questionId) {
    goToQuestion(String(route.query.questionId))
  }

  // Coming back to this entry: reopen the question the user was on.
  const savedQuestionId = ppTrail.savedScreen(route.path)?.questionId
  if (typeof savedQuestionId === 'string') goToQuestion(savedQuestionId)
  questionRestored.value = true
  if (currentQuestion.value?.id) {
    ppTrail.saveScreen(route.path, { questionId: currentQuestion.value.id })
  }

  // Load property images for the home story task
  await loadPropertyImages()

  await loadRunningBalance()

  // Track this task as the user's last visited so the "Pick up where you
  // left off" CTA on the passport view routes them straight back here.
  recordLastVisited()
  loadPropertyFacts()
})

// Address / UPRN / title number we already hold for this passport's
// property (from OS Places / EPC / HM Land Registry enrichment). Passed
// down to the question components so the "address of the property"
// question can pre-fill instead of asking the owner to re-type it.
const propertyFacts = ref(null)
async function loadPropertyFacts() {
  const passportId = route.query.propertyId
  if (!passportId) return
  const token =
    typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  const cfg = useRuntimeConfig()
  try {
    propertyFacts.value = await $fetch(
      `${cfg.public.apiBase}/passport/${passportId}/property-facts`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
  } catch {
    // non-critical - the question just won't pre-fill
  }
}

async function recordLastVisited() {
  const passportId = route.query.propertyId
  if (!passportId || !taskId) return
  const token =
    typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  const cfg = useRuntimeConfig()
  try {
    await $fetch(`${cfg.public.apiBase}/passport/${passportId}/last-visited`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: { taskId },
    })
  } catch {
    /* non-critical — silent */
  }
}

const runQuestionAnimation = (q) => {
  if (!q) return

  // Display all text immediately without animation
  displayedQuestion.value = q.question
  // A description copied from another question is left out too
  displayedDescription.value = cleanDescription(q.description, q.question || '')
  // Help copied onto a question it doesn't belong to is left out
  displayedHelp.value = cleanHelpText(q.help, `${q.question || ''} ${q.description || ''}`)

  // Show options immediately
  showOptions.value = true
}

watch(
  () => currentQuestion.value,
  (q) => {
    if (!q) {
      additionalInfoAnswer.value = null
      return
    }

    // Multipart questions store their answer as an object keyed by partKey — skip additionalInfo extraction
    if (q.type === 'multipart') {
      additionalInfoAnswer.value = null
      runQuestionAnimation(q)
      return
    }

    // Hydrate additional info from saved combined answers before animation
    if (q.answer && typeof q.answer === 'object' && !Array.isArray(q.answer)) {
      if (q.answer.additionalInfo !== undefined) {
        additionalInfoAnswer.value = q.answer.additionalInfo
        q.answer = q.answer.mainAnswer
      } else if (q.answer.radioAnswer !== undefined) {
        additionalInfoAnswer.value = q.answer.uploadedFiles || null
        q.answer = q.answer.radioAnswer
      } else {
        additionalInfoAnswer.value = null
      }
    } else {
      additionalInfoAnswer.value = null
    }

    runQuestionAnimation(q)
  },
  { immediate: true },
)

// Fires POST /tasks/:taskId/complete the moment every question belonging to
// a task has been answered (checked against currentQuestions, which
// apiSaveAnswer mutates in place before this runs). This endpoint was
// previously never called at all — completeTask was imported but unused —
// which meant the backend's section-completion bonus could never fire,
// since that logic lives entirely inside completeTask(). Returns the API
// response (sectionCompleted / sectionBonusPoints / balanceAfterBonus) or
// null if this save didn't finish a task.
async function maybeCompleteTask(questionId) {
  const q = currentQuestions.value.find((q) => q.id === questionId)
  const completedTaskId = q?._taskId
  if (!completedTaskId) return null
  const taskQuestions = currentQuestions.value.filter(
    (q) => q._taskId === completedTaskId,
  )
  if (!taskQuestions.every((q) => q.completed)) return null
  try {
    const result = await completeTask(completedTaskId)
    // The backend mints any newly-earned stamps fire-and-forget right after
    // marking the task complete, so they may not have landed yet when this
    // response comes back.
    if (result?.sectionCompleted) {
      // Stamp takes priority over section-complete — block here until any
      // newly-earned stamp's celebration has played AND been acknowledged,
      // so it never ends up appearing after section-complete (otherwise a
      // race: whichever screen is ready first wins, usually section-complete
      // since it doesn't wait on the backend's fire-and-forget evaluation).
      await waitForCelebrations()
    } else {
      // Non-section-completing save: don't block navigation to the next
      // question, but still check soon — without this a freshly-minted stamp
      // would sit invisible until the app next backgrounds/foregrounds or
      // reloads (checkForCelebrations' only other caller, in app.vue).
      setTimeout(() => checkForCelebrations(), 800)
    }
    return result
  } catch (err) {
    console.error('Error completing task:', err)
    return null
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function showSectionCompleteWithRealPoints(taskResult) {
  sectionBonusPoints.value = taskResult?.sectionBonusPoints ?? 0
  const after = taskResult?.balanceAfterBonus ?? runningBalance.value
  totalPointsAfter.value = after
  totalPointsBefore.value = Math.max(0, after - sectionBonusPoints.value)
  runningBalance.value = after
  // Let the last question's "SAVED!" card animation actually play before the
  // full-screen section-complete takeover replaces this page — otherwise the
  // celebration for the LAST question would never be seen.
  await sleep(1400)
  showSectionComplete.value = true
}

// Shared "what happens after a save resolves" — used by every save path
// (plain submit, RADIO/NOTE/multipart auto-save) once it has its
// pointsAwarded. Keeps task/section completion bookkeeping consistent
// regardless of which path triggered the save.
async function finishAfterSave(questionId) {
  const taskResult = await maybeCompleteTask(questionId)
  if (taskResult?.sectionCompleted) {
    await showSectionCompleteWithRealPoints(taskResult)
    return
  }
  const allCompleted = currentQuestions.value.every((q) => q.completed)
  if (allCompleted) {
    // Defensive fallback — every question answered but the backend didn't
    // report sectionCompleted (e.g. completeTask failed); still let the user
    // continue rather than getting stuck on this page.
    goToSection()
    return
  }
  const hasMoreQuestions = moveToNextQuestion()
  if (!hasMoreQuestions) {
    goToSection()
  }
}

const totalQuestions = computed(() => currentQuestions.value.length || 0)

// The section's own Notes task isn't a real question for the seller to
// answer - it's instructional text shown once before the actual questions
// start - so it shouldn't occupy "Question 1" and push every real question
// one number later (client feedback, 2026-10-06).
const numberedQuestions = computed(() =>
  currentQuestions.value.filter((q) => q.type?.toLowerCase() !== 'note'),
)
const numberedTotal = computed(
  () => numberedQuestions.value.length || totalQuestions.value,
)
const questionNumber = computed(() => {
  const i = numberedQuestions.value.indexOf(currentQuestion.value)
  return i >= 0 ? i + 1 : currentQuestionIndex.value + 1
})

const taskProgress = computed(() => {
  if (!currentTask.value || totalQuestions.value === 0) return 0
  const completed = currentQuestions.value.filter((q) => q.completed).length
  return Math.round((completed / totalQuestions.value) * 100)
})

const taskAnsweredCount = computed(
  () =>
    currentQuestions.value.filter((q) => q.answer != null && q.answer !== '')
      .length,
)
const estimatedMinutesLeft = computed(() => {
  const r = remainingQuestions.value || 0
  return Math.max(1, Math.round(r * 1.2))
})

// Pick a short body string out of whatever shape `helpContent` arrives in.
function extractTipBody(content) {
  if (!content) return ''
  if (typeof content === 'string') return content
  return (
    content.body ||
    content.description ||
    content.text ||
    content.summary ||
    (Array.isArray(content.sections) ? content.sections[0]?.body : '') ||
    ''
  )
}

// Resolve the tip body with fallbacks so "What is this?" always shows when
// any contextual help is available — question helpContent → step helpContent
// → question hint / description / placeholder.
const tipBody = computed(() => {
  const q = currentQuestion.value
  const s = currentStep.value
  return (
    extractTipBody(q?.helpContent) ||
    extractTipBody(s?.helpContent) ||
    q?.hint ||
    q?.description ||
    q?.subtitle ||
    q?.placeholder ||
    ''
  )
})

const SERVICE_ORDER_ITEM_BY_TASK_KEY = {
  home_survey_level1: 'l1',
  home_survey_level2: 'l2',
  home_survey_level3: 'l3',
  specialist_survey: 'special',
  property_valuation: 'val',
  flood_search: 'flood',
  drainage_water_search: 'water',
  mining_risk_search: 'mining',
  local_authority_search: 'local',
  environmental_search: 'env',
}
const SERVICE_ORDER_ITEM_LABELS = {
  l1: 'Home Survey - Level 1',
  l2: 'Home Survey - Level 2',
  l3: 'Home Survey - Level 3',
  special: 'a specialist survey',
  val: 'an independent valuation',
  flood: 'a flood search',
  water: 'a drainage & water search',
  mining: 'a mining risk search',
  local: 'a local authority search',
  env: 'an environmental search',
}
const serviceOrderItemId = computed(() => {
  const s = currentStep.value
  const t = currentTask.value
  if (!s || !t) return null
  if (s.key !== 'searches' && s.key !== 'surveys') return null
  return SERVICE_ORDER_ITEM_BY_TASK_KEY[t.key] ?? null
})

// Was a router.push to a full-page service-order flow - replaced with an
// in-page modal (client request, 2026-12-07: simpler popup instead of a
// separate catalogue-picker page) that never navigates away.
const showArrangeServiceModal = ref(false)
function navigateToServiceOrderForTask() {
  if (!serviceOrderItemId.value) return
  showArrangeServiceModal.value = true
}

const remainingQuestions = computed(() => {
  return currentQuestions.value.filter((q) => !q.completed).length
})

const normalizeQuestionType = (question) => {
  return (question?.type || '')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/-/g, '_')
}

// Question types whose component renders its own "What is this?" inside the
// answer card - the outer tip is hidden for these so the copy never shows
// twice. These are the `q.type` values the API sends (see
// getQuestionComponent), not component names; a repeatable multipart is
// type 'multipart' with repeatable:true, so it is covered by 'multipart'.
const TYPES_WITH_INNER_TIP = new Set([
  'multipart',
  'radio',
  'single_choice',
  'checkbox',
  'multiple_choice',
  'date',
  'note',
  'scale',
  'boundary',
  'text',
  'upload',
])
const typeHasInnerTip = computed(() =>
  TYPES_WITH_INNER_TIP.has(currentQuestionType.value),
)

// The tip falls back to the question's description, which the answer card
// already prints right below it - skip it then rather than say it twice.
const showOuterTip = computed(() => {
  if (!tipBody.value || typeHasInnerTip.value) return false
  const desc = (currentQuestion.value?.description || '').trim()
  return tipBody.value.trim() !== desc
})

// Why Save is still disabled. A Notes question isn't answered by picking
// anything - it completes when its notes are opened and closed.
const submitHint = computed(() =>
  currentQuestionType.value === 'note'
    ? 'Tap the notes above to read them. Closing them saves and continues.'
    : 'Answer the question to continue',
)

// One-time walkthrough of the question screen, as in the app. Auto-runs once
// per browser (storage-key).
const questionTourRef = ref(null)
const questionTourSteps = [
  {
    selector: '[data-tour="q-progress"]',
    title: 'Your progress',
    body: 'Each section is a set of short questions. This ring tracks how many you have answered and roughly how long is left.',
  },
  {
    selector: '[data-tour="q-help-video"]',
    title: 'Stuck on a question?',
    body: 'Help opens plain-English guidance for the question you are on.',
  },
  {
    selector: '[data-tour="q-points"]',
    title: 'Earn as you go',
    body: 'You collect Passport Points for every answer you save. They build up across the whole passport.',
  },
  {
    selector: '[data-tour="q-nav"]',
    title: 'Move around',
    body: 'Use Previous and Skip to jump between questions. Skipped questions stay open, so you can always come back.',
  },
  {
    selector: '[data-tour="q-save"]',
    title: 'Save and continue',
    body: 'When your answer looks right, save it here and the next question loads automatically. Finish every question in a section to unlock the next one.',
  },
]

const currentQuestionType = computed(() =>
  normalizeQuestionType(currentQuestion.value),
)

// Same rules the UMU AI assistant uses (utils/questionAnswer).
const isAnswerValid = computed(() => isQuestionAnswerValid(currentQuestion.value))

const getQuestionComponent = computed(() => {
  const type = currentQuestionType.value

  // Repeatable multipart → custom item list UI
  if (type === 'multipart' && currentQuestion.value?.repeatable) {
    return RepeatableItemQuestion
  }

  const components = {
    radio: RadioQuestion,
    single_choice: RadioQuestion,
    text: TextUploadQuestion,
    checkbox: CheckboxQuestion,
    multiple_choice: CheckboxQuestion,
    chips: ChipsQuestion,
    upload: TextUploadQuestion,
    note: NoteQuestion,
    date: DateQuestion,
    scale: ScaleQuestion,
    multipart: MultipartQuestion,
    boundary: BoundaryResponsibilityQuestion,
    multitextinput: MultiTextInputQuestion,
    multifieldform: MultiFieldFormQuestion,
  }
  return components[type] || TextUploadQuestion
})

const hasAdditionalInfo = computed(() => {
  if (!currentQuestion.value?.additionalInfoType) return false

  // Only show additional info section after the user has answered the main question
  const answer = currentQuestion.value.answer
  return answer !== null && answer !== undefined && answer !== ''
})

const additionalInfoDisplay = computed(() => {
  const type = currentQuestion.value?.additionalInfoType
  if (type) {
    const lowerType = type.toLowerCase()
    if (lowerType.includes('upload') && lowerType.includes('write'))
      return 'both'
    if (lowerType.includes('upload')) return 'upload'
    if (lowerType.includes('write')) return 'text'
  }
  return null
})

const updateAnswer = async (answer) => {
  if (!currentQuestion.value) return
  currentQuestion.value.answer = answer

  // Check if this is a NOTE question being completed
  if (currentQuestion.value.type?.toLowerCase() === 'note' && answer === true) {
    const currentId = currentQuestion.value.id
    // Section completion is driven by TASK status, not question order, so a
    // NOTE landing on the task that happens to finish the section has to wait
    // for the real outcome before deciding where to go — guessing from a
    // pre-save question-count snapshot would navigate away early and drop the
    // celebration.
    isSaving.value = true
    try {
      const { pointsAwarded } = await apiSaveAnswer(currentId, answer)
      recordPointsEarned(pointsAwarded)
      const taskResult = await maybeCompleteTask(currentId)
      if (taskResult?.sectionCompleted) {
        await showSectionCompleteWithRealPoints(taskResult)
      } else {
        goToSection()
      }
    } catch (error) {
      console.error('Error completing NOTE question:', error)
    } finally {
      isSaving.value = false
    }
    return
  }

  // Auto-save plain RADIO questions immediately on selection
  if (currentQuestion.value.type?.toLowerCase() === 'radio') {
    isSaving.value = true
    try {
      const { pointsAwarded } = await apiSaveAnswer(
        currentQuestion.value.id,
        answer,
      )
      recordPointsEarned(pointsAwarded)
      await checkPathwayThenFinish(currentQuestion.value.id, answer)
    } catch (error) {
      console.error('Error auto-saving RADIO answer:', error)
    } finally {
      isSaving.value = false
    }
    return
  }

  // Legacy, explicitly-configured multipart auto-save - kept for trigger
  // parts that AREN'T a plain RADIO (e.g. "any upload completes the
  // question"). A RADIO trigger is handled generically below instead, via
  // the part-ready-to-advance event: that covers every option on the
  // radio (not just one hardcoded value), so e.g. a Yes/No/Not-known
  // question auto-saves on both "No" and "Not known" without needing a
  // second configured value.
  if (
    currentQuestion.value.type?.toLowerCase() === 'multipart' &&
    currentQuestion.value.autoSaveOn
  ) {
    const { partKey, value } = currentQuestion.value.autoSaveOn
    const triggerPart = currentQuestion.value.parts?.find(
      (p) => p.partKey === partKey,
    )
    if (triggerPart?.type?.toLowerCase?.() !== 'radio') {
      const rawTrigger = answer[partKey]
      // DATE parts emit { value, date } — extract scalar for comparison
      const triggerPartAnswer =
        rawTrigger !== null &&
        typeof rawTrigger === 'object' &&
        'value' in rawTrigger
          ? rawTrigger.value
          : rawTrigger

      // value: '*' means "any answer to this part auto-saves" - for a
      // single-part MULTIPART question with nothing else left to fill in,
      // waiting for a separate Save click just looks like nothing happened
      // when the other option already auto-saves.
      if (value === '*' || triggerPartAnswer === value) {
        isSaving.value = true
        try {
          const { pointsAwarded } = await apiSaveAnswer(
            currentQuestion.value.id,
            answer,
          )
          recordPointsEarned(pointsAwarded)
          await checkPathwayThenFinish(currentQuestion.value.id, triggerPartAnswer)
        } catch (error) {
          console.error('Error auto-saving answer:', error)
        } finally {
          isSaving.value = false
        }
      }
    }
  }
}

// Generic multipart auto-save: fired by MultipartQuestion when a RADIO
// part was just answered and that specific choice doesn't reveal any new
// conditional part (nothing else to fill in as a direct result of this
// choice). If the question is now fully valid as a whole, save and move
// on immediately rather than leaving the user to find/click Save.
const onPartReadyToAdvance = () => {
  if (currentQuestion.value?.type?.toLowerCase() !== 'multipart') return
  if (!isAnswerValid.value || isSaving.value) return
  saveAnswer()
}

const updateAdditionalInfo = (data) => {
  additionalInfoAnswer.value = data
}

// Fired by ChipsQuestion once a tenure-correction/confirm succeeds. The
// Leasehold section may have just been added or removed, and this
// question's own locked/prefill metadata has changed server-side - both
// heavier, rarer changes than a normal answer save, so refetch rather than
// patch local state: refresh the passport's section list (sections may
// have appeared/disappeared) and this task's question list (in case the
// correction also changed which sibling questions apply).
const onTenureCorrected = async () => {
  const passportId = route.query.propertyId
  try {
    await loadPassport(passportId)
  } catch (err) {
    console.error('[tasks] failed to refresh passport sections after tenure correction', err)
  }
  try {
    await loadSectionQuestions(stepId, taskId)
  } catch (err) {
    console.error('[tasks] failed to refresh questions after tenure correction', err)
  }
}

const saveAnswer = async () => {
  if (!isAnswerValid.value || !currentQuestion.value) return

  isSaving.value = true
  try {
    let answerValue = currentQuestion.value.answer

    // If this question has additional info, combine both into a single object
    if (
      currentQuestion.value.additionalInfoType &&
      additionalInfoAnswer.value
    ) {
      answerValue = {
        mainAnswer: currentQuestion.value.answer,
        additionalInfo: additionalInfoAnswer.value,
      }
    }

    // Save answer to backend
    const { pointsAwarded } = await apiSaveAnswer(
      currentQuestion.value.id,
      answerValue,
    )
    recordPointsEarned(pointsAwarded)
    await checkPathwayThenFinish(currentQuestion.value.id, currentQuestion.value.answer)
  } catch (error) {
    console.error('Error saving answer:', error)
  } finally {
    isSaving.value = false
  }
}

const skipQuestion = () => {
  moveToNextQuestion()
}

const goToPreviousQuestion = () => {
  moveToPreviousQuestion()
}

const handleNextQuestion = () => {
  if (isAnswerValid.value) {
    saveAnswer()
  }
}

const handleContinue = () => {
  ppTrail.returnTo(
    `/passportview/${route.query.propertyId}`,
    `/passportview/${route.query.propertyId}`,
  )
}
</script>

<style scoped>
/* ── Canvas ────────────────────────────────────────────────────────── */
.tk-root {
  min-height: 100dvh;
  color: #231d45;
  background: #f7f6f3;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont,
    'Segoe UI', Inter, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.tk-split {
  display: grid;
  grid-template-columns: 400px minmax(0, 1fr);
  align-items: stretch;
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
  background: rgba(247, 246, 243, 0.9);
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

/* ── Left dark sidebar ─────────────────────────────────────────────── */
.tk-side {
  align-self: stretch;
  min-height: calc(100dvh - 66px);
  padding: 40px 34px;
  color: #fff;
  background:
    radial-gradient(120% 80% at 8% 4%, rgba(0, 161, 154, 0.26), transparent 46%),
    linear-gradient(165deg, #2b2456 0%, #221d45 46%, #1a1636 100%);
}

.side-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 161, 154, 0.14);
  border: 1px solid rgba(47, 208, 198, 0.3);
  color: #7fe6dd;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 6px 13px;
  border-radius: 999px;
}
.side-badge .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2fd0c6;
}

/* The section illustration sits straight on the dark hero, no tile. The
   PNGs are cut out of a white background, so their white parts must be
   opaque in the file itself or the navy shows through and reads as blur.
   Any shadow here is short and light; a heavy one smudged the edges. */
.side-icon {
  height: 88px;
  margin: 28px 0 24px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
.side-icon :deep(img) {
  width: 116px !important;
  height: 88px !important;
  object-fit: contain;
  object-position: left center;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.18));
}

.side-title {
  font-size: 34px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  margin: 0 0 8px;
}
.side-sub {
  font-size: 15px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.side-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 26px 0;
}

.side-progress {
  display: flex;
  align-items: center;
  gap: 18px;
}
.side-ring {
  --p: 0;
  width: 68px;
  height: 68px;
  flex-shrink: 0;
  border-radius: 50%;
  background: conic-gradient(
    from -90deg,
    #2fd0c6 calc(var(--p) * 1%),
    rgba(255, 255, 255, 0.12) 0
  );
  display: grid;
  place-items: center;
}
.side-ring span {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #221d44;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.side-progress-text small {
  display: block;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 5px;
}
.side-progress-text strong {
  display: block;
  font-size: 15.5px;
  font-weight: 800;
  line-height: 1.2;
}
.side-progress-text span {
  display: block;
  margin-top: 4px;
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
}

.side-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin: 26px 0;
}
.side-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 22px;
  border-radius: 999px;
  border: 1px solid transparent;
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.16s, transform 0.12s;
}
.side-btn:active {
  transform: scale(0.98);
}
.side-btn svg {
  width: 16px;
  height: 16px;
}
/* Light-background colours (moved here from the dark left rail,
   2026-10-06 - the old rgba(255,255,255,..) treatment was designed for
   that dark panel and was barely visible against this light content
   column). */
.side-btn.ghost {
  background: #f4f7fb;
  border-color: #dde4ee;
  color: #231d45;
}
.side-btn.ghost:hover {
  background: #eaeff6;
}
.side-btn.teal {
  background: #00a19a;
  color: #fff;
  box-shadow: 0 12px 24px -10px rgba(0, 161, 154, 0.7);
}
.side-btn.teal:hover {
  background: #00b3ab;
}

/* ── Right content ─────────────────────────────────────────────────── */
.tk-main {
  min-width: 0;
  padding: 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.tk-content {
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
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

.q-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin: 14px 0 22px;
}
.q-head-title {
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #231d45;
  margin: 0 0 5px;
}
.q-head-sub {
  font-size: 14px;
  font-weight: 600;
  color: #8b8799;
}
.q-nav {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
  margin-top: 6px;
}
.q-nav-btn {
  background: #fff;
  border: 1px solid #ececf2;
  color: #00857f;
  padding: 11px 18px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 700;
  font-family: inherit;
  transition: border-color 0.16s, transform 0.12s;
}
.q-nav-btn:hover {
  border-color: #00a19a;
}
.q-nav-btn:active {
  transform: scale(0.97);
}
.q-nav-btn.ghost-muted {
  color: #8b8799;
}

.q-segments {
  display: flex;
  gap: 5px;
  margin-bottom: 10px;
}
.q-seg {
  flex: 1;
  height: 7px;
  border-radius: 999px;
  background: #e4e2db;
  overflow: hidden;
  position: relative;
}
.q-seg.done {
  background: linear-gradient(90deg, #00a19a, #2fd0c6);
}
.q-seg.current {
  background: #b6ede8;
}
.q-seg.current::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 55%;
  background: linear-gradient(90deg, #00a19a, #2fd0c6);
  border-radius: 999px;
}
.q-seg-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 26px;
  font-size: 12.5px;
  font-weight: 700;
  color: #8b8799;
}

/* ── Question card ─────────────────────────────────────────────────── */
/* "What is this?" tip above the answer card (types without an inner tip). */
.qtip {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin: 0 0 16px;
  padding: 13px 15px;
  background: rgba(0, 161, 154, 0.06);
  border: 1px solid rgba(0, 161, 154, 0.18);
  border-radius: 14px;
}
.qtip-ic {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #fff;
  display: grid;
  place-items: center;
}
.qtip-ic img {
  width: 16px;
  height: 16px;
  object-fit: contain;
}
.qtip-body {
  min-width: 0;
}
.qtip-body strong {
  display: block;
  margin-bottom: 3px;
  font-size: 12.5px;
  font-weight: 800;
  color: #00857f;
}
.qtip-body p {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
  color: #5a5570;
}
.qtip-order-btn {
  margin-top: 8px;
  padding: 7px 12px;
  background: #fff;
  border: 1px solid #00a19a;
  border-radius: 8px;
  color: #00726c;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
}

.question-section {
  margin-top: 0;
}
.answer-section {
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.35s ease;
}
.answer-section--visible {
  opacity: 1;
  transform: translateY(0);
}

.question-card {
  background: #fff;
  border-radius: 22px;
  padding: 34px 36px;
  border: 1px solid #ecebf1;
  box-shadow: 0 14px 40px rgba(35, 29, 69, 0.06);
}
.question-card + .question-card {
  margin-top: 18px;
}

.pw-flow {
  margin-top: 16px;
  display: block;
}

.pw-step-enter-active,
.pw-step-leave-active,
.pw-step-move {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.pw-step-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.pw-step-leave-active {
  position: absolute;
}
.pw-step-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.submit-btn {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px 20px;
  background: linear-gradient(135deg, #00a19a, #00857f);
  color: white;
  border: none;
  border-radius: 16px;
  font-size: 15.5px;
  line-height: 1.2;
  letter-spacing: -0.01em;
  font-weight: 800;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.16s ease, opacity 0.16s;
  margin-top: 28px;
  box-shadow: 0 16px 30px -10px rgba(0, 161, 154, 0.55);
}
.submit-btn svg {
  width: 18px;
  height: 18px;
}
.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 20px 34px -10px rgba(0, 161, 154, 0.6);
}
.submit-btn:active:not(:disabled) {
  transform: scale(0.99);
}
.submit-btn:disabled {
  color: #9a97a8;
  background: #eceef3;
  box-shadow: none;
  cursor: not-allowed;
}
.submit-btn.submit-btn--saving:disabled {
  color: #fff;
  background: linear-gradient(135deg, #00a19a, #00857f);
  box-shadow: 0 16px 30px -10px rgba(0, 161, 154, 0.55);
  cursor: default;
  opacity: 0.85;
}
.submit-btn-spinner {
  width: 18px;
  height: 18px;
  border: 2.5px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  display: inline-block;
  animation: submit-btn-spin 0.7s linear infinite;
  flex-shrink: 0;
}
@keyframes submit-btn-spin {
  to { transform: rotate(360deg); }
}
.submit-hint {
  text-align: center;
  margin: 14px 0 0;
  font-size: 13px;
  font-weight: 600;
  color: #a5a1b4;
}

/* ── Property Photos Upload ────────────────────────────────────────── */
.property-photos-section {
  margin-bottom: 24px;
  background: #f9fafb;
  border: 1px solid #ececf2;
  border-radius: 18px;
  padding: 18px;
}
.property-photos-title {
  font-size: 15px;
  font-weight: 800;
  color: #231d45;
  letter-spacing: -0.01em;
  margin: 0 0 5px;
}
.property-photos-sub {
  font-size: 12.5px;
  color: #6b6783;
  margin: 0 0 16px;
  line-height: 1.5;
}
.property-photos-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 14px;
}
.property-photo-item {
  position: relative;
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  overflow: hidden;
}
.property-photo-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.property-photo-delete {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.property-photos-actions {
  display: flex;
  justify-content: flex-start;
}
.add-photos-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #00a19a;
  color: #fff;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  user-select: none;
}
.add-photos-btn.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.hidden-file-input {
  display: none;
}
.property-photos-hint {
  font-size: 12px;
  font-weight: 600;
  color: #4b4766;
  margin: -8px 0 14px;
}
.property-photos-errors {
  list-style: none;
  margin: 12px 0 0;
  padding: 10px 12px;
  background: #fdf1f1;
  border: 1px solid #f3c9c9;
  border-radius: 10px;
  font-size: 12.5px;
  line-height: 1.5;
  color: #b42318;
}
.property-photos-errors li + li {
  margin-top: 4px;
}
.property-file-tile {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 10px;
  background: #fff;
  border: 1px solid #ececf2;
  border-radius: 10px;
  color: #231d45;
  text-decoration: none;
  text-align: center;
}
.property-file-tile:hover {
  border-color: #00a19a;
}
.property-file-icon {
  width: 34%;
  max-width: 48px;
  color: #00a19a;
}
.property-file-kind {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #00a19a;
}
.property-file-name {
  max-width: 100%;
  font-size: 12px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.property-file-open {
  font-size: 12px;
  font-weight: 700;
  color: #00a19a;
}

/* ── Responsive ────────────────────────────────────────────────────── */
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
}

@media (max-width: 900px) {
  .tk-split {
    grid-template-columns: 1fr;
  }
  .tk-side {
    min-height: 0;
    padding: 26px 22px 30px;
  }
  .side-title {
    font-size: 28px;
  }
  .tk-main {
    padding: 28px 20px 90px;
    justify-content: flex-start;
  }
  .q-head-title {
    font-size: 27px;
  }
  .question-card {
    padding: 24px 20px;
  }
}

@media (max-width: 520px) {
  .q-head {
    flex-direction: column;
  }
  .q-nav {
    margin-top: 0;
  }
}

/* ── Big screens ──────────────────────────────────────────────────────
   Scale with the window width (--wide-zoom = width / 1366, set in
   nuxt.config.ts) so a desktop monitor shows this exactly as a 1366px
   laptop does, only bigger. Zoom multiplies vh/dvh too, so any
   viewport-height rule divides the zoom back out. Nothing changes at
   1366px or below. */
@media (min-width: 1367px) {
  .hsw-shell,
  .tk-split { zoom: var(--wide-zoom, 1); }
  /* Still ends at the bottom of the window, below the (taller) nav. */
  .tk-side { min-height: calc(100dvh / var(--wide-zoom, 1) - 66px); }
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
