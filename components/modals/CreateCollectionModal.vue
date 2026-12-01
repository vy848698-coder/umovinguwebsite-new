<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="ccm-backdrop"
        @click.self="close"
      >
        <div
          class="ccm-sheet"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="step === 1 ? 'ccm-title-name' : 'ccm-title-add'"
        >

          <!-- Step 1: Name -->
          <template v-if="step === 1">
            <h2 id="ccm-title-name" class="ccm-title">New Collection</h2>
            <p class="ccm-subtitle">Group your passports by location or purpose</p>

            <input
              ref="nameInputRef"
              v-model="name"
              class="ccm-input"
              placeholder="e.g. Coventry, London Properties…"
              aria-label="Collection name"
              maxlength="60"
              @keyup.enter="goToStep2"
            />

            <div class="ccm-actions">
              <button class="ccm-cancel" type="button" @click="close">Cancel</button>
              <button class="ccm-create" type="button" :disabled="!name.trim()" @click="goToStep2">
                Next →
              </button>
            </div>
          </template>

          <!-- Step 2: Select passports -->
          <template v-else>
            <button class="ccm-back-btn" type="button" :disabled="saving" @click="step = 1">← Back</button>
            <h2 id="ccm-title-add" class="ccm-title">Add Passports</h2>
            <p class="ccm-subtitle">Select which passports to add to <strong>{{ name.trim() }}</strong></p>

            <template v-if="availablePassports.length > 0">
              <div class="ccm-list-head">
                <span class="ccm-list-count">{{ selectedIds.length }} of {{ availablePassports.length }} selected</span>
                <button class="ccm-select-all" type="button" :disabled="saving" @click="toggleAll">
                  {{ allSelected ? 'Clear all' : 'Select all' }}
                </button>
              </div>

              <div class="ccm-passport-list">
                <label
                  v-for="p in availablePassports"
                  :key="p.id"
                  class="ccm-passport-row"
                  :class="{ selected: selectedIds.includes(p.id) }"
                >
                  <!-- Mini passport cover - Seller and Landlord have their own art -->
                  <div class="ccm-thumb">
                    <img :src="passportImage(p.type)" class="ccm-thumb-img" alt="" />
                  </div>
                  <div class="ccm-addr">
                    <span class="ccm-addr-line1">{{ formatAddressLine(p.addressLine1) }}</span>
                    <span class="ccm-addr-line2">
                      {{ formatPostcodeDisplay(p.postcode) }}
                      <span class="ccm-type" :class="`ccm-type--${typeTone(p.type)}`">
                        <span class="ccm-type-dot" />{{ typeLabel(p.type) }}
                      </span>
                    </span>
                  </div>
                  <div class="ccm-checkbox" :class="{ checked: selectedIds.includes(p.id) }">
                    <svg v-if="selectedIds.includes(p.id)" viewBox="0 0 12 10" width="12" height="10" fill="none">
                      <path d="M1 5l3.5 3.5L11 1" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </div>
                  <input
                    v-model="selectedIds"
                    type="checkbox"
                    class="sr-only"
                    :value="p.id"
                    :disabled="saving"
                  />
                </label>
              </div>
            </template>

            <p v-else class="ccm-empty">
              Every passport is already in a collection. You can still create
              this one and add passports to it later.
            </p>

            <p v-if="errorMsg" class="ccm-error" role="alert">{{ errorMsg }}</p>

            <div class="ccm-actions">
              <button class="ccm-cancel" type="button" :disabled="saving" @click="close">Cancel</button>
              <button class="ccm-create" type="button" :disabled="saving" @click="submit">
                {{ saving ? 'Creating…' : errorMsg ? 'Try again' : 'Create' }}
              </button>
            </div>
          </template>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { formatAddressLine, formatPostcodeDisplay } from '~/utils/addressDisplay'

const props = defineProps({
  show: Boolean,
  availablePassports: { type: Array, default: () => [] },
})
const emit = defineEmits(['close', 'created'])

