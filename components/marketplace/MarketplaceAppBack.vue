<template>
  <!-- "‹ UmovingU" pill — sits at the very top of marketplace root
       screens (Home / Projects, etc.) and exits the sub-app, returning
       the user to the dashboard. (Ported from umu-mobile-webapp: that
       version also posted a "close" message to a React Native WebView
       host — there's no native wrapper on the website, so that branch
       is dropped and this just navigates.) -->
  <button class="mp-app-back" type="button" @click="onBack">
    <span class="mp-app-back-chev">‹</span>
    UmovingU
  </button>
</template>

<script setup lang="ts">
const router = useRouter()

function onBack() {
  router.push('/dashboard')
}
</script>

<style scoped>
.mp-app-back {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 14px 20px -2px;
  padding: 7px 14px 7px 10px;
  border: 1px solid #e4e5ed;
  border-radius: 999px;
  background: #fff;
  color: #6b7089;
  font-family: inherit;
  font-size: 0.7813rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(35, 29, 69, 0.04);
  transition: transform 0.12s ease;
}
.mp-app-back:active {
  transform: scale(0.96);
}
.mp-app-back-chev {
  font-size: 1.0625rem;
  line-height: 1;
  color: #008a84;
  margin-top: -2px;
}
</style>
