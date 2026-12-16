<template>
  <!-- Marketplace sub-navigation. The mobile app uses a fixed bottom tab
       bar for this; umu-website-new already has a persistent top nav
       (WebTopNav) with its own "Marketplace" link, so a second fixed bar
       would compete with it. This renders as an ordinary inline strip at
       the foot of the page content instead. -->
  <nav class="mp-subnav" aria-label="Marketplace sections">
    <button
      class="mp-subnav-btn"
      :class="{ active: active === 'home' }"
      type="button"
      @click="go('/marketplace')"
    >
      <span class="mp-subnav-icon">🏠</span>
      <span>Home</span>
    </button>
    <button
      class="mp-subnav-btn"
      :class="{ active: active === 'browse' }"
      type="button"
      @click="go('/marketplace/browse')"
    >
      <span class="mp-subnav-icon">🔍</span>
      <span>Browse</span>
    </button>
    <button
      class="mp-subnav-btn"
      :class="{ active: active === 'post' }"
      type="button"
      @click="go('/marketplace/post')"
    >
      <span class="mp-subnav-icon">＋</span>
      <span>Post a job</span>
    </button>
    <button
      class="mp-subnav-btn"
      :class="{ active: active === 'inbox' }"
      type="button"
      @click="go('/marketplace/inbox')"
    >
      <span class="mp-subnav-icon">💬</span>
      <span>Inbox</span>
      <span v-if="unreadCount && unreadCount > 0" class="mp-subnav-badge">
        {{ unreadCount > 9 ? '9+' : unreadCount }}
      </span>
    </button>
    <button
      class="mp-subnav-btn"
      :class="{ active: active === 'projects' }"
      type="button"
      @click="go('/marketplace/projects')"
    >
      <span class="mp-subnav-icon">📋</span>
      <span>Projects</span>
    </button>
    <button
      class="mp-subnav-btn"
      :class="{ active: active === 'earnings' }"
      type="button"
      @click="go('/marketplace/earnings')"
    >
      <span class="mp-subnav-icon">💸</span>
      <span>Earnings</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
// Sub-pages (job detail, payments, etc.) can pass any string here; only
// the canonical tabs visually match. Anything else just renders with
// nothing highlighted, which is fine.
defineProps<{
  active?: 'home' | 'browse' | 'post' | 'inbox' | 'projects' | 'earnings' | string
  unreadCount?: number
}>()

const router = useRouter()

function go(path: string) {
  router.push(path)
}
</script>

<style scoped>
.mp-subnav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 24px 20px 0;
  padding: 10px;
  background: #fff;
  border: 1px solid #eef0f6;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(35, 29, 69, 0.05);
}
.mp-subnav-btn {
  position: relative;
  flex: 1 1 auto;
  min-width: 84px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: transparent;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  padding: 8px 6px;
  color: #6b7089;
  font-family: inherit;
  font-size: 0.6875rem;
  font-weight: 800;
  letter-spacing: 0.2px;
  transition: background 0.15s, color 0.15s;
}
.mp-subnav-btn:hover {
  background: #f5f6fa;
}
.mp-subnav-icon {
  font-size: 1.125rem;
  line-height: 1;
}
.mp-subnav-btn.active {
  color: #008a84;
  background: rgba(0, 161, 154, 0.1);
}
.mp-subnav-badge {
  position: absolute;
  top: 2px;
  right: calc(50% - 26px);
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 100px;
  background: #e7444c;
  color: #fff;
  font-size: 0.5625rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
