<template>
  <button
    v-if="signedIn"
    type="button"
    class="pn-btn"
    :class="{ active: onCollection }"
    :aria-current="onCollection ? 'page' : undefined"
    @click="open"
  >
    Passport
  </button>
</template>

<script setup lang="ts">
// Navbar entry to the passport collection (pages/passport/collections.vue):
// every passport the user has claimed, seller or landlord. Ported from
// umu-website-integration's PassportNavButton.vue (shared nav rollout).
const COLLECTION_PATH = '/passport/collections'

const route = useRoute()

// Resolved after mount — localStorage does not exist during SSR.
const signedIn = ref(false)

const onCollection = computed(() => route.path.startsWith('/passport/collections'))

function open() {
  if (!onCollection.value) navigateTo(COLLECTION_PATH)
}

onMounted(() => {
  try {
    signedIn.value = !!getToken()
  } catch {
    signedIn.value = false
  }
})
</script>

<style scoped>
/* Text-only twin of the nav's "Claim Passport" button (.ppn-cta) and the
   Profile button: 42px, 11px corners, #00a19a, teal glow, lift on hover. */
.pn-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  padding: 0 20px;
  border: 0;
  border-radius: 11px;
  background: #00a19a;
  color: #fff;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(0, 161, 154, 0.26);
  transition: transform 0.18s, background 0.18s;
}
.pn-btn:hover {
  transform: translateY(-1px);
  background: #00857f;
}
/* On the collection page itself: the darker teal, no lift. */
.pn-btn.active {
  background: #00a19a;
  box-shadow:
    inset 0 0 0 2px rgba(255, 255, 255, 0.28),
    0 10px 22px rgba(0, 161, 154, 0.26);
}
.pn-btn.active:hover {
  transform: none;
}
.pn-btn:focus-visible {
  outline: 2px solid #00a19a;
  outline-offset: 2px;
}

@media (max-width: 520px) {
  .pn-btn {
    padding: 0 14px;
  }
}

/* Smallest phones. On the passport screens this button shares the row with a
   Back or tour button as well as Profile, so it gives up a little padding to
   keep the row on one line. */
@media (max-width: 400px) {
  .pn-btn {
    font-size: 13.5px;
    padding: 0 12px;
  }
}
/* Narrowest phones (~280-340px): logo + Back/? + Passport + Profile only
   fit with a touch less height and padding. */
@media (max-width: 340px) {
  .pn-btn {
    height: 38px;
    font-size: 13px;
    padding: 0 9px;
  }
}
/* Smallest screens (~260-300px, or a narrowed desktop window with its
   scrollbar): every navbar with this button fits only with a touch less. */
@media (max-width: 300px) {
  .pn-btn {
    height: 36px;
    font-size: 12.5px;
    padding: 0 8px;
  }
}
</style>
