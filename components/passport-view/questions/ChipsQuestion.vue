<template>
  <div class="chips-question">
    <template v-if="!hideQuestionDisplay">
      <p v-if="titleText" class="question-title">
        {{ titleText }}
        <span v-if="showQuestionCursor" class="typing-cursor">|</span>
      </p>
      <p v-if="descriptionText" class="question-description">
        {{ descriptionText }}
        <span v-if="showDescriptionCursor" class="typing-cursor">|</span>
      </p>
    </template>

    <div class="chips-wrap">
      <button
        v-for="opt in question.options"
        :key="opt.value"
        :class="['chip', { selected: isSelected(opt.value), 'chip--locked': isLocked }]"
        :disabled="isLocked"
        @click="toggle(opt.value)"
        type="button"
      >
        {{ opt.label }}
      </button>
    </div>

    <!-- Locked (auto-resolved) tenure: read-only, with where it came from
         and an escape hatch to correct it - see backend tenure-resolution
         work (feat: resolve tenure deterministically...). Only ever shown
         for the one question the backend marks `locked`. -->
    <div v-if="isLocked" class="chips-lock-row">
      <span v-if="disclaimerText" class="chips-lock-disclaimer">
        {{ disclaimerText }}
      </span>
      <button type="button" class="chips-lock-correct" @click="openCorrectModal">
        This isn't right? Correct it
      </button>
    </div>

    <Teleport to="body">
      <div v-if="showCorrectModal" class="tcm-overlay" @click.self="closeCorrectModal">
        <div class="tcm-card">
          <template v-if="correctStep === 'pick'">
            <div class="tcm-title">Correct the ownership type</div>
            <p class="tcm-sub">Select the correct tenure for this property.</p>
            <select v-model="pickedValue" class="tcm-select" :disabled="previewLoading">
              <option value="" disabled>Select tenure…</option>
              <option v-for="t in TENURE_OPTIONS" :key="t" :value="t">{{ t }}</option>
            </select>
            <p v-if="correctError" class="tcm-error">{{ correctError }}</p>
            <div class="tcm-actions">
              <button type="button" class="tcm-ghost" @click="closeCorrectModal">
                Cancel
              </button>
              <button
                type="button"
                class="tcm-primary"
                :disabled="!pickedValue || previewLoading"
                @click="runPreview"
              >
                {{ previewLoading ? 'Checking…' : 'Continue' }}
              </button>
            </div>
          </template>

          <template v-else>
            <div class="tcm-title">Confirm this change</div>
            <p class="tcm-sub">
              Change the ownership type to <strong>{{ pickedValue }}</strong>?
            </p>
            <p v-if="previewResult?.willAddSection" class="tcm-note tcm-note--add">
              This will add a new <strong>Leasehold</strong> section to your passport.
            </p>
            <p v-else-if="previewResult?.willRemoveSection" class="tcm-note tcm-note--remove">
              This will remove the <strong>Leasehold</strong> section from your passport.
            </p>
            <p v-if="correctError" class="tcm-error">{{ correctError }}</p>
            <div class="tcm-actions">
              <button
                type="button"
                class="tcm-ghost"
                :disabled="confirmLoading"
                @click="correctStep = 'pick'"
              >
                Back
              </button>
              <button
                type="button"
                class="tcm-primary"
                :disabled="confirmLoading"
                @click="runConfirm"
              >
                {{ confirmLoading ? 'Saving…' : 'Confirm change' }}
              </button>
            </div>
          </template>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  question: { type: Object, required: true },
  answer: { type: Array, default: () => [] },
  displayedQuestion: { type: String, default: '' },
  showQuestionCursor: { type: Boolean, default: false },
  displayedDescription: { type: String, default: '' },
  showDescriptionCursor: { type: Boolean, default: false },
  hideQuestionDisplay: { type: Boolean, default: false },
})
const emit = defineEmits(['update', 'corrected'])

// Same 6-option set used throughout Ownership Profile / self-declare.
const TENURE_OPTIONS = [
  'Freehold',
  'Share of Freehold',
  'Leasehold',
  'Commonhold',
  'Shared Ownership',
  'Flying Freehold',
]

const titleText = computed(
  () =>
    props.displayedQuestion ||
    props.question.title ||
    props.question.question ||
    '',
)

const descriptionText = computed(
  () => props.displayedDescription || props.question.description || '',
)

const isSelected = (value) =>
  Array.isArray(props.answer) ? props.answer.includes(value) : false

const isLocked = computed(() => props.question?.locked === true)

const toggle = (value) => {
  if (isLocked.value) return
  if (props.question.singleSelect) {
    const already = Array.isArray(props.answer) && props.answer.includes(value)
    emit('update', already ? [] : [value])
    return
  }
  const arr = Array.isArray(props.answer) ? [...props.answer] : []
  const idx = arr.indexOf(value)
  if (idx > -1) arr.splice(idx, 1)
  else arr.push(value)
  emit('update', arr)
}

// ── "Where did this come from" disclaimer ───────────────────────────
const PREFILL_SOURCE_LABELS = {
  LAND_REGISTRY_PPD: 'HM Land Registry',
  OS_PLACES: 'Ordnance Survey',
  EPC_REGISTER: 'the EPC register',
}

function formatDate(iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleDateString('en-GB')
  } catch {
    return ''
  }
}

const disclaimerText = computed(() => {
  const source = props.question?.prefillSource
  if (!source) return ''
  const date = formatDate(props.question?.prefillSourceDate)
  if (source === 'SELF_DECLARE') return 'You told us this on claim'
  if (source === 'OWNER_CORRECTED') {
    return date ? `You corrected this · ${date}` : 'You corrected this'
  }
  const label = PREFILL_SOURCE_LABELS[source] || source
  return date ? `From ${label} · resolved ${date}` : `From ${label}`
})