const config = useRuntimeConfig()
const step = ref(1)
const name = ref('')
const selectedIds = ref([])
const saving = ref(false)
const errorMsg = ref('')
const nameInputRef = ref(null)

// Progress of the current attempt. If adding a passport fails part-way, the
// collection already exists on the server - a retry must reuse it and only
// add what is still missing, otherwise every retry makes a duplicate.
const createdId = ref(null)
const addedIds = ref(new Set())

const isLandlord = (type) => String(type || '').toUpperCase() === 'LANDLORD'
const typeLabel = (type) => (isLandlord(type) ? 'Landlord' : 'Seller')
const typeTone = (type) => (isLandlord(type) ? 'landlord' : 'seller')
// Same covers the collection detail sheet uses.
const passportImage = (type) =>
  isLandlord(type)
    ? '/op-icons/passport-covers/landlord_front_no_tile.png'
    : '/op-icons/passport-covers/seller_front_no_tile.png'

const allSelected = computed(
  () =>
    props.availablePassports.length > 0 &&
    props.availablePassports.every((p) => selectedIds.value.includes(p.id)),
)

function toggleAll() {
  selectedIds.value = allSelected.value ? [] : props.availablePassports.map((p) => p.id)
}

watch(() => props.show, async (v) => {
  if (!v) return
  step.value = 1
  name.value = ''
  selectedIds.value = []
  errorMsg.value = ''
  createdId.value = null
  addedIds.value = new Set()
  await nextTick()
  nameInputRef.value?.focus?.()
})

// Renaming after a failed attempt means the half-made collection no longer
// matches what the user wants - start over rather than adding to it.
watch(name, () => {
  if (createdId.value && !saving.value) {
    createdId.value = null
    addedIds.value = new Set()
  }
})

const close = () => {
  if (saving.value) return
  // A collection that was created before a failure is real - make sure the
  // page behind shows it.
  if (createdId.value) emit('created', createdId.value)
  emit('close')
}

