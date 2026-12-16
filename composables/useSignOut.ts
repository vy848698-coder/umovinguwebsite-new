import { useAuth } from '~/composables/useAuth'
import { clearSessionFlag } from '~/composables/useSessionFlag'

// Sign-in page for this app (see pages/onboarding/signin.vue).
const SIGNIN_PATH = '/onboarding/signin'

// Shared sign-out used by the nav's Profile menu (ProfileMenu.vue): tell the
// backend (via useAuth().logout(), which revokes the httpOnly refresh-token
// cookie), then clear account-scoped caches, whatever the network does.
export function useSignOut() {
  const { logout } = useAuth()
  const signingOut = ref(false)

  const signOut = async () => {
    if (signingOut.value) return
    signingOut.value = true
    try {
      await logout()
    } finally {
      localStorage.removeItem('redirectAfterLogin')
      localStorage.removeItem('umu_role')
      // Drop the "probably signed in" routing hint too, or the next page
      // load still guesses signed-in until the refresh fails.
      clearSessionFlag()
      signingOut.value = false
      await navigateTo(`${SIGNIN_PATH}?reason=logout`, { replace: true })
    }
  }

  return { signOut, signingOut }
}
