// Identifies this app to the backend so the refresh token it hands back
// gets set as an httpOnly cookie scoped to THIS app's own
// /auth/refresh/website-new path (auth hardening, 12 Oct 2026 - see
// backend src/auth/refresh-cookie.ts). Keeps this app's session
// independent of umu-mobile-webapp/umu-website-integration even though
// all three currently share one backend.
const APP_SLUG = 'website-new'

export const useAuth = () => {
  const config = useRuntimeConfig()
  const base = config.public.apiBase

  const getHeaders = () => {
    const token = getToken()

    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  const requestOtp = (email: string) => {
    return $fetch(`${base}/auth/request-otp`, {
      method: 'POST',
      body: { email },
    })
  }

  const verifyOtp = (email: string, code: string) => {
    return $fetch(`${base}/auth/verify-otp`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Umu-App': APP_SLUG },
      body: { email, code },
    })
  }

  const register = (data: {
    email: string
    password: string
    firstName: string
    lastName?: string
    phone?: string
    dob?: string
    postcode?: string
    gender?: string
    // Single-use proof from verify-otp (see utils/signupToken.ts).
    signupToken?: string
  }) => {
    return $fetch(`${base}/auth/register`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Umu-App': APP_SLUG },
      body: data,
    })
  }

  const login = (email: string, password: string) => {
    return $fetch(`${base}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Umu-App': APP_SLUG },
      body: { email, password },
    })
  }

  // googleLogin/appleLogin/appleLoginMock removed (security review
  // 2026-10-19): dead code with no sign-in UI linked to it, calling
  // /auth/google and /auth/apple backend routes that don't exist (the
  // backend dropped OAuth support entirely — see umu-website-
  // integration's useAuth.ts for the same finding). The callback pages
  // and server routes that used these also round-tripped the app's JWT
  // through a URL query string on redirect, a token-leak vector via
  // browser history/server logs — removed rather than left as a
  // landmine for if OAuth is ever reintroduced.

  // Exchanges the httpOnly refresh-token cookie (set at login/verify-otp/
  // register above) for a fresh access token - the cookie
  // rides along automatically via credentials: 'include', never touched
  // by this JS. Throws if there's no valid cookie; callers should treat
  // that as "signed out" rather than retry.
  const refreshAccessToken = async () => {
    try {
      const res: any = await $fetch(`${base}/auth/refresh/${APP_SLUG}`, {
        method: 'POST',
        credentials: 'include',
      })
      if (res?.token) setToken(res.token)
      return res?.token as string
    } catch (e: any) {
      // Two tabs/devices refreshing at the same moment can both start from
      // the same not-yet-rotated cookie - only one wins, and the backend
      // tells the loser to retry (code: 'REFRESH_RACE') rather than
      // treating it as a real "fully signed out" failure. By the time we
      // see this, the cookie has already been updated by the winner, so a
      // prompt retry picks it up and succeeds - found 2026-12-01 as the
      // actual cause of unexpected sign-outs on concurrent page loads.
      if (e?.data?.code === 'REFRESH_RACE') {
        const res: any = await $fetch(`${base}/auth/refresh/${APP_SLUG}`, {
          method: 'POST',
          credentials: 'include',
        })
        if (res?.token) setToken(res.token)
        return res?.token as string
      }
      throw e
    }
  }

  // Best-effort server-side revocation (reads the refresh-token cookie, no
  // body needed) then always clears local state - a user clicking "sign
  // out" should end up signed out locally even if they're offline or the
  // backend call fails.
  const logout = async () => {
    try {
      await $fetch(`${base}/auth/logout/${APP_SLUG}`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      // Ignore - local state is still cleared below.
    } finally {
      clearToken()
      // Stale keys from before the access token moved to in-memory storage
      // and the refresh token moved to an httpOnly cookie - harmless to
      // leave, but nothing should still be writing them, and a pre-
      // migration value left in a browser's localStorage would otherwise
      // silently authenticate requests forever (found + fixed on
      // umu-website-integration's claim page, 2026-11-18 - applying the
      // same defensive purge here).
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      clearSessionFlag()
    }
  }

  return {
    requestOtp,
    verifyOtp,
    register,
    login,
    logout,
    refreshAccessToken,
  }
}