const onKeydown = (e) => {
  if (props.show && e.key === 'Escape') close()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

const goToStep2 = () => {
  if (!name.value.trim()) return
  errorMsg.value = ''
  step.value = 2
}

const submit = async () => {
  if (saving.value) return
  saving.value = true
  errorMsg.value = ''
  try {
    const token = getToken()
    const auth = { Authorization: `Bearer ${token}` }

    if (!createdId.value) {
      const collection = await $fetch(`${config.public.apiBase}/collection`, {
        method: 'POST',
        headers: auth,
        body: { name: name.value.trim() },
      })
      createdId.value = collection.id
    }

    for (const passportId of selectedIds.value) {
      if (addedIds.value.has(passportId)) continue
      await $fetch(`${config.public.apiBase}/collection/${createdId.value}/add`, {
        method: 'POST',
        headers: auth,
        body: { passportId },
      })
      addedIds.value.add(passportId)
    }

    const id = createdId.value
    createdId.value = null
    emit('created', id)
    emit('close')
  } catch (e) {
    console.error('Failed to create collection', e)
    errorMsg.value = createdId.value
      ? "The collection was created, but some passports couldn't be added. Please try again."
      : "We couldn't create the collection. Please check your connection and try again."
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.ccm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  padding: 24px 20px;
}

.ccm-sheet {
  width: 100%;
  max-width: 380px;
  background: white;
  border-radius: 24px;
  padding: 28px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 80vh;
  max-height: 80dvh;
  /* Short screens (landscape phone): the sheet itself scrolls rather than
     pushing the buttons off-screen. */
  overflow-y: auto;
  box-shadow: 0 24px 60px rgba(35, 29, 69, 0.22);
}

.ccm-back-btn {
  background: none;
  border: none;
  color: #00857f;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
  align-self: flex-start;
}
.ccm-back-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.ccm-title {
  font-size: 20px;
  font-weight: 800;
  color: #231d45;
  letter-spacing: -0.01em;
  margin: 0;
  text-align: center;
}

.ccm-subtitle {
  font-size: 13px;
  color: #8b8799;
  text-align: center;
  margin: 0;
  overflow-wrap: anywhere;
}
.ccm-subtitle strong { color: #231d45; }

.ccm-input {
  border: 1.5px solid #e7e2d6;
  border-radius: 12px;
  padding: 12px 14px;
  font-family: inherit;
  /* 16px: anything smaller makes iOS Safari zoom the page on focus. */
  font-size: 16px;
  font-weight: 600;
  color: #231d45;
  outline: none;
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.ccm-input::placeholder { color: #a8a395; font-weight: 500; }
.ccm-input:focus {
  border-color: #00a19a;
  box-shadow: 0 0 0 4px rgba(0, 161, 154, 0.1);
}

/* Passport list */
.ccm-list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 4px;
}
.ccm-list-count {
  font-size: 12px;
  font-weight: 700;
  color: #8b8799;
}
.ccm-select-all {
  background: none;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 800;
  color: #00857f;
  cursor: pointer;
}
.ccm-select-all:disabled { opacity: 0.5; cursor: not-allowed; }

.ccm-passport-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  max-height: 280px;
  min-height: 0;
  flex-shrink: 1;
  scrollbar-width: thin;
}

.ccm-passport-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 14px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
  border: 1.5px solid transparent;
}
.ccm-passport-row:hover { background: #f7f5ef; }
.ccm-passport-row:focus-within { border-color: rgba(0, 161, 154, 0.45); }

.ccm-passport-row.selected {
  background: rgba(0, 161, 154, 0.06);
  border-color: rgba(0, 161, 154, 0.3);
}

/* Thumbnail */
.ccm-thumb {
  width: 40px;
  height: 52px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
}

.ccm-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.ccm-addr {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.ccm-addr-line1 {
  font-size: 13.5px;
  font-weight: 700;
  color: #231d45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ccm-addr-line2 {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  font-size: 11.5px;
  font-weight: 600;
  color: #8b8799;
}

.ccm-type {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
}
.ccm-type-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.ccm-type--seller { color: #00857f; }
.ccm-type--seller .ccm-type-dot { background: #00a19a; }
.ccm-type--landlord { color: #b8730c; }
.ccm-type--landlord .ccm-type-dot { background: #f0a020; }

.ccm-checkbox {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid #d0d0d0;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.ccm-checkbox.checked {
  background: #00a19a;
  border-color: #00a19a;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
}

.ccm-empty {
  font-size: 13px;
  line-height: 1.5;
  color: #8b8799;
  text-align: center;
  padding: 12px 4px;
  margin: 0;
}

.ccm-error {
  margin: 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: #fff5f4;
  border: 1px solid rgba(199, 62, 54, 0.25);
  color: #b83a32;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.45;
}

.ccm-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
  flex-shrink: 0;
}

.ccm-cancel {
  flex: 1;
  padding: 12px;
  border: 1.5px solid #e7e2d6;
  border-radius: 14px;
  background: transparent;
  color: #5a5570;
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}
.ccm-cancel:hover:not(:disabled) { background: #f7f5ef; }

.ccm-create {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 14px;
  background: #00a19a;
  color: white;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  transition: opacity 0.2s, background 0.2s;
}
.ccm-create:hover:not(:disabled) { background: #00857f; }

.ccm-create:disabled,
.ccm-cancel:disabled { opacity: 0.5; cursor: not-allowed; }

/* Big desktop: scale the dialog like the rest of the site (--wide-zoom);
   the vh cap is divided back so the zoomed box still fits the window. */
@media (min-width: 1367px) {
  .ccm-sheet {
    zoom: var(--wide-zoom, 1);
    max-height: calc(80vh / var(--wide-zoom, 1));
  }
}

@media (max-width: 360px) {
  .ccm-backdrop { padding: 16px 12px; }
  .ccm-sheet { padding: 24px 16px 18px; }
}

.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-active .ccm-sheet, .modal-leave-active .ccm-sheet { transition: transform 0.2s, opacity 0.2s; }
.modal-enter-from .ccm-sheet, .modal-leave-to .ccm-sheet { transform: scale(0.95); opacity: 0; }
</style>