// ── Correction flow: preview, then confirm ──────────────────────────
const showCorrectModal = ref(false)
const correctStep = ref('pick')
const pickedValue = ref('')
const previewLoading = ref(false)
const confirmLoading = ref(false)
const previewResult = ref(null)
const correctError = ref('')

function currentAnswerValue() {
  return Array.isArray(props.answer) && props.answer.length ? props.answer[0] : ''
}

function openCorrectModal() {
  pickedValue.value = currentAnswerValue()
  previewResult.value = null
  correctError.value = ''
  correctStep.value = 'pick'
  showCorrectModal.value = true
}

function closeCorrectModal() {
  showCorrectModal.value = false
}

async function runPreview() {
  if (!pickedValue.value || !props.question?.id) return
  previewLoading.value = true
  correctError.value = ''
  try {
    const { previewTenureCorrection } = usePassportApi()
    previewResult.value = await previewTenureCorrection(
      props.question.id,
      pickedValue.value,
    )
    correctStep.value = 'confirm'
  } catch (e) {
    correctError.value =
      e?.data?.message || 'Could not check this change. Please try again.'
  } finally {
    previewLoading.value = false
  }
}

async function runConfirm() {
  if (!pickedValue.value || !props.question?.id) return
  confirmLoading.value = true
  correctError.value = ''
  try {
    const { confirmTenureCorrection } = usePassportApi()
    const result = await confirmTenureCorrection(
      props.question.id,
      pickedValue.value,
    )
    showCorrectModal.value = false
    // The Leasehold section may have just appeared or disappeared, and the
    // question's own locked/prefill metadata has changed server-side - this
    // is rare and heavier than a normal answer save, so ask the parent to
    // refetch rather than patching local state ourselves.
    emit('corrected', { value: pickedValue.value, ...result })
  } catch (e) {
    correctError.value =
      e?.data?.message || 'Could not save this change. Please try again.'
  } finally {
    confirmLoading.value = false
  }
}
</script>

<style scoped>
.chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}
.chip {
  padding: 9px 15px;
  border-radius: 999px;
  border: 1px solid rgba(0, 161, 154, 0.2);
  background: rgba(0, 161, 154, 0.08);
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  color: #00857f;
  transition: background 0.16s, border-color 0.16s, color 0.16s,
    transform 0.12s;
}

.chip:hover {
  background: rgba(0, 161, 154, 0.14);
  border-color: rgba(0, 161, 154, 0.34);
}

.chip:active {
  transform: scale(0.97);
}

.chip.selected {
  background: #00a19a;
  color: white;
  border-color: #00a19a;
  box-shadow: 0 8px 18px -8px rgba(0, 161, 154, 0.5);
}
.chip--locked {
  cursor: default;
}
.chip--locked:hover {
  background: rgba(0, 161, 154, 0.08);
  border-color: rgba(0, 161, 154, 0.2);
}
.chip--locked.selected:hover {
  background: #00a19a;
  border-color: #00a19a;
}
.chip:disabled {
  opacity: 1;
}
.question-title {
  font-size: 24px;
  font-weight: 800;
  color: #231d45;
  margin: 0 0 10px 0;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.question-description {
  font-size: 15px;
  font-weight: 500;
  color: #8b8799;
  margin: 0 0 20px 0;
  line-height: 1.55;
}

/* ── Locked disclaimer row ──────────────────────────────────────── */
.chips-lock-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}
.chips-lock-disclaimer {
  font-size: 12px;
  font-weight: 600;
  color: #6b6783;
  background: #f4f3fb;
  border: 1px solid #e7e5f4;
  border-radius: 999px;
  padding: 5px 12px;
}
.chips-lock-correct {
  border: none;
  background: transparent;
  color: #00857f;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
  font-family: inherit;
}
.chips-lock-correct:hover {
  color: #0f8f88;
}

/* ── Correction modal ──────────────────────────────────────────── */
.tcm-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 20px;
}
.tcm-card {
  width: 100%;
  max-width: 24rem;
  background: #fff;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
}
.tcm-title {
  font-size: 17px;
  font-weight: 800;
  color: #231d45;
  margin-bottom: 6px;
}
.tcm-sub {
  font-size: 13.5px;
  color: #475569;
  line-height: 1.55;
  margin: 0 0 14px;
}
.tcm-select {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.875rem;
  color: #1e293b;
  background: #fff;
  margin-bottom: 6px;
}
.tcm-select:focus {
  outline: none;
  border-color: #00a19a;
}
.tcm-note {
  font-size: 13px;
  line-height: 1.5;
  border-radius: 10px;
  padding: 10px 12px;
  margin: 2px 0 10px;
}
.tcm-note--add {
  background: #f2faf8;
  color: #1f7a66;
  border: 1px solid #e5f4f2;
}
.tcm-note--remove {
  background: #fef6ed;
  color: #9a5b12;
  border: 1px solid #fbe6cc;
}
.tcm-error {
  font-size: 12.5px;
  color: #b91c1c;
  margin: 2px 0 10px;
}
.tcm-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}
.tcm-ghost {
  flex: 1;
  border: 1.5px solid #e4e5ed;
  padding: 12px;
  border-radius: 12px;
  background: #fff;
  color: #231d45;
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
  font-family: inherit;
}
.tcm-ghost:hover {
  background: #f5f6fa;
}
.tcm-primary {
  flex: 1;
  border: none;
  padding: 12px;
  border-radius: 12px;
  background: #00a19a;
  color: #fff;
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
  font-family: inherit;
}
.tcm-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (min-width: 1367px) {
  .tcm-card {
    zoom: var(--wide-zoom, 1);
  }
}
</style>
