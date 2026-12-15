<template>
  <div class="claim-root">
    <div class="cl-ambient cl-ambient-a" />
    <div class="cl-ambient cl-ambient-b" />
    <div class="cl-mesh" />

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
          <button class="hsw-back" type="button" @click="navigateTo('/dashboard')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Exit
          </button>
        </div>
      </div>
    </header>

    <main class="hsw-shell claim-main">
      <!-- ── Desktop page header (title + progress span the canvas) ── -->
      <div
        v-if="!isFullscreenStep"
        class="claim-head"
        :class="{ 'claim-head--single': !hasAside }"
      >
        <button class="cl-back" @click="onBack" aria-label="Back">‹</button>
        <div class="claim-head-text">
          <div class="claim-head-title">{{ topbarTitle }}</div>
          <div v-if="topbarSub" class="claim-head-sub">{{ topbarSub }}</div>
        </div>
        <div class="claim-head-prog">
          <span :style="{ width: `${progressPct}%` }" />
        </div>
      </div>

      <div
        class="claim-layout"
        :class="{
          'claim-layout--full': isFullscreenStep,
          'claim-layout--single': !isFullscreenStep && !hasAside,
        }"
      >
        <section class="claim-panel">

    <!-- ════════════════════════════ SEARCH ════════════════════════════ -->
    <div v-if="step === 'search'" class="cl-screen">
      <div class="cl-icon-square"><img src="/dashboard-art/searchHouse.png" alt="" /></div>
      <h1 class="cl-h2 cl-center">Which property are you claiming?</h1>
      <p class="cl-body cl-center" style="margin-bottom: 4px">
        Select your property to claim your lifetime Property Passport and become a Founding Homeowner.
      </p>
      <p class="cl-body cl-center cl-mb-lg" style="font-weight: 600">
        £29.99 - One payment. Lifetime access.
      </p>

      <div class="cl-field-wrap">
        <div class="cl-field-label">Postcode or address</div>
        <PropertySearchInput
          placeholder="e.g. SK7 4BL"
          variant="light"
          @select="onPropertySelect"
        />
      </div>

      <div v-if="selectedProperty" class="cl-sel-card">
        <div class="cl-sel-eyebrow">Selected address</div>
        <div class="cl-sel-line1">{{ selectedProperty.addressLine1 || 'Address not available' }}</div>
        <div class="cl-sel-line2">
          {{ [selectedProperty.city, selectedProperty.postcode].filter(Boolean).join(', ') }}
        </div>
        <div class="cl-sel-change" @click="clearSelection">Change address</div>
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
    </div>

    <!-- ════════════════════════════ CONFIRM ════════════════════════════ -->
    <div v-else-if="step === 'confirm'" class="cl-screen">
      <h1 class="cl-h2">Is this your property?</h1>
      <p class="cl-body cl-mb-md">
        Check these details match the property you own.
      </p>

      <div class="cl-navy-card">
        <div class="cl-navy-glow" />
        <img class="cl-navy-img" src="/dashboard-art/searchHouse-left.png" alt="" />
        <div class="cl-navy-eyebrow">Found on Land Registry</div>
        <div class="cl-navy-addr1">{{ selectedProperty?.addressLine1 || 'Address not available' }}</div>
        <div class="cl-navy-addr2">
          {{ [selectedProperty?.city, selectedProperty?.postcode].filter(Boolean).join(', ') }}
        </div>
        <div class="cl-tile-grid">
          <div class="cl-tile">
            <div class="cl-tile-l">Tenure</div>
            <select
              v-if="!selectedProperty?.tenure"
              class="cl-tile-select"
              :disabled="savingSelfDeclare"
              @change="
                onSelfDeclare(
                  'tenure',
                  ($event.target as HTMLSelectElement).value,
                )
              "
            >
              <option value="" disabled selected>Select…</option>
              <option v-for="t in TENURE_OPTIONS" :key="t" :value="t">{{ t }}</option>
            </select>
            <div v-else class="cl-tile-v">{{ tenureDisplay }}</div>
          </div>
          <div class="cl-tile">
            <div class="cl-tile-l">Title number</div>
            <div class="cl-tile-v">{{ titleDisplay }}</div>
          </div>
          <div class="cl-tile">
            <div class="cl-tile-l">Type</div>
            <select
              v-if="!selectedProperty?.propertyType"
              class="cl-tile-select"
              :disabled="savingSelfDeclare"
              @change="
                onSelfDeclare(
                  'propertyType',
                  ($event.target as HTMLSelectElement).value,
                )
              "
            >
              <option value="" disabled selected>Select…</option>
              <option value="Detached">Detached</option>
              <option value="Semi-Detached">Semi-Detached</option>
              <option value="Terraced">Terraced</option>
              <option value="Flat">Flat</option>
              <option value="Bungalow">Bungalow</option>
              <option value="Maisonette">Maisonette</option>
              <option value="Other">Other</option>
            </select>
            <div v-else class="cl-tile-v">{{ typeDisplay }}</div>
          </div>
          <div class="cl-tile">
            <div class="cl-tile-l">Registered</div>
            <div class="cl-tile-v">{{ registeredDisplay }}</div>
          </div>
        </div>
      </div>

      <div class="cl-info-pale">
        <div class="cl-sec-ic" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <div class="cl-info-body">
          To protect your property information, we'll securely verify
          <strong>your identity</strong> and check your ownership against
          HM Land Registry.
        </div>
      </div>

      <div class="cl-link-center" @click="step = 'search'">
        Not the right property? Search again
      </div>

      <div v-if="verificationError" class="cl-err-banner">
        {{ verificationError }}
        <button class="cl-err-retry" @click="confirmProperty">Retry</button>
      </div>
    </div>

    <!-- ════════════════════════════ OWNER-CLAIM PAYMENT ════════════════════════════ -->
    <div v-else-if="step === 'payment'" class="cl-screen">
      <div class="cl-owned">
        <img src="/build/lrTitleBank.png" alt="" class="cl-owned-illus" />
        <div>
          <div class="cl-owned-t">Claim your Property Passport</div>
          <div class="cl-owned-s">You're one step closer to owning your home's story.</div>
        </div>
      </div>

      <div class="cl-card-pale cl-mb-sm">
        <div class="cl-fee-info-row">
          <div class="cl-fee-info-ic" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>
          <div>
            <div class="cl-section-heading" style="margin-bottom: 4px">
              What the {{ claimPriceDisplay }} covers
            </div>
            <p class="cl-body" style="margin: 0">
              {{ claimPriceReason }}
            </p>
          </div>
        </div>
      </div>

      <div class="cl-card cl-mb-sm">
        <div class="cl-lrf-rows">
          <div class="cl-lrf-row cl-lrf-row-last">
            <span class="cl-lrf-l cl-lrf-l--bold">Your lifetime Property Passport</span>
            <span class="cl-lrf-v">{{ claimPriceDisplay }}</span>
          </div>
        </div>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="cl-fee-reassurance" v-html="claimPriceExplainer" />
        <p class="cl-fee-reassurance">
          You can claim your Property Passport as a registered owner and invite your co-owner to join you later.
        </p>
      </div>

      <div class="cl-card cl-mb-sm">
        <div class="cl-section-heading cl-mb-sm">Card details</div>
        <div id="claim-stripe-card-element" class="cl-stripe-box" />
      </div>

      <div v-if="paymentError" class="cl-err-banner" role="alert">
        <span>{{ paymentError }}</span>
      </div>

      <button
        class="cl-btn-brand cl-w-full"
        :disabled="paymentLoading || !cardReady"
        @click="payClaimFee"
      >
        <span v-if="paymentLoading" class="cl-btn-spinner" />
        <template v-else>Pay {{ claimPriceDisplay }} securely →</template>
      </button>

      <div class="cl-lock-note cl-mt-sm">
        <div class="cl-lock-ic">
          <img src="/build/padlock.png" alt="" />
        </div>
        <div class="cl-lock-body">
          We verify ownership via
          <strong>HM Land Registry</strong>. Your details are encrypted
          and never sold.
        </div>
      </div>
    </div>

    <!-- ════════════════════════════ KYC EXPLAINER ════════════════════════════ -->
    <div v-else-if="step === 'kyc-explainer'" class="cl-screen cl-center-col">
      <div class="cl-icon-square cl-icon-lg"><img src="/build/idCard.png" alt="" /></div>
      <h1 class="cl-h1">Before we build your Passport</h1>
      <p class="cl-body cl-mb-lg">
        We need to confirm who you are and that you own the property. Takes
        around 2 minutes and is done once only.
      </p>

      <div class="cl-card cl-text-l cl-mb-sm">
        <div class="cl-eyebrow">What's involved</div>
        <div class="cl-row-list">
          <div class="cl-step-row">
            <div class="cl-step-ic"><img src="/build/idCard.png" alt="" /></div>
            <div>
              <div class="cl-step-t">Photo ID</div>
              <div class="cl-step-s">Passport or driving licence</div>
            </div>
          </div>
          <div class="cl-step-row">
            <div class="cl-step-ic"><img src="/build/people.png" alt="" /></div>
            <div>
              <div class="cl-step-t">Liveness check</div>
              <div class="cl-step-s">Quick selfie to confirm it's you</div>
            </div>
          </div>
          <div class="cl-step-row">
            <div class="cl-step-ic"><img src="/build/shield.png" alt="" /></div>
            <div>
              <div class="cl-step-t">AML screening</div>
              <div class="cl-step-s">Automatic check, takes seconds</div>
            </div>
          </div>
        </div>
      </div>

      <div class="cl-card-pale cl-text-l cl-mb-sm">
        <div class="cl-pale-row">
          <div class="cl-pale-ic"><img src="/buyer-profile-icon/stopwatch.png" alt="" /></div>
          <div>
            <div class="cl-pale-t">Usually under 2 minutes</div>
            <div class="cl-pale-s">
              Powered by Persona, used by major UK fintechs.
            </div>
          </div>
        </div>
      </div>

      <div class="cl-lock-note">
        <div class="cl-lock-ic">
          <img src="/build/padlock.png" alt="" />
        </div>
        <div class="cl-lock-body">
          We verify ownership via
          <strong>HM Land Registry</strong>. Your details are encrypted
          and never sold.
        </div>
      </div>

      <!-- Polling state — shown after the user opens the Persona hosted flow -->
      <div v-if="personaPolling || personaInquiryId" class="cl-info-pale" style="margin-top: 14px;">
        <div class="cl-info-ic">
          <Icon :name="personaPolling ? 'i-lucide-hourglass' : 'i-lucide-hand'" />
        </div>
        <div class="cl-info-body">
          <template v-if="personaPolling">
            Verification is open in a new tab. We'll continue automatically as
            soon as Persona finishes.
          </template>
          <template v-else>
            Finished in the verification tab? Tap <strong>Check now</strong>.
          </template>
          <div style="margin-top: 8px; display: flex; gap: 8px; flex-wrap: wrap;">
            <button
              type="button"
              class="cl-err-retry"
              :disabled="personaCheckingNow"
              @click="checkPersonaNow"
            >
              {{ personaCheckingNow ? 'Checking…' : 'Check now' }}
            </button>
            <button
              v-if="!personaPolling"
              type="button"
              class="cl-err-retry"
              style="background: transparent; color: #1f7a66;"
              @click="runPolling"
            >
              Resume auto-check
            </button>
          </div>
        </div>
      </div>

      <!-- Persona error banner -->
      <div v-if="personaError" class="cl-err-banner" style="margin-top: 12px;">
        {{ personaError }}
        <button class="cl-err-retry" @click="startPersonaKyc">Retry</button>
      </div>
    </div>

    <!-- ════════════════════════════ KYC ID UPLOAD ════════════════════════════ -->
    <div v-else-if="step === 'kyc-id'" class="cl-screen">
      <h1 class="cl-h2">Upload your photo ID</h1>
      <p class="cl-body cl-mb-lg">
        Passport or UK driving licence. All four corners visible, image clear.
      </p>

      <div class="cl-slot-label">Front</div>
      <div
        class="cl-slot cl-slot-front"
        :class="{ 'cl-slot-filled': idFrontUrl }"
        @click="triggerUpload('front')"
      >
        <img v-if="idFrontUrl" :src="idFrontUrl" class="cl-slot-thumb" />
        <template v-else>
          <div class="cl-slot-ic"><img src="/build/cameraFront.png" alt="" /></div>
          <div class="cl-slot-text">Tap to photograph front</div>
        </template>
        <div v-if="idFrontUrl" class="cl-slot-check">✓</div>
      </div>

      <div class="cl-slot-label">Back</div>
      <div
        class="cl-slot cl-slot-back"
        :class="{ 'cl-slot-filled': idBackUrl }"
        @click="triggerUpload('back')"
      >
        <img v-if="idBackUrl" :src="idBackUrl" class="cl-slot-thumb" />
        <template v-else>
          <div class="cl-slot-ic cl-slot-ic-muted"><img src="/build/cameraBack.png" alt="" /></div>
          <div class="cl-slot-text cl-slot-text-muted">
            Tap to photograph back
          </div>
        </template>
        <div v-if="idBackUrl" class="cl-slot-check">✓</div>
      </div>

      <input
        ref="idInputEl"
        type="file"
        accept="image/*"
        capture="environment"
        style="display: none"
        @change="onIdFile"
      />

      <div class="cl-card">
        <div class="cl-eyebrow cl-mb-xs">Accepted documents</div>
        <div class="cl-pills">
          <span class="cl-pill"><img src="/build/passport.png" alt="" /> UK Passport</span>
          <span class="cl-pill"><img src="/build/drivingLicence.png" alt="" /> Driving Licence</span>
          <span class="cl-pill"><img src="/build/passport.png" alt="" /> EU Passport</span>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════ KYC LIVENESS ════════════════════════════ -->
    <div v-else-if="step === 'kyc-liveness'" class="cl-screen cl-center-col">
      <div class="cl-live-wrap">
        <svg width="160" height="160" viewBox="0 0 160 160" class="cl-live-svg">
          <circle cx="80" cy="80" r="74" fill="none" stroke="#cff4f2" stroke-width="4" />
          <circle
            cx="80"
            cy="80"
            r="74"
            fill="none"
            stroke="#00a19a"
            stroke-width="4"
            stroke-dasharray="464"
            stroke-dashoffset="116"
            class="cl-live-ring"
          />
        </svg>
        <div class="cl-live-inner"><Icon name="i-lucide-scan-face" /></div>
      </div>

      <h1 class="cl-h1">Quick selfie check</h1>
      <p class="cl-body cl-mb-lg">
        Look at the camera and follow the prompts. Takes about 20 seconds.
      </p>

      <div class="cl-card cl-text-l">
        <div class="cl-row-list cl-gap-sm">
          <div class="cl-num-row">
            <div class="cl-num">1</div>
            Face the camera straight on, in good light
          </div>
          <div class="cl-num-row">
            <div class="cl-num">2</div>
            Slowly turn your head left, then right
          </div>
          <div class="cl-num-row">
            <div class="cl-num">3</div>
            Hold still and we'll capture automatically
          </div>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════ KYC AML ════════════════════════════ -->
    <div v-else-if="step === 'kyc-aml'" class="cl-screen cl-center-col">
      <div class="cl-icon-square cl-icon-lg"><img src="/build/shield.png" alt="" /></div>
      <h1 class="cl-h1">Almost there</h1>
      <p class="cl-body cl-mb-lg">
        Automatic check against sanctions lists and PEP registers. Happens
        instantly.
      </p>

      <div class="cl-card cl-text-l cl-mb-sm">
        <div class="cl-row-list cl-gap-sm">
          <div class="cl-aml-row">
            <div class="cl-aml-label">Sanctions list check</div>
            <span class="cl-pill-good">✓ Clear</span>
          </div>
          <div class="cl-aml-row">
            <div class="cl-aml-label">PEP screening</div>
            <span class="cl-pill-good">✓ Clear</span>
          </div>
          <div class="cl-aml-row">
            <div class="cl-aml-label">Adverse media</div>
            <span class="cl-pill-good">✓ Clear</span>
          </div>
        </div>
      </div>

      <div class="cl-card-pale cl-text-l">
        <div class="cl-pale-row">
          <div class="cl-pale-ic-sm"><Icon name="i-lucide-lock" /></div>
          <div class="cl-pale-s">
            AML checks are required by UK regulations. Data processed securely.
          </div>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════ KYC VERIFIED (fullscreen) ════════════════════════════ -->
    <div v-else-if="step === 'kyc-verified'" class="cl-screen cl-center-full">
      <img src="/build/bigCheckHero.png" alt="" class="cl-hero-img" />
      <h1 class="cl-h1 cl-center">Identity verified!</h1>
      <p class="cl-body cl-center cl-mb-lg">
        You've passed AML and identity checks. Now let's confirm your property
        ownership via Land Registry.
      </p>
      <div class="cl-pill-row">
        <span class="cl-pill-good">✓ ID validated</span>
        <span class="cl-pill-good">✓ Liveness passed</span>
        <span class="cl-pill-good">✓ AML clear</span>
      </div>

      <div class="cl-card-pale cl-text-l cl-w-full">
        <div class="cl-pale-row">
          <div class="cl-pale-ic"><img src="/build/dvsBank.png" alt="" /></div>
          <div>
            <div class="cl-pale-t">Next: Land Registry check</div>
            <div class="cl-pale-s">
              We confirm ownership matches your verified identity.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════ LR SEARCHING (fullscreen) ════════════════════════════ -->
    <div v-else-if="step === 'lr-searching'" class="cl-screen cl-center-full">
      <div class="cl-lr-pulse-wrap">
        <div class="cl-lr-pulse" />
        <div class="cl-lr-inner"><Icon name="i-lucide-landmark" /></div>
      </div>
      <h1 class="cl-h1 cl-center">Searching Land Registry</h1>
      <p class="cl-body cl-center cl-mb-lg">
        Checking HM Land Registry for<br />
        <strong>{{ lrAddressDisplay }}</strong>
      </p>

      <div class="cl-lr-steps cl-w-full">
        <div
          class="cl-lr-step"
          :class="{ 'cl-lr-step-done': lrStep >= 1 }"
        >
          <div class="cl-lr-dot">
            <svg v-if="lrStep >= 1" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          Address matched to title number
        </div>
        <div
          class="cl-lr-step"
          :class="{ 'cl-lr-step-done': lrStep >= 2 }"
        >
          <div class="cl-lr-dot">
            <svg v-if="lrStep >= 2" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          Title register retrieved
        </div>
        <div
          class="cl-lr-step"
          :class="{ 'cl-lr-step-done': lrStep >= 3 }"
        >
          <div class="cl-lr-dot">
            <svg v-if="lrStep >= 3" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          Matching proprietor to identity…
        </div>
      </div>
    </div>

    <!-- ════════════════════════════ LR FAILED ════════════════════════════ -->
    <div v-else-if="step === 'lr-failed'" class="cl-screen cl-center-col">
      <div class="cl-lr-pulse-wrap">
        <div class="cl-lr-inner" style="background: #fef2f2; color: #b91c1c"><Icon name="i-lucide-triangle-alert" /></div>
      </div>
      <h1 class="cl-h1" style="text-align: center">Ownership not confirmed</h1>
      <p class="cl-body" style="text-align: center; max-width: 320px">
        {{
          lrErrorMessage ||
          'HM Land Registry could not confirm you own this property.'
        }}
      </p>

      <div
        v-if="
          lrResult?.status === 'ADDITIONAL_INFO_NEEDED' ||
          lrResult?.matchResult === 'NO_MATCHES'
        "
        class="cl-card cl-mb-sm cl-w-full"
        style="max-width: 360px"
      >
        <div class="cl-eyebrow cl-mb-sm">What HM Land Registry returned</div>
        <div class="cl-lrf-rows">
          <div v-if="lrResult?.titleNumber" class="cl-lrf-row">
            <span class="cl-lrf-l">Title number</span>
            <span class="cl-lrf-v">{{ lrResult.titleNumber }}</span>
          </div>
          <div v-if="lrResult?.matchResult" class="cl-lrf-row">
            <span class="cl-lrf-l">Match result</span>
            <span class="cl-lrf-v">{{ lrResult.matchResult }}</span>
          </div>
          <div v-if="lrResult?.historical" class="cl-lrf-row">
            <span class="cl-lrf-l">Status</span>
            <span class="cl-lrf-v">Historical proprietor</span>
          </div>
        </div>
      </div>

      <!-- Editable retry details - a rejection used to be retried by
           silently resending the exact same (possibly wrong) address;
           this lets the customer actually see and fix what's being sent.
           Name and postcode are deliberately NOT editable here (security
           fix, pre-launch 2026-11-30): a prior version let the identity
           and postcode sent to HMLR be overridden, which would have let
           anyone who passed their own KYC claim a different owner's
           property just by typing a different name/postcode. Only the
           house number/name, street and town can be corrected - the
           identity comes from the KYC check server-side, and the
           postcode is always the one on the claimed property. -->
      <div
        v-if="lrResult?.status !== 'IN_PROGRESS'"
        class="cl-card cl-mb-sm cl-w-full"
        style="max-width: 360px"
      >
        <div class="cl-eyebrow cl-mb-sm">Check and correct the address before retrying</div>
        <div class="cl-edit-row">
          <div class="cl-field-wrap" style="flex: 1">
            <div class="cl-field-label">House number</div>
            <input v-model="lrOverride.buildingNumber" class="cl-edit-input" type="text" placeholder="e.g. 9" />
          </div>
          <div class="cl-field-wrap" style="flex: 2">
            <div class="cl-field-label">House name (if no number)</div>
            <input v-model="lrOverride.buildingName" class="cl-edit-input" type="text" placeholder="e.g. Rose Cottage" />
          </div>
        </div>
        <div class="cl-field-wrap">
          <div class="cl-field-label">Street</div>
          <input v-model="lrOverride.streetName" class="cl-edit-input" type="text" />
        </div>
        <div class="cl-field-wrap">
          <div class="cl-field-label">Town/city</div>
          <input v-model="lrOverride.cityName" class="cl-edit-input" type="text" />
        </div>
        <div class="cl-field-wrap">
          <div class="cl-field-label">Postcode (fixed to this property)</div>
          <div class="cl-edit-readonly">{{ lrOverride.postcode || '—' }}</div>
        </div>
      </div>

      <div class="cl-w-full cl-lrf-actions" style="max-width: 360px">
        <button class="cl-btn-ghost" @click="step = 'search'">
          Try another property
        </button>
        <button class="cl-btn-brand" @click="runLrSearch()">
          Retry
        </button>
      </div>

      <!-- Payment already ran before this point (see payClaimFee) - if
           ownership genuinely can't be confirmed after correcting the
           details above, point them at support rather than leaving them
           stuck with a charge and no way forward. -->
      <p class="cl-body" style="text-align: center; max-width: 320px; margin-top: 16px; font-size: 0.8125rem; color: #64748b">
        Still not working after double-checking the details?
        <NuxtLink to="/profile/support" class="cl-refund-link">Contact us for help or a refund</NuxtLink>.
      </p>
    </div>

    <!-- ════════════════════════════ LR FOUND ════════════════════════════ -->
    <div v-else-if="step === 'lr-found'" class="cl-screen">
      <div class="cl-lrf-banner">
        <div class="cl-lrf-banner-ic"><img src="/build/ownershipCheck.png" alt="" /></div>
        <div>
          <div class="cl-lrf-banner-t">Ownership verified</div>
          <div class="cl-lrf-banner-s">Name matches Land Registry record</div>
        </div>
      </div>

      <div class="cl-card cl-mb-sm">
        <div class="cl-lrf-head">
          <span class="cl-lrf-head-ic"><img src="/build/lrTitleBank.png" alt="" /></span>
          <span class="cl-eyebrow" style="margin: 0;">Land Registry title data</span>
        </div>
        <div class="cl-lrf-rows">
          <div class="cl-lrf-row">
            <span class="cl-lrf-rowhead">
              <span class="cl-lrf-row-ic"><img src="/buyer-profile-icon/verifiedDoc.png" alt="" /></span>
              <span class="cl-lrf-l">Title number</span>
            </span>
            <span class="cl-lrf-v">{{ titleDisplay }}</span>
          </div>
          <div class="cl-lrf-row">
            <span class="cl-lrf-rowhead">
              <span class="cl-lrf-row-ic"><img src="/buyer-profile-icon/clipboard.png" alt="" /></span>
              <span class="cl-lrf-l">Tenure</span>
            </span>
            <span class="cl-lrf-v">{{ tenureDisplay }}</span>
          </div>
          <div class="cl-lrf-row">
            <span class="cl-lrf-rowhead">
              <span class="cl-lrf-row-ic"><img src="/build/idCard.png" alt="" /></span>
              <span class="cl-lrf-l">Proprietor</span>
            </span>
            <span class="cl-lrf-v cl-lrf-v-good">✓ {{ proprietorDisplay }}</span>
          </div>
          <div class="cl-lrf-row">
            <span class="cl-lrf-rowhead">
              <span class="cl-lrf-row-ic"><img src="/buyer-profile-icon/calendar.png" alt="" /></span>
              <span class="cl-lrf-l">Registered</span>
            </span>
            <span class="cl-lrf-v">{{ registeredDisplay }}</span>
          </div>
          <div class="cl-lrf-row cl-lrf-row-last">
            <span class="cl-lrf-rowhead">
              <span class="cl-lrf-row-ic"><img src="/homescore-icon/lock-big.png" alt="" /></span>
              <span class="cl-lrf-l">Charges</span>
            </span>
            <span class="cl-lrf-v">Not available</span>
          </div>
        </div>
      </div>

      <div class="cl-card-pale cl-text-l cl-mb-sm">
        <div class="cl-pale-row">
          <div class="cl-big-tick"><img src="/build/maxineShield.png" alt="" /></div>
          <div>
            <div class="cl-pale-t">{{ proprietorDisplay }} confirmed</div>
            <div class="cl-pale-s">
              Your KYC-verified name matches the registered proprietor. Your
              Passport is ready.
            </div>
          </div>
        </div>
      </div>

      <div v-if="issueError" class="cl-err-banner">
        <span>{{ issueError }}</span>
        <NuxtLink
          v-if="issueError.toLowerCase().includes('phone')"
          to="/profile/personal-information"
          class="cl-err-link"
        >
          Add phone number →
        </NuxtLink>
        <button
          v-else-if="!tenureGateRequired"
          class="cl-err-retry"
          @click="issuePassport"
        >
          Retry
        </button>
      </div>

      <!-- Mandatory self-declare gate: the backend couldn't resolve this
           property's tenure from HM Land Registry (or self-declare), and
           now hard-blocks activation until one is on file. Required here -
           the "Issue my Passport" button stays disabled (see ctaDisabled)
           until a tenure is saved via self-declare and this closes. -->
      <div
        v-if="tenureGateRequired"
        class="cl-card cl-mb-sm cl-w-full"
        style="max-width: 360px; margin-top: 14px"
      >
        <div class="cl-eyebrow cl-mb-sm">Tell us the tenure to continue</div>
        <p class="cl-body" style="margin-bottom: 10px">
          We couldn't confirm this property's tenure. Select it below so we
          can issue your Passport.
        </p>
        <select
          v-model="tenureGateValue"
          class="cl-edit-input"
          :disabled="savingTenureGate"
        >
          <option value="" disabled>Select tenure…</option>
          <option v-for="t in TENURE_OPTIONS" :key="t" :value="t">{{ t }}</option>
        </select>
        <button
          class="cl-btn-brand cl-w-full cl-mt-sm"
          :disabled="!tenureGateValue || savingTenureGate"
          @click="submitTenureGate"
        >
          <span v-if="savingTenureGate" class="cl-btn-spinner" />
          <template v-else>Save tenure &amp; continue →</template>
        </button>
      </div>
    </div>

          <!-- Inline CTA (desktop — replaces the mobile fixed action bar) -->
          <div v-if="showCta" class="cl-cta-inline">
            <button
              class="cl-btn-brand"
              :disabled="ctaDisabled"
              @click="onPrimary"
            >
              <span v-if="ctaLoading" class="cl-btn-spinner" />
              {{ ctaLabel }}
            </button>
          </div>

        </section>

        <!-- Reassurance rail (hidden on the immersive full-screen steps).
             "Why this is safe" only shows where a payment is actually being
             asked for (client feedback, 2026-10-05/06: it repeated on every
             single step) - the final step gets its own "what happens next"
             card instead of repeating it again. -->
        <aside v-if="hasAside" class="claim-aside">
          <div v-if="step === 'payment'" class="claim-aside-card">
            <div class="claim-aside-eyebrow">Why this is safe</div>
            <ul class="claim-aside-list">
              <li>
                <span class="claim-aside-ic"><img src="/build/dvsBank.png" alt="" /></span>
                <div>
                  <div class="claim-aside-t">HM Land Registry</div>
                  <p>Ownership verified against the official register.</p>
                </div>
              </li>
              <li>
                <span class="claim-aside-ic"><img src="/build/idCard.png" alt="" /></span>
                <div>
                  <div class="claim-aside-t">Identity by Persona</div>
                  <p>Bank-grade ID &amp; liveness checks, used by major UK fintechs.</p>
                </div>
              </li>
              <li>
                <span class="claim-aside-ic"><img src="/build/shield.png" alt="" /></span>
                <div>
                  <div class="claim-aside-t">Encrypted &amp; private</div>
                  <p>Your documents are encrypted and never sold.</p>
                </div>
              </li>
            </ul>
            <div class="claim-aside-trust">
              <span><img src="/build/padlock.png" alt="" />Encrypted</span>
              <span><img src="/build/lrTitleBank.png" alt="" />HM Land Registry</span>
              <span><img src="/build/shield.png" alt="" />Never sold</span>
            </div>
          </div>

          <div v-else-if="step === 'lr-found'" class="claim-aside-card">
            <div class="claim-aside-eyebrow">What happens next</div>
            <div class="claim-aside-next-t">Your Property Passport is ready</div>
            <ul class="claim-aside-list">
              <li>
                <span class="claim-aside-ic"><img src="/dashboard-art/passportBadge.png" alt="" /></span>
                <div>
                  <div class="claim-aside-t">Issue your Property Passport</div>
                </div>
              </li>
              <li>
                <span class="claim-aside-ic"><img src="/build/houseWithPin.png" alt="" /></span>
                <div>
                  <div class="claim-aside-t">
                    Start adding information about your home
                  </div>
                </div>
              </li>
              <li>
                <span class="claim-aside-ic"><img src="/build/padlock.png" alt="" /></span>
                <div>
                  <div class="claim-aside-t">
                    Choose what stays private and what you share
                  </div>
                </div>
              </li>
              <li>
                <span class="claim-aside-ic"><img src="/build/ownershipCheck.png" alt="" /></span>
                <div>
                  <div class="claim-aside-t">
                    Build your verified property record over time
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </main>

    <SiteFooter wide />

    <ClaimPassportTypeDrawer
      v-model="showTypeDrawer"
      @confirm="onPassportTypeConfirmed"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Stripe, StripeCardElement } from '@stripe/stripe-js'
import PropertySearchInput from '~/components/property/PropertySearchInput.vue'
import SiteFooter from '~/components/homescore/SiteFooter.vue'

definePageMeta({ middleware: 'auth' })

type ClaimStep =
  | 'search'
  | 'confirm'
  | 'payment'
  | 'kyc-explainer'
  | 'kyc-id'
  | 'kyc-liveness'
  | 'kyc-aml'
  | 'kyc-verified'
  | 'lr-searching'
  | 'lr-found'
  | 'lr-failed'

import ClaimPassportTypeDrawer from '~/components/property/ClaimPassportTypeDrawer.vue'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()

// Passport-type gate. Always shown before the actual claim happens, even if
// the user's role preference suggests one or the other.
const showTypeDrawer = ref(false)
const chosenPassportType = ref<'seller' | 'landlord' | null>(null)
const chosenIsHmo = ref(false)
function onPassportTypeConfirmed(payload: { type: 'seller' | 'landlord'; isHmo: boolean }) {
  chosenPassportType.value = payload.type
  chosenIsHmo.value = payload.isHmo
  showTypeDrawer.value = false
  // Resume the claim only if the user is already at the final step. When the
  // drawer is shown at mount-time (the common case), the user still needs to
  // walk through search → confirm → KYC; their choice is just persisted.
  if (step.value === 'lr-found') {
    issuePassport()
  }
}
const base = config.public.apiBase as string

const propertyId = route.params.id as string
const step = ref<ClaimStep>('search')
const selectedProperty = ref<any>(null)

// Same 6-option set used throughout Ownership Profile / tenure-correction -
// aligned here so self-declare never offers a narrower set than the rest
// of the passport expects.
const TENURE_OPTIONS = [
  'Freehold',
  'Share of Freehold',
  'Leasehold',
  'Commonhold',
  'Shared Ownership',
  'Flying Freehold',
]

// Mandatory self-declare gate: set when activatePassport() 400s because
// neither Land Registry nor a prior self-declare has resolved this
// property's tenure. The user must save a tenure via self-declare before
// "Issue my Passport" can be retried.
const tenureGateRequired = ref(false)
const tenureGateValue = ref('')
const savingTenureGate = ref(false)

// KYC state
const idInputEl = ref<HTMLInputElement | null>(null)
const idUploadSide = ref<'front' | 'back'>('front')
const idFrontFile = ref<File | null>(null)
const idBackFile = ref<File | null>(null)
const idFrontUrl = ref<string>('')
const idBackUrl = ref<string>('')

// Liveness state
const livenessAnalysing = ref(false)

// LR state
const lrStep = ref(0)

// Verification / issue errors
const verificationError = ref('')
const verifyLoading = ref(false)
const issueError = ref('')
const issueLoading = ref(false)

// Profile (for proprietor name)
const userFullName = ref<string>('')

// ── Helpers ──────────────────────────────────────────────────
function token() {
  return typeof window !== 'undefined' ? getToken() : null
}
function authHeaders() {
  return {
    Authorization: `Bearer ${token()}`,
    'Content-Type': 'application/json',
  }
}

async function loadProperty() {
  if (!propertyId || propertyId === 'new') return
  try {
    const data = await $fetch<any>(`${base}/property/${propertyId}`)
    if (data && data.id) {
      selectedProperty.value = data
      step.value = 'confirm'
    }
  } catch {
    // Property not found — remain on search step
  }
}

// Manual fallback for when neither EPC nor OS Places has tenure/propertyType
// for this address (a genuine gap in those registers). Only ever fills a
// currently-null field on the backend — see self-declare endpoint.
const savingSelfDeclare = ref(false)
async function onSelfDeclare(field: 'tenure' | 'propertyType', value: string) {
  if (!value || !selectedProperty.value?.id) return
  savingSelfDeclare.value = true
  try {
    await $fetch(`${base}/property/${selectedProperty.value.id}/self-declare`, {
      method: 'POST',
      headers: authHeaders(),
      body: { [field]: value },
    })
    selectedProperty.value = { ...selectedProperty.value, [field]: value }
  } catch (e: any) {
    verificationError.value =
      e?.data?.message ||
      `Could not save your ${field === 'tenure' ? 'tenure' : 'property type'} selection. Please try again.`
  } finally {
    savingSelfDeclare.value = false
  }
}

async function loadProfile() {
  try {
    const p = await $fetch<any>(`${base}/profile/me`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
    const n = [p?.firstName, p?.lastName].filter(Boolean).join(' ').trim()
    userFullName.value = n || p?.email || 'Property owner'
  } catch {
    userFullName.value = 'Property owner'
  }
}

onMounted(async () => {
  // First thing: ask the user which type of passport they're claiming.
  // Always shown — even if their profile role suggests one — so they can
  // override per-property (a landlord might still claim a seller passport).
  showTypeDrawer.value = true
  await Promise.all([loadProperty(), loadProfile()])
})

// ── Topbar logic ──────────────────────────────────────────────
const isFullscreenStep = computed(() =>
  ['kyc-verified', 'lr-searching'].includes(step.value),
)
// Only these steps have a side card; the rest centre a single column
// instead of leaving an empty rail beside the panel.
const hasAside = computed(() => ['payment', 'lr-found'].includes(step.value))
const showCta = computed(
  () => !['lr-searching', 'lr-failed', 'payment'].includes(step.value),
)

const stepMeta: Record<
  ClaimStep,
  { title: string; sub?: string; pct: number }
> = {
  search: { title: 'Find your property', sub: 'Step 1 of 2', pct: 50 },
  confirm: { title: 'Confirm property', sub: 'Step 2 of 2', pct: 100 },
  payment: { title: 'Verification fee', pct: 100 },
  'kyc-explainer': { title: 'Verify identity', sub: 'Step 1 of 4', pct: 25 },
  'kyc-id': { title: 'Photo ID', sub: 'Step 2 of 4', pct: 50 },
  'kyc-liveness': { title: 'Liveness check', sub: 'Step 3 of 4', pct: 75 },
  'kyc-aml': { title: 'AML screening', sub: 'Step 4 of 4', pct: 95 },
  'kyc-verified': { title: 'Identity verified', pct: 100 },
  'lr-searching': { title: 'Searching Land Registry', pct: 100 },
  'lr-found': { title: 'Ownership confirmed', pct: 100 },
  'lr-failed': { title: 'Ownership not confirmed', pct: 100 },
}
const topbarTitle = computed(() => stepMeta[step.value].title)
const topbarSub = computed(() => stepMeta[step.value].sub)
const progressPct = computed(() => stepMeta[step.value].pct)

// ── Display fields (from selectedProperty) ─────────────────────
const tenureDisplay = computed(
  () => selectedProperty.value?.tenure || 'Not available',
)
const titleDisplay = computed(
  () => selectedProperty.value?.titleNumber || 'Not available',
)
const typeDisplay = computed(
  () => selectedProperty.value?.propertyType || 'Not available',
)
const registeredDisplay = computed(() => {
  const d = selectedProperty.value?.createdAt
  if (!d) return 'Not available'
  try {
    const date = new Date(d)
    return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
  } catch {
    return 'Not available'
  }
})
const proprietorDisplay = computed(
  () => userFullName.value || 'Property owner',
)
const lrAddressDisplay = computed(() => {
  const a1 = selectedProperty.value?.addressLine1 || 'your property'
  const pc = selectedProperty.value?.postcode || ''
  return pc ? `${a1}, ${pc}` : a1
})

// ── Search step ───────────────────────────────────────────────
function onPropertySelect(p: any) {
  selectedProperty.value = p
}
function clearSelection() {
  selectedProperty.value = null
}

// ── Back button ───────────────────────────────────────────────
function onBack() {
  switch (step.value) {
    case 'search':
      router.back()
      return
    case 'confirm':
      step.value = 'search'
      return
    case 'payment':
      // Payment now runs right after 'confirm' (before KYC/HMLR), so
      // that's the only step before it in this order.
      step.value = 'confirm'
      return
    case 'kyc-explainer':
      step.value = 'payment'
      return
    case 'kyc-id':
      step.value = 'kyc-explainer'
      return
    case 'kyc-liveness':
      step.value = 'kyc-id'
      return
    case 'kyc-aml':
      step.value = 'kyc-liveness'
      return
    case 'kyc-verified':
      step.value = 'kyc-aml'
      return
    case 'lr-found':
      step.value = 'kyc-verified'
      return
    default:
      router.back()
  }
}

// ── KYC: ID upload ────────────────────────────────────────────
function triggerUpload(side: 'front' | 'back') {
  idUploadSide.value = side
  idInputEl.value?.click()
}
function onIdFile(ev: Event) {
  const input = ev.target as HTMLInputElement
  const f = input.files?.[0]
  if (!f) return
  const url = URL.createObjectURL(f)
  if (idUploadSide.value === 'front') {
    idFrontFile.value = f
    idFrontUrl.value = url
  } else {
    idBackFile.value = f
    idBackUrl.value = url
  }
  // Allow re-selecting the same file later
  input.value = ''
}

// ── CTA label / action per step ───────────────────────────────
const ctaLabel = computed(() => {
  switch (step.value) {
    case 'search':
      return 'Confirm address →'
    case 'confirm':
      return verifyLoading.value ? 'Starting…' : 'Yes, this is my property →'
    case 'kyc-explainer':
      return personaPolling.value ? 'Verifying…' : 'Start identity check →'
    case 'kyc-id':
      return 'Continue →'
    case 'kyc-liveness':
      return livenessAnalysing.value ? 'Analysing…' : 'Open camera →'
    case 'kyc-aml':
      return 'Complete verification →'
    case 'kyc-verified':
      return 'Verify property ownership →'
    case 'lr-found':
      if (tenureGateRequired.value) return 'Select tenure above to continue'
      return issueLoading.value ? 'Issuing…' : 'Issue my Passport →'
    default:
      return 'Continue →'
  }
})
const ctaDisabled = computed(() => {
  if (
    verifyLoading.value ||
    livenessAnalysing.value ||
    issueLoading.value ||
    personaPolling.value
  )
    return true
  switch (step.value) {
    case 'search':
      return !selectedProperty.value
    case 'kyc-id':
      return !idFrontFile.value
    case 'lr-found':
      // Mandatory self-declare gate (see tenureGateRequired) - the user
      // cannot click "Issue my Passport" until tenure is on file.
      return tenureGateRequired.value
    default:
      return false
  }
})
const ctaLoading = computed(
  () =>
    verifyLoading.value ||
    livenessAnalysing.value ||
    issueLoading.value ||
    personaPolling.value,
)

function onPrimary() {
  switch (step.value) {
    case 'search':
      step.value = 'confirm'
      return
    case 'confirm':
      confirmProperty()
      return
    case 'kyc-explainer':
      // Real Persona flow — opens hosted page in a new tab and polls for completion.
      startPersonaKyc()
      return
    case 'kyc-id':       // Legacy simulated screens — unreachable when Persona is wired.
    case 'kyc-liveness':
    case 'kyc-aml':
      step.value = 'kyc-verified'
      return
    case 'kyc-verified':
      step.value = 'lr-searching'
      return
    case 'lr-found':
      issuePassport()
      return
  }
}

// ── confirm → start-verification → create the (unpaid) claim → pay ─────
// Payment happens BEFORE KYC/HM Land Registry run — property claims cost
// real money (Persona KYC and/or HM Land Registry Online Owner
// Verification), so the backend now creates this as an untyped
// PENDING_PAYMENT record and won't set a type or seed sections
// (activatePassport) until a successful charge is on file. See
// payClaimFee() below for the KYC-shortcut check that used to live here.
async function confirmProperty() {
  verificationError.value = ''
  const pId = selectedProperty.value?.id
  if (!pId) {
    step.value = 'kyc-explainer'
    return
  }
  verifyLoading.value = true
  try {
    // Block BEFORE payment if this property already has a seller Property
    // Passport owned by someone else — a seller passport only ever exists
    // once that other owner has cleared HM Land Registry verification, so
    // this is a reliable, final answer, not a race we might still lose.
    // Catching it here (rather than letting the user pay, go through KYC
    // and their own HMLR check, and only then hit this exact same
    // conflict at setPassportType()) avoids charging someone for a claim
    // that was already doomed. Only applies to a seller claim — a
    // landlord claim on the same property is a different passport type
    // and isn't blocked by this.
    if ((chosenPassportType.value ?? 'seller') === 'seller') {
      const { getPassportStatus } = usePassportClaim()
      const existingStatus = await getPassportStatus(pId)
      if (existingStatus.hasPassport && !existingStatus.isOwner) {
        verificationError.value =
          "This property has already been claimed by another user, so it can't be claimed again."
        return
      }
    }

    await $fetch(
      `${base}/property/${pId}/start-verification`,
      { method: 'POST', headers: authHeaders() },
    )

    const { claimPassport } = usePassportClaim()
    const res = await claimPassport(
      pId,
      selectedProperty.value?.addressLine1 ?? '',
      selectedProperty.value?.postcode ?? '',
      { type: chosenPassportType.value ?? undefined, isHmo: chosenIsHmo.value },
    )
    const passportId = res.passportId
    if (!passportId) throw new Error('Passport could not be created')

    if (res.status === 'PENDING_PAYMENT') {
      claimPassportId.value = passportId
      await openPaymentStep(passportId)
      return
    }

    // Already active — a resumed or previously-completed claim on this
    // property. No fresh payment or verification needed.
    const nextParam = (route.query?.next as string | undefined)?.trim()
    if (nextParam && nextParam.startsWith('/')) {
      router.replace(nextParam)
      return
    }
    if (chosenPassportType.value === 'landlord') {
      router.replace(`/passportview/landlord/${passportId}`)
    } else {
      router.replace(`/passportview/${passportId}`)
    }
  } catch (e: any) {
    verificationError.value =
      e?.data?.message || 'Could not start verification. Please try again.'
  } finally {
    verifyLoading.value = false
  }
}

// ── Owner-claim payment (Stripe) ────────────────────────────────
const claimPassportId = ref<string | null>(null)
const claimClientSecret = ref('')
const claimAmountPence = ref<number | null>(null)
const paymentError = ref('')
const paymentLoading = ref(false)
const cardReady = ref(false)
let stripeInstance: Stripe | null = null
let cardElement: StripeCardElement | null = null

const claimPriceDisplay = computed(() =>
  claimAmountPence.value != null
    ? `£${(claimAmountPence.value / 100).toFixed(2)}`
    : '',
)

// Founding Homeowners pricing (client update, 2026-12-05): one flat
// Property Passport price, identity + ownership verification included -
// replaces the old three-tier KYC/HMLR split. kycAlreadyVerified no longer
// changes the price, but the payment-confirmation flow below still needs
// it (see payClaimFee) to skip the Persona explainer for a reused identity
// without a separate live status call.
const kycAlreadyVerified = ref(false)

const claimPriceReason =
  "We'll securely verify your identity and check your ownership against HM Land Registry before we can issue your Property Passport."

// Wraps the two fee-covering terms in a highlighted span - the copy below
// is authored here (never user input), so v-html on it is safe.
const KYC_TERM = '<span class="cl-fee-term">KYC</span>'
const HMLR_TERM = '<span class="cl-fee-term">HM Land Registry</span>'

const claimPriceExplainer = computed(
  () =>
    `This one-off payment covers lifetime access to your Property Passport, including identity verification (${KYC_TERM}) and an ${HMLR_TERM} ownership check for this property - no ongoing subscription.`,
)

async function openPaymentStep(passportId: string) {
  paymentError.value = ''
  step.value = 'payment'
  try {
    const { createClaimPaymentIntent } = usePassportClaim()
    const { clientSecret, amount, kycAlreadyVerified: kycDone } = await createClaimPaymentIntent(passportId)
    claimClientSecret.value = clientSecret
    claimAmountPence.value = amount
    kycAlreadyVerified.value = kycDone
    await nextTick()
    await mountClaimStripe()
  } catch (e: any) {
    const serverMessage: string = e?.data?.message || e?.message || ''
    // Payment for this passport already succeeded (e.g. the user paid, then
    // navigated away or retried before reaching the next step). The
    // backend's message is a developer instruction aimed at API callers,
    // not something to show a real user - recover silently instead.
    if (/successful payment already exists/i.test(serverMessage)) {
      await recoverAlreadyPaidClaim(passportId)
      return
    }
    paymentError.value =
      serverMessage || 'Could not start payment. Please try again.'
  }
}

// Resumes a claim whose payment already succeeded but didn't finish
// activating - routes the user to whichever step the backend says is still
// outstanding (KYC, the HM Land Registry check, or straight to the passport
// if everything's already done) instead of showing a technical error.
async function recoverAlreadyPaidClaim(passportId: string) {
  paymentError.value = ''
  try {
    const { activatePassport } = usePassportClaim()
    await activatePassport(passportId)
    router.replace(`/passportview/${passportId}`)
  } catch (e: any) {
    const msg: string = e?.data?.message || e?.message || ''
    if (/identity verification|kyc/i.test(msg)) {
      step.value = 'kyc-explainer'
    } else if (/land registry/i.test(msg)) {
      claimPassportId.value = passportId
      step.value = 'lr-searching'
    } else {
      paymentError.value =
        "You've already paid for this claim. Please try again in a moment, or contact support if this keeps happening."
    }
  }
}

async function mountClaimStripe() {
  if (stripeInstance) return
  const { loadStripe } = await import('@stripe/stripe-js')
  stripeInstance = await loadStripe(config.public.stripeKey as string)
  if (!stripeInstance) return

  const elements = stripeInstance.elements()
  cardElement = elements.create('card', {
    hidePostalCode: true,
    style: {
      base: {
        fontSize: '16px',
        fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
        color: '#1a1a1a',
        '::placeholder': { color: '#aab7c4' },
      },
      invalid: { color: '#e53e3e' },
    },
  })
  const mountEl = document.getElementById('claim-stripe-card-element')
  if (mountEl) {
    cardElement.mount(mountEl)
    cardElement.on('change', (e) => {
      paymentError.value = e.error?.message ?? ''
      cardReady.value = e.complete
    })
  }
}

async function payClaimFee() {
  if (
    !stripeInstance ||
    !cardElement ||
    !claimClientSecret.value ||
    !claimPassportId.value
  ) {
    paymentError.value = 'Card form not ready. Please try again.'
    return
  }
  paymentLoading.value = true
  paymentError.value = ''
  try {
    const { error, paymentIntent } = await stripeInstance.confirmCardPayment(
      claimClientSecret.value,
      { payment_method: { card: cardElement } },
    )
    if (error) {
      paymentError.value = error.message ?? 'Payment failed. Please try again.'
      return
    }
    if (paymentIntent?.status !== 'succeeded') {
      paymentError.value = 'Payment not completed. Please try again.'
      return
    }

    // Payment's confirmed — the passport stays PENDING_PAYMENT until
    // activatePassport() (called from issuePassport, once HM Land Registry
    // comes back VERIFIED) also sees KYC approved. Skip straight to the
    // HMLR check if this user already had approved KYC before this claim,
    // otherwise walk them through the Persona explainer.
    //
    // kycAlreadyVerified already told us this (it's the same
    // kycAlreadyVerifiedAtStart snapshot the backend took at start-
    // verification) with no network round-trip to fail. A live
    // getKycStatus() call used to be the only check here; if it threw (a
    // 401 right after the Stripe redirect, a dropped request, anything),
    // the catch below silently swallowed it and sent an already-verified
    // owner back through the Persona explainer for no reason (client bug
    // report, 2026-10-05). Trust the snapshot first; only fall back to a
    // live check when it said KYC wasn't done as of pricing, since it
    // could have completed in the few moments since (e.g. another tab).
    if (kycAlreadyVerified.value) {
      step.value = 'kyc-verified'
      return
    }
    try {
      const { getKycStatus } = useKyc()
      const r = await getKycStatus()
      if (r.status === 'approved') {
        step.value = 'kyc-verified'
        return
      }
    } catch (err) {
      console.error('[claim] getKycStatus check failed after payment', err)
    }
    step.value = 'kyc-explainer'
  } catch (e: any) {
    paymentError.value =
      e?.data?.message ||
      e?.message ||
      'Could not confirm payment. Please try again.'
  } finally {
    paymentLoading.value = false
  }
}

// ── Persona KYC: open hosted flow + poll until settled ──────────
const personaError = ref('')
const personaPolling = ref(false)
const personaInquiryId = ref<string | null>(null)
const personaCheckingNow = ref(false)
let personaAbort: AbortController | null = null

async function startPersonaKyc() {
  personaError.value = ''
  personaPolling.value = true
  const { startKyc } = useKyc()
  try {
    const start = await startKyc()
    if (start.alreadyVerified || start.status === 'approved') {
      step.value = 'kyc-verified'
      return
    }
    if (!start.hostedUrl) {
      personaError.value = 'Could not open the verification page.'
      personaPolling.value = false
      return
    }
    personaInquiryId.value = start.inquiryId
    // Open the hosted flow in a new tab. Persona handles ID upload,
    // liveness + AML inside their UI; we just wait for the result.
    const w = window.open(start.hostedUrl, '_blank', 'noopener')
    if (!w) {
      personaError.value =
        'Pop-ups blocked. Allow pop-ups for this site and try again.'
      personaPolling.value = false
      return
    }
    runPolling()
  } catch (e: any) {
    personaError.value =
      e?.data?.message || e?.message || 'Verification could not start.'
    personaPolling.value = false
  }
}

async function runPolling() {
  const { pollUntilSettled } = useKyc()
  personaError.value = ''
  personaPolling.value = true
  personaAbort?.abort()
  personaAbort = new AbortController()
  try {
    const finalStatus = await pollUntilSettled({
      intervalMs: 3000,
      maxAttempts: 100, // ≈ 5 minutes at 3s each
      signal: personaAbort.signal,
    })
    if (finalStatus === 'approved') {
      step.value = 'kyc-verified'
      personaError.value = ''
    } else if (finalStatus === 'declined' || finalStatus === 'failed') {
      personaError.value =
        'Identity verification failed. Please retry or contact support.'
    } else if (finalStatus === 'needs_review') {
      personaError.value =
        "Your details need a manual review. We'll email you when it's done."
    }
  } catch (e: any) {
    if (e?.message === 'timeout') {
      personaError.value =
        "We're still waiting for the verification result. If you've finished, tap \"Check now\"."
    } else if (e?.message !== 'Polling aborted') {
      personaError.value =
        e?.data?.message || e?.message || 'Could not check status.'
    }
  } finally {
    personaPolling.value = false
  }
}

// Manual "I'm done — check now" button. Hits /kyc/status once and acts on it.
async function checkPersonaNow() {
  if (personaCheckingNow.value) return
  personaCheckingNow.value = true
  personaError.value = ''
  try {
    const { getKycStatus } = useKyc()
    const r = await getKycStatus()
    if (r.status === 'approved') {
      personaAbort?.abort()
      step.value = 'kyc-verified'
    } else if (r.status === 'declined' || r.status === 'failed') {
      personaError.value =
        'Identity verification failed. Please retry or contact support.'
    } else if (r.status === 'needs_review') {
      personaError.value =
        "Your details need a manual review. We'll email you when it's done."
    } else if (r.status === 'pending') {
      personaError.value =
        "We can't see your result yet. Persona usually takes a few seconds. Try again in a moment."
    } else {
      personaError.value = "We haven't received a verification result yet."
    }
  } catch (e: any) {
    personaError.value = e?.data?.message || e?.message || 'Could not check status.'
  } finally {
    personaCheckingNow.value = false
  }
}

onBeforeUnmount(() => personaAbort?.abort())

// ── Liveness simulated delay ──────────────────────────────────
async function doLiveness() {
  livenessAnalysing.value = true
  await new Promise((r) => setTimeout(r, 1500))
  livenessAnalysing.value = false
  step.value = 'kyc-aml'
}

// ── LR searching animation → lr-found ─────────────────────────
watch(
  () => step.value,
  (s) => {
    if (s === 'lr-searching') runLrSearch()
  },
)
// Set by the real Business Gateway Online Owner Verification call below.
interface LrCheckResult {
  status: 'VERIFIED' | 'ADDITIONAL_INFO_NEEDED' | 'FAILED' | 'IN_PROGRESS'
  matchResult?: string
  titleNumber?: string
  historical?: boolean
  rejection?: { reason?: string; code?: string }
  acknowledgement?: { expectedResponseDateTime?: string }
}
const lrResult = ref<LrCheckResult | null>(null)
const lrErrorMessage = ref('')

// Launch-blocker fix (2026-11-30): a rejected check used to be retried by
// just re-running runLrSearch() with the exact same (often wrong)
// address baked in on the backend - the customer had no way to see or
// correct what was actually being sent. These are pre-filled with a
// best-effort client-side split of the same shape the backend uses, then
// shown as editable fields on the lr-failed screen; Retry now sends
// whatever is in here as overrides instead of silently resending.
//
// SECURITY (pre-launch 2026-11-30): forename/surname fields were REMOVED
// from this object entirely - they used to be editable here and sent as
// overrides, which would have let anyone who passed their own KYC claim
// a different owner's property just by typing a different name. The
// identity HMLR sees is now always the server-side Persona-verified one.
// postcode stays here for display only (read-only in the template) -
// never sent as an editable override.
const lrOverride = reactive({
  buildingNumber: '',
  buildingName: '',
  streetName: '',
  cityName: '',
  postcode: '',
})

// Mirrors the backend's splitAddressForHmlr (property.service.ts) closely
// enough to pre-fill a sensible starting point for the user to correct -
// it doesn't need to be perfect, just a reasonable default to edit from.
function splitAddressForEdit(addressLine1: string | null | undefined): {
  buildingNumber: string
  buildingName: string
  streetName: string
} {
  const v = (addressLine1 || '').trim()
  if (!v) return { buildingNumber: '', buildingName: '', streetName: '' }
  const commaIdx = v.lastIndexOf(',')
  let descriptor = ''
  let rest = v
  if (commaIdx !== -1) {
    descriptor = v.slice(0, commaIdx).trim()
    rest = v.slice(commaIdx + 1).trim()
  }
  const m = rest.match(/^(\d+[a-zA-Z]?(?:-\d+[a-zA-Z]?)?)\s+(.+)$/)
  if (m) {
    return { buildingNumber: m[1], buildingName: descriptor, streetName: m[2].trim() }
  }
  return descriptor
    ? { buildingNumber: '', buildingName: descriptor, streetName: rest }
    : { buildingNumber: '', buildingName: rest, streetName: '' }
}

function prefillLrOverride() {
  const split = splitAddressForEdit(selectedProperty.value?.addressLine1)
  lrOverride.buildingNumber ||= split.buildingNumber
  lrOverride.buildingName ||= split.buildingName
  lrOverride.streetName ||= split.streetName
  lrOverride.cityName ||= selectedProperty.value?.city || ''
  lrOverride.postcode ||= selectedProperty.value?.postcode || ''
}

async function runLrSearch() {
  lrStep.value = 0
  lrResult.value = null
  lrErrorMessage.value = ''
  const pId = selectedProperty.value?.id
  if (!pId) {
    lrErrorMessage.value = 'No property selected.'
    step.value = 'lr-failed'
    return
  }

  // Animate the first two pacing steps while the real call is in flight so
  // the user never sees an idle spinner.
  const animation = (async () => {
    await new Promise((r) => setTimeout(r, 700))
    if (step.value === 'lr-searching') lrStep.value = 1
    await new Promise((r) => setTimeout(r, 800))
    if (step.value === 'lr-searching') lrStep.value = 2
  })()

  // Real Business Gateway Online Owner Verification call.
  // Only non-empty fields are sent - on the very first attempt lrOverride
  // is still blank (only prefillLrOverride(), called on failure, fills
  // it), so this is a no-op then and the backend uses its own stored
  // data exactly as before. On a retry after the user has seen (and
  // possibly corrected) these fields, whatever's in them now goes
  // instead of the backend silently reusing the same values again.
  const overrideBody: Record<string, string> = {}
  if (lrOverride.buildingNumber.trim()) overrideBody.buildingNumberOverride = lrOverride.buildingNumber.trim()
  if (lrOverride.buildingName.trim()) overrideBody.buildingNameOverride = lrOverride.buildingName.trim()
  if (lrOverride.streetName.trim()) overrideBody.streetNameOverride = lrOverride.streetName.trim()
  if (lrOverride.cityName.trim()) overrideBody.cityNameOverride = lrOverride.cityName.trim()
  if (lrOverride.postcode.trim()) overrideBody.postcodeOverride = lrOverride.postcode.trim()

  let result: LrCheckResult
  try {
    result = await $fetch<LrCheckResult>(
      `${base}/property/${pId}/land-registry-check`,
      { method: 'POST', headers: authHeaders(), body: overrideBody },
    )
  } catch (e: any) {
    lrErrorMessage.value =
      e?.data?.message ||
      e?.message ||
      "We couldn't reach HM Land Registry. Please try again."
    step.value = 'lr-failed'
    return
  }

  await animation
  lrResult.value = result

  if (result.status === 'VERIFIED') {
    lrStep.value = 3
    await new Promise((r) => setTimeout(r, 500))
    if (step.value === 'lr-searching') step.value = 'lr-found'
    return
  }

  lrErrorMessage.value = describeLrFailure(result)
  prefillLrOverride()
  step.value = 'lr-failed'
}

function describeLrFailure(lr: LrCheckResult): string {
  if (lr.status === 'IN_PROGRESS') {
    const eta = lr.acknowledgement?.expectedResponseDateTime
    return (
      "HM Land Registry is currently out of service hours - we've queued " +
      'your ownership check' +
      (eta ? ` (expected back by ${eta})` : '') +
      '. Please try again shortly.'
    )
  }
  if (lr.status === 'ADDITIONAL_INFO_NEEDED') {
    if (lr.matchResult === 'MULTIPLE_MATCHES') {
      return (
        'HM Land Registry returned multiple possible titles for this ' +
        'address. Please contact support so we can confirm the right one.'
      )
    }
    if (lr.historical) {
      return (
        'HM Land Registry shows your name on this title historically, but ' +
        "you're no longer listed as the current owner. If you've recently " +
        "sold or transferred this property, that's expected."
      )
    }
    return (
      "We found a partial match against HM Land Registry but couldn't " +
      'fully confirm ownership. Double-check the name on your profile ' +
      'matches the name on the title deeds, then try again.'
    )
  }
  if (lr.status === 'FAILED') {
    if (lr.rejection?.code === 'bg.postcode.invalid') {
      return "HM Land Registry didn't accept the property postcode. Please correct it on the property and try again."
    }
    if (lr.rejection?.code === 'bg.properties.nopropertyfound') {
      return "HM Land Registry couldn't find a title at this address. Double-check the address details."
    }
    if (lr.rejection?.reason) {
      return `HM Land Registry rejected the check: ${lr.rejection.reason}`
    }
    if (lr.matchResult === 'NO_MATCHES') {
      return (
        "Your name doesn't match the registered owner of this property on " +
        'HM Land Registry. If this is wrong (e.g. you bought it recently ' +
        "and the register hasn't updated), please contact support."
      )
    }
    return 'HM Land Registry could not confirm your ownership of this property. Please contact support.'
  }
  return 'Ownership check did not succeed. Please try again.'
}

// ── Issue passport (complete-verification + claim) ────────────
// The passport was already created and paid for back in confirmProperty() /
// payClaimFee() above (payment runs BEFORE this point). This confirms HM
// Land Registry came back VERIFIED, sets the seller/landlord choice, then
// seeds the passport's sections. Does NOT call complete-verification —
// activatePassport() below already checks the OwnershipVerification row
// itself (status === 'VERIFIED'), so that endpoint isn't a gate here, just
// an optional points-award call the land-registry-check step already covers.
async function issuePassport() {
  issueError.value = ''
  if (lrResult.value?.status !== 'VERIFIED') {
    issueError.value =
      'Ownership has not been verified against HM Land Registry yet.'
    step.value = 'lr-failed'
    return
  }
  if (!claimPassportId.value) {
    issueError.value =
      'Something went wrong with your claim - please start again.'
    return
  }
  issueLoading.value = true
  try {
    // Gate on the user's passport-type pick (asked upfront via the
    // type-drawer, or re-confirmed here if it somehow wasn't set yet).
    if (!chosenPassportType.value) {
      issueLoading.value = false
      showTypeDrawer.value = true
      return
    }
    const { setPassportType, activatePassport } = usePassportClaim()
    await setPassportType(
      claimPassportId.value,
      chosenPassportType.value,
      chosenIsHmo.value,
    )
    await activatePassport(claimPassportId.value)
    const passportId = claimPassportId.value

    // Assigns (or reads) the founder number and emails the certificate in the
    // background, reusing the same endpoint the Certificate page itself calls.
    // Non-fatal: a failure here shouldn't block the claim that already
    // succeeded - just skip the celebration and go straight to the passport.
    try {
      const details = await $fetch<{
        founderNumberLabel: string
        passports: unknown[]
      }>('/api/certificate/me', {
        headers: authHeaders(),
        query: { passportId, format: 'json', email: '1' },
      })
      const { setPending: setPendingFounderCelebration } = useFounderCelebration()
      setPendingFounderCelebration({
        passportId,
        numberLabel: details.founderNumberLabel,
        certificatePath: `/certificate?passportId=${encodeURIComponent(passportId)}`,
        firstClaim: (details.passports?.length ?? 1) <= 1,
      })
    } catch (err) {
      console.error('[claim] founder certificate details fetch failed:', err)
    }

    // Where to send the user next?
    //
    //   - If a `?next=…` was passed (e.g. they entered the claim chain from
    //     "Publish to your street" or "Boost your score" on /homescore), honour
    //     it so the user lands back on that screen, now as a verified owner.
    //   - Otherwise fall through to the canonical passport view for the type
    //     of passport that was issued.
    //
    // Use replace() either way so the back button doesn't drop the user mid-KYC.
    const nextParam = (route.query?.next as string | undefined)?.trim()
    if (nextParam && nextParam.startsWith('/')) {
      router.replace(nextParam)
      return
    }
    if (chosenPassportType.value === 'landlord') {
      router.replace(`/passportview/landlord/${passportId}`)
    } else {
      router.replace(`/passportview/${passportId}`)
    }
  } catch (e: any) {
    const msg: string = e?.data?.message || e?.message || ''
    if (/tenure could not be resolved/i.test(msg)) {
      // Hard block from the backend: neither Land Registry nor a prior
      // self-declare has resolved this property's tenure yet. Surface the
      // mandatory self-declare gate right here instead of a generic error -
      // the user can't retry "Issue my Passport" until this is filled in
      // (see ctaDisabled/ctaLabel for the 'lr-found' step).
      tenureGateRequired.value = true
      issueError.value =
        "We need to know this property's tenure before we can issue your Passport. Select it below."
    } else {
      issueError.value = msg || 'Could not issue your Passport. Please try again.'
    }
  } finally {
    issueLoading.value = false
  }
}

// Saves the mandatory self-declared tenure (see tenureGateRequired above),
// then automatically retries issuing the passport - the user shouldn't
// have to click Issue a second time once they've just supplied the one
// thing that was blocking it.
async function submitTenureGate() {
  if (!tenureGateValue.value || !selectedProperty.value?.id) return
  savingTenureGate.value = true
  try {
    await $fetch(`${base}/property/${selectedProperty.value.id}/self-declare`, {
      method: 'POST',
      headers: authHeaders(),
      body: { tenure: tenureGateValue.value },
    })
    selectedProperty.value = {
      ...selectedProperty.value,
      tenure: tenureGateValue.value,
    }
    tenureGateRequired.value = false
    issueError.value = ''
    await issuePassport()
  } catch (e: any) {
    issueError.value =
      e?.data?.message || 'Could not save your tenure. Please try again.'
  } finally {
    savingTenureGate.value = false
  }
}
</script>

<style scoped>
.claim-root {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: #f3f2ef;
  padding-bottom: 0;
  color: #231d45;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont,
    'Segoe UI', Inter, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  /* `clip` keeps the sticky nav working. */
  overflow: clip;
  position: relative;
}

.cl-ambient,
.cl-mesh {
  display: none;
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

/* ── Desktop wizard canvas ────────────────────────────────────────── */
.claim-main {
  flex: 1 0 auto;
  padding-top: 40px;
  padding-bottom: 56px;
  display: flex;
  flex-direction: column;
}

/* Page header — title + progress span the full canvas width */
.claim-head {
  display: flex;
  align-items: center;
  gap: 16px;
  width: min(100%, 1040px);
  margin: 0 auto 26px;
}
.claim-head-text {
  min-width: 160px;
}
.claim-head-title {
  font-size: 20px;
  font-weight: 800;
  color: #231d45;
  letter-spacing: -0.01em;
}
.claim-head-sub {
  font-size: 12.5px;
  color: #6b6783;
  font-weight: 700;
  margin-top: 2px;
}
.claim-head-prog {
  flex: 1;
  height: 6px;
  background: rgba(219, 231, 245, 0.9);
  border-radius: 100px;
  overflow: hidden;
}
.claim-head-prog span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #00a19a, #4dd4ce);
  transition: width 0.35s ease;
}

/* Two-column layout: framed panel + reassurance rail */
.claim-layout {
  width: min(100%, 1040px);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 28px;
  align-items: start;
}
.claim-layout--full {
  width: min(100%, 640px);
  grid-template-columns: minmax(0, 1fr);
}
/* Steps without a side card: one centred column, header to match. */
.claim-layout--single {
  width: min(100%, 680px);
  grid-template-columns: minmax(0, 1fr);
}
.claim-head--single {
  width: min(100%, 680px);
}

.claim-panel {
  background: #fff;
  border: 1px solid rgba(174, 201, 231, 0.5);
  border-radius: 22px;
  padding: 32px 32px 26px;
  box-shadow:
    0 18px 44px rgba(17, 52, 88, 0.09),
    inset 0 1px 0 rgba(255, 255, 255, 0.96);
}

/* Reassurance rail */
.claim-aside {
  position: sticky;
  top: 90px;
}
.claim-aside-card {
  padding: 24px 22px;
  border: 1px solid rgba(231, 236, 242, 0.9);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 14px 34px rgba(17, 52, 88, 0.06);
}
.claim-aside-eyebrow {
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 16px;
}
.claim-aside-list {
  list-style: none;
  margin: 0 0 18px;
  padding: 0;
  display: grid;
  gap: 16px;
}
.claim-aside-list li {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
.claim-aside-ic {
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #f2faf8;
  display: grid;
  place-items: center;
  font-size: 17px;
}
.claim-aside-t {
  font-size: 13.5px;
  font-weight: 800;
  color: #231d45;
  margin-bottom: 2px;
}
.claim-aside-list p {
  margin: 0;
  font-size: 12.5px;
  color: #6b6783;
  line-height: 1.5;
}
.claim-aside-trust {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid #eef2f6;
}
.claim-aside-trust span {
  font-size: 11.5px;
  font-weight: 700;
  color: #4a5570;
  background: #f6fafd;
  border: 1px solid #e7ecf2;
  padding: 6px 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.claim-aside-trust span img {
  width: 16px;
  height: 16px;
  object-fit: contain;
}

/* ── "What happens next" (lr-found step) ─────────────── */
.claim-aside-next-t {
  font-size: 14.5px;
  font-weight: 800;
  color: #231d45;
  margin-bottom: 14px;
}

/* Inline CTA sits at the foot of the panel (no more mobile fixed bar) */
.cl-cta-inline {
  margin-top: 26px;
  padding-top: 22px;
  border-top: 1px solid #eef2f7;
}
.cl-cta-inline .cl-btn-brand {
  width: 100%;
}

/* ── Topbar ─────────────────────────────────────────── */
.cl-topbar {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(100%, 620px);
  margin: 0 auto;
  border: 1px solid rgba(187, 211, 235, 0.58);
  border-radius: 20px;
  background: rgba(249, 252, 255, 0.92);
  box-shadow:
    0 12px 28px rgba(17, 52, 88, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  padding: 14px 18px 8px;
  padding-top: calc(14px + env(safe-area-inset-top));
  gap: 8px;
}
.cl-back {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid #ececef;
  background: #fff;
  font-size: 22px;
  line-height: 1;
  color: #231d45;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.cl-back:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(35, 29, 69, 0.12);
}
.cl-top-text { flex: 1; text-align: center; }
.cl-top-title {
  font-size: 15px;
  font-weight: 800;
  color: #231d45;
  letter-spacing: -0.01em;
}
.cl-top-sub {
  font-size: 11px;
  color: #6b6783;
  font-weight: 700;
  margin-top: 2px;
}
.cl-spacer { width: 32px; }

.cl-prog-strip {
  width: min(100%, 620px);
  margin: 8px auto 0;
  border-radius: 100px;
  height: 4px;
  background: #ececef;
  overflow: hidden;
}
.cl-prog-strip span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #00a19a, #3dbda3);
  transition: width 0.35s ease;
}

/* ── Screen ─────────────────────────────────────────── */
.cl-screen {
  width: 100%;
  margin: 0;
  padding: 0;
  animation: cl-step-enter 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.cl-screen > * {
  animation: cl-rise-in 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.cl-screen > *:nth-child(1) { animation-delay: 0.03s; }
.cl-screen > *:nth-child(2) { animation-delay: 0.06s; }
.cl-screen > *:nth-child(3) { animation-delay: 0.09s; }
.cl-screen > *:nth-child(4) { animation-delay: 0.12s; }
.cl-screen > *:nth-child(5) { animation-delay: 0.15s; }
.cl-screen > *:nth-child(6) { animation-delay: 0.18s; }

@keyframes cl-step-enter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes cl-rise-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.cl-center-col {
  display: flex;
  flex-direction: column;
  /* stretch, not center: a centered flex column shrink-wraps every child
     (cards, button) to its own content width instead of filling the
     panel - on a narrow viewport that happens to look full-width by
     coincidence, but on a wider one the gap becomes visible either side
     of "What's involved" and the button. text-align still centers the
     actual text/icons within that full width. */
  align-items: stretch;
  text-align: center;
}
.cl-center-full {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 8px;
  text-align: center;
  min-height: 440px;
}

.cl-icon-square {
  width: 64px;
  height: 64px;
  background: #f2faf8;
  border: 1px solid #e5f4f2;
  border-radius: 20px;
  display: grid;
  place-items: center;
  margin: 0 auto 18px;
  font-size: 30px;
  box-shadow:
    0 10px 24px rgba(17, 52, 88, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
.cl-icon-square.cl-icon-lg {
  width: 72px;
  height: 72px;
  border-radius: 22px;
  font-size: 34px;
  margin-bottom: 20px;
}

.cl-h1 {
  font-size: 24px;
  font-weight: 800;
  color: #231d45;
  margin: 0 0 8px;
  letter-spacing: -0.02em;
}
.cl-h2 {
  font-size: 21px;
  font-weight: 800;
  color: #231d45;
  margin: 0 0 6px;
  letter-spacing: -0.02em;
}
.cl-body {
  font-size: 14px;
  color: #6b6783;
  line-height: 1.55;
  margin: 0 0 14px;
}
.cl-center { text-align: center; }
.cl-mb-xs { margin-bottom: 8px; }
.cl-mb-sm { margin-bottom: 14px; }
.cl-mb-md { margin-bottom: 18px; }
.cl-mb-lg { margin-bottom: 24px; }
.cl-w-full { width: 100%; }
.cl-text-l { text-align: left; }
.cl-edit-input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.875rem;
  color: #1e293b;
  background: #fff;
}
.cl-edit-input:focus { outline: none; border-color: #00a19a; }
.cl-edit-row { display: flex; gap: 10px; }
.cl-edit-readonly {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.875rem;
  color: #64748b;
  background: #f8fafc;
}
.cl-refund-link { color: #00726c; font-weight: 600; text-decoration: underline; }

/* ── Field ─────────────────────────────────────────── */
.cl-field-wrap { margin-bottom: 14px; }
.cl-field-label {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 6px;
}

/* ── Selected address card ─────────────────────────── */
.cl-sel-card {
  background: linear-gradient(170deg, #fbfdff 0%, #f6f9ff 100%);
  border: 1px solid rgba(174, 201, 231, 0.52);
  border-radius: 16px;
  padding: 12px 16px;
  margin-bottom: 14px;
  box-shadow:
    0 10px 24px rgba(17, 52, 88, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.cl-sel-card:hover {
  transform: translateY(-2px);
  box-shadow:
    0 14px 30px rgba(17, 52, 88, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
}
.cl-sel-eyebrow {
  font-size: 10px;
  font-weight: 700;
  color: #1f7a66;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}
.cl-sel-line1 {
  font-size: 15px;
  font-weight: 700;
  color: #231d45;
}
.cl-sel-line2 {
  font-size: 13px;
  color: #475569;
}
.cl-sel-change {
  font-size: 12px;
  color: #00a19a;
  font-weight: 700;
  cursor: pointer;
  margin-top: 8px;
}

/* ── Lock note ─────────────────────────────────────── */
.cl-lock-note {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: #f2faf8;
  border: 1px solid #e5f4f2;
  border-radius: 14px;
}
.cl-lock-ic { width: 22px; height: 22px; flex-shrink: 0; }
.cl-lock-ic img { width: 100%; height: 100%; object-fit: contain; }
.cl-lock-body {
  font-size: 12px;
  color: #475569;
  line-height: 1.5;
}
.cl-lock-body strong { color: #231d45; }

/* ── Confirm navy card ─────────────────────────────── */
.cl-navy-card {
  background: #fff;
  border: 1.5px solid #bfe6e1;
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 16px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 26px rgba(0, 161, 154, 0.1);
}
.cl-navy-glow {
  position: absolute;
  right: -20px;
  top: -20px;
  width: 100px;
  height: 100px;
  background: radial-gradient(circle, rgba(0, 161, 154, 0.14), transparent 70%);
  border-radius: 50%;
}
.cl-navy-img {
  position: absolute;
  right: 14px;
  top: 10px;
  width: 86px;
  height: 86px;
  object-fit: contain;
  filter: drop-shadow(0 10px 16px rgba(35, 29, 69, 0.16));
}
.cl-navy-eyebrow,
.cl-navy-addr1,
.cl-navy-addr2 {
  padding-right: 100px;
}
.cl-navy-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #9c98ad;
  margin-bottom: 6px;
  position: relative;
}
.cl-navy-addr1 {
  font-size: 18px;
  font-weight: 800;
  color: #231d45;
  margin-bottom: 4px;
  position: relative;
}
.cl-navy-addr2 {
  font-size: 13px;
  color: #6b6783;
  margin-bottom: 16px;
  position: relative;
}
.cl-tile-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  position: relative;
}
.cl-tile {
  background: #f4fbfa;
  border-radius: 10px;
  padding: 10px 12px;
}
.cl-tile-l {
  font-size: 10px;
  color: #9c98ad;
  margin-bottom: 3px;
}
.cl-tile-v {
  font-size: 13px;
  font-weight: 700;
  color: #231d45;
}
.cl-tile-select {
  font-size: 12px;
  font-weight: 700;
  color: #231d45;
  margin-top: 1px;
  border: 1.5px solid #00a19a;
  border-radius: 6px;
  padding: 3px 4px;
  background: #fff;
  max-width: 100%;
}
.cl-tile-select:disabled {
  opacity: 0.6;
}

/* ── Info pale ─────────────────────────────────────── */
.cl-info-pale {
  background: #f2faf8;
  border: 1px solid #e5f4f2;
  border-radius: 14px;
  padding: 13px 16px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.cl-info-ic { font-size: 20px; flex-shrink: 0; }
.cl-sec-ic {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  flex-shrink: 0;
  background: #e3f5f1;
  border: 1px solid #c7ebe5;
  color: #00857f;
  display: grid;
  place-items: center;
}
.cl-sec-ic svg { width: 20px; height: 20px; }
.cl-info-body {
  font-size: 13.5px;
  color: #3f5063;
  line-height: 1.55;
  font-weight: 500;
  letter-spacing: -0.005em;
}
.cl-info-body strong { color: #16233f; font-weight: 700; }

.cl-link-center {
  text-align: center;
  font-size: 12px;
  color: #00a19a;
  font-weight: 700;
  cursor: pointer;
  padding: 10px;
  transition: color 0.15s ease, transform 0.15s ease;
}
.cl-link-center:hover {
  color: #0f8f88;
  transform: translateY(-1px);
}

/* ── Card ──────────────────────────────────────────── */
.cl-card {
  background: #fff;
  border: 1px solid rgba(174, 201, 231, 0.52);
  border-radius: 18px;
  padding: 16px;
  box-shadow:
    0 10px 24px rgba(17, 52, 88, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.cl-card:hover {
  transform: translateY(-2px);
  box-shadow:
    0 14px 30px rgba(17, 52, 88, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
}
.cl-card-pale {
  background: linear-gradient(140deg, #f2faf8 0%, #edf8ff 100%);
  border: 1px solid #e5f4f2;
  border-radius: 14px;
  padding: 14px;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.cl-card-pale:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(17, 52, 88, 0.1);
}
.cl-eyebrow {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 10px;
}

/* Bold, normal-case card heading ("What the £X covers" / "Card details") -
   client reference design, 2026-10-06. Distinct from .cl-eyebrow, whose
   small uppercase grey label reads as a caption, not a heading. */
.cl-section-heading {
  font-size: 15px;
  font-weight: 800;
  color: #231d45;
  letter-spacing: -0.1px;
}

.cl-row-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.cl-gap-sm { gap: 11px; }

.cl-step-row {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 11px 14px;
  border: 1px solid rgba(35, 29, 69, 0.08);
  border-radius: 14px;
}
.cl-step-ic {
  width: 52px;
  height: 52px;
  background: #f2faf8;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 19px;
  flex-shrink: 0;
}
.cl-step-t {
  font-size: 13.5px;
  font-weight: 700;
  color: #231d45;
}
.cl-step-s {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 1px;
}

.cl-pale-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.cl-pale-ic {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.cl-pale-ic-sm { font-size: 18px; flex-shrink: 0; }
.cl-pale-t {
  font-size: 13.5px;
  font-weight: 700;
  color: #231d45;
  margin-bottom: 3px;
}
.cl-pale-s {
  font-size: 12px;
  color: #475569;
  line-height: 1.5;
}

/* ── KYC ID upload slots ───────────────────────────── */
.cl-slot-label {
  font-size: 12px;
  font-weight: 700;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  margin-bottom: 8px;
}
.cl-slot {
  height: 120px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  margin-bottom: 14px;
  position: relative;
  overflow: hidden;
  transition: border-color 0.2s, background 0.2s;
}
.cl-slot-front {
  border: 2px dashed #cff4f2;
  background: #f1f9f4;
}
.cl-slot-back {
  border: 2px dashed #e5e7eb;
  background: #f8fafc;
}
.cl-slot-filled {
  border: 2px solid #00a19a !important;
  background: #fff !important;
}
.cl-slot-ic { font-size: 32px; }
.cl-slot-ic-muted { opacity: 0.4; }
.cl-slot-text {
  font-size: 13px;
  font-weight: 600;
  color: #1f7a66;
}
.cl-slot-text-muted { color: #94a3b8; }
.cl-slot-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cl-slot-check {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 26px;
  height: 26px;
  background: #00a19a;
  color: #fff;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 14px;
  font-weight: 800;
  box-shadow: 0 2px 6px rgba(16, 185, 129, 0.4);
}

.cl-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.cl-pill {
  background: #f1f5f9;
  color: #475569;
  font-size: 11.5px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.cl-pill-good {
  background: #dcfce7;
  color: #15803d;
  font-size: 11.5px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
}

/* ── Liveness ─────────────────────────────────────── */
.cl-live-wrap {
  position: relative;
  width: 160px;
  height: 160px;
  margin: 0 auto 24px;
}
.cl-live-svg {
  position: absolute;
  inset: 0;
}
.cl-live-ring {
  transform: rotate(-90deg);
  transform-origin: 80px 80px;
  animation: clLiveRing 2s ease-in-out infinite alternate;
}
@keyframes clLiveRing {
  from { stroke-dashoffset: 464; }
  to { stroke-dashoffset: 116; }
}
.cl-live-inner {
  position: absolute;
  inset: 12px;
  background: #f1f9f4;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 60px;
}

.cl-num-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: #231d45;
}
.cl-num {
  width: 26px;
  height: 26px;
  background: #00a19a;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

/* ── AML ─────────────────────────────────────────── */
.cl-aml-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.cl-aml-label {
  font-size: 13px;
  color: #231d45;
  font-weight: 600;
}

/* ── KYC Verified ─────────────────────────────────── */
.cl-big-check {
  width: 90px;
  height: 90px;
  background: linear-gradient(135deg, #1f7a66, #00a19a);
  border-radius: 50%;
  display: grid;
  place-items: center;
  margin-bottom: 24px;
  box-shadow: 0 12px 36px rgba(0, 161, 154, 0.35);
}
.cl-pill-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
  margin-bottom: 28px;
}

/* ── LR searching ─────────────────────────────────── */
.cl-lr-pulse-wrap {
  position: relative;
  width: 100px;
  height: 100px;
  margin-bottom: 28px;
}
.cl-lr-pulse {
  position: absolute;
  inset: 0;
  background: #f1f9f4;
  border-radius: 50%;
  animation: clLrPulse 1.5s ease-out infinite;
}
@keyframes clLrPulse {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.5); opacity: 0; }
}
.cl-lr-inner {
  position: absolute;
  inset: 16px;
  background: #00a19a;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 28px;
}
.cl-lr-steps {
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}
.cl-lr-step {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  color: #94a3b8;
  transition: color 0.3s;
}
.cl-lr-step-done {
  color: #231d45;
  font-weight: 600;
}
.cl-lr-dot {
  width: 22px;
  height: 22px;
  background: #e5e7eb;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  transition: background 0.3s;
}
.cl-lr-step-done .cl-lr-dot {
  background: #00a19a;
}

/* ── LR Found ─────────────────────────────────────── */
.cl-lrf-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #1f7a66, #00a19a);
  border-radius: 16px;
  margin-bottom: 18px;
  color: #fff;
  box-shadow: 0 12px 28px rgba(0, 161, 154, 0.28);
}
.cl-lrf-banner-ic {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 20px;
  flex-shrink: 0;
}
.cl-lrf-banner-t {
  font-size: 14px;
  font-weight: 700;
}
.cl-lrf-banner-s {
  font-size: 12px;
  opacity: 0.85;
  margin-top: 2px;
}
.cl-lrf-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.cl-lrf-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13.5px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eef2f7;
}
.cl-lrf-row-last { border-bottom: none; padding-bottom: 0; }
.cl-lrf-l { color: #94a3b8; }
.cl-lrf-l--bold { font-weight: 800; color: #231d45; }
.cl-lrf-v { font-weight: 700; color: #231d45; text-align: right; overflow-wrap: break-word; }
.cl-lrf-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cl-lrf-actions > button {
  flex: 1 1 140px;
  width: auto;
}
.cl-btn-ghost {
  padding: 14px 18px;
  border: 1px solid #d8e3ee;
  border-radius: 14px;
  background: #fff;
  color: #231d45;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.cl-btn-ghost:hover {
  border-color: #bfd1e4;
  background: #f8fbff;
}
.cl-lrf-v-good { color: #15803d; }
.cl-big-tick {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.cl-big-tick img { width: 46px; height: 46px; object-fit: contain; }

/* ── Errors ──────────────────────────────────────── */
.cl-err-banner {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 12px 14px;
  border-radius: 12px;
  font-size: 13px;
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.cl-err-retry {
  background: #b91c1c;
  color: #fff;
  border: none;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, filter 0.15s ease;
}
.cl-err-retry:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}
.cl-err-link {
  background: #00a19a;
  color: #fff;
  text-decoration: none;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}
.cl-err-link:hover {
  background: #00a19a;
}

/* ── Bottom CTA bar ──────────────────────────────── */
.cl-cta-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: rgba(249, 252, 255, 0.92);
  border-top: 1px solid rgba(174, 201, 231, 0.45);
  backdrop-filter: blur(8px);
  z-index: 30;
}
.cl-btn-brand {
  width: min(100%, 620px);
  padding: 14px 18px;
  background: linear-gradient(135deg, #00a19a 0%, #00b6ae 60%, #0f8f88 100%);
  color: #fff;
  border: none;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 8px 22px rgba(0, 161, 154, 0.3);
  transition: opacity 0.15s, filter 0.15s, transform 0.15s;
}
.cl-btn-brand:hover:not(:disabled) {
  filter: brightness(1.04);
  transform: translateY(-1px);
}
.cl-btn-brand:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.cl-btn-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: cl-spin 0.7s linear infinite;
}
@keyframes cl-spin { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .cl-screen,
  .cl-screen > *,
  .cl-card,
  .cl-card-pale,
  .cl-sel-card,
  .cl-link-center,
  .cl-err-retry,
  .cl-btn-brand {
    animation: none !important;
    transition: none !important;
    transform: none !important;
  }
}

@media (max-width: 980px) {
  .claim-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }

  .claim-aside {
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
}

@media (max-width: 700px) {
  .claim-head {
    flex-wrap: wrap;
  }

  .claim-head-prog {
    flex-basis: 100%;
  }

  .claim-panel {
    padding: 22px 16px 20px;
    border-radius: 18px;
  }

  .cl-h1 {
    font-size: 22px;
  }

  .cl-h2 {
    font-size: 19px;
  }

  .cl-btn-brand {
    width: 100%;
  }
}

/* Small phones: brand, BETA tag and Exit no longer fit on one row, and
   the house art beside the address eats half the card. */
@media (max-width: 460px) {
  .hsw-shell {
    width: calc(100% - 24px);
  }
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
  .claim-main {
    padding-top: 24px;
  }
  .claim-head {
    gap: 12px;
    margin-bottom: 18px;
  }
  .claim-head-text {
    min-width: 0;
    flex: 1;
  }
  .claim-panel {
    padding: 20px 14px 18px;
  }
  .cl-navy-card {
    padding: 16px 14px;
  }
  .cl-navy-img {
    width: 60px;
    height: 60px;
    right: 10px;
  }
  .cl-navy-eyebrow,
  .cl-navy-addr1,
  .cl-navy-addr2 {
    padding-right: 66px;
  }
  .cl-navy-addr1 {
    font-size: 16px;
  }
  .cl-owned {
    gap: 12px;
  }
  .cl-owned-illus {
    width: 60px;
    height: 60px;
  }
  .cl-owned-t {
    font-size: 1.15rem;
  }
  .cl-lrf-row {
    gap: 8px;
  }
  .cl-lrf-rowhead {
    flex-shrink: 0;
    gap: 6px;
  }
  .cl-lrf-v {
    min-width: 0;
  }
}

/* Very narrow: value goes under its label instead of squeezing beside it. */
@media (max-width: 360px) {
  .cl-lrf-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  .cl-lrf-v {
    text-align: left;
  }
  .cl-lrf-rowhead + .cl-lrf-v {
    padding-left: 34px;
  }
  .cl-hero-img {
    width: 120px;
    height: 120px;
  }
}

/* ── Big screens (>1366px) ────────────────────────────────────────
   The 1366px laptop layout is the design; wider monitors show that same
   layout scaled up (--wide-zoom = width / 1366, set in nuxt.config.ts).
   ClaimPassportTypeDrawer is teleported, so it zooms its own box. */
@media (min-width: 1367px) {
  .hsw-nav-inner,
  main.hsw-shell {
    zoom: var(--wide-zoom, 1);
  }
}

/* ── Build-folder illustrated icons (replace emoji placeholders) ──── */
.cl-icon-square img { width: 40px; height: 40px; object-fit: contain; }
.cl-icon-square.cl-icon-lg img { width: 46px; height: 46px; }
.cl-step-ic img { width: 36px; height: 36px; object-fit: contain; }
.cl-slot-ic img { width: 44px; height: 44px; object-fit: contain; }
.cl-slot-ic-muted img { opacity: 0.5; }
.cl-pill img { width: 15px; height: 15px; object-fit: contain; }
.cl-pale-ic img { width: 36px; height: 36px; object-fit: contain; }
.claim-aside-ic img { width: 34px; height: 34px; object-fit: contain; }

/* Identity-verified hero illustration (standalone, with its own sparkles) */
.cl-hero-img {
  width: 148px;
  height: 148px;
  object-fit: contain;
  margin-bottom: 18px;
}
.cl-lrf-banner-ic img { width: 28px; height: 28px; object-fit: contain; }

/* Land Registry title-data: header bank icon + per-row line icons */
.cl-lrf-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
.cl-lrf-head-ic {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  flex-shrink: 0;
  background: #f1f9f4;
  display: grid;
  place-items: center;
}
.cl-lrf-head-ic img { width: 18px; height: 18px; object-fit: contain; }
.cl-lrf-rowhead {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.cl-lrf-row-ic {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
}
.cl-lrf-row-ic img {
  width: 26px;
  height: 26px;
  object-fit: contain;
}
.cl-fee-term {
  font-weight: 800;
  color: #00857f;
  background: rgba(0, 161, 154, 0.1);
  padding: 1px 6px;
  border-radius: 6px;
  white-space: nowrap;
}
.cl-owned {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 4px 0 24px;
}
.cl-owned-illus {
  width: 84px;
  height: 84px;
  object-fit: contain;
  flex-shrink: 0;
  filter: drop-shadow(0 8px 16px rgba(0, 110, 104, 0.18));
}
.cl-owned-t {
  font-size: 1.35rem;
  font-weight: 800;
  color: #231d45;
  letter-spacing: -0.3px;
}
.cl-mt-sm {
  margin-top: 14px;
}
.cl-fee-info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.cl-fee-info-ic {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  color: #00857f;
  display: grid;
  place-items: center;
}
.cl-fee-info-ic svg {
  width: 17px;
  height: 17px;
}
.cl-fee-reassurance {
  margin: 10px 0 0;
  font-size: 12px;
  color: #94a3b8;
}
.cl-owned-s {
  font-size: 0.875rem;
  color: #75757c;
  font-weight: 500;
  margin-top: 3px;
}
.cl-stripe-box {
  background: #fff;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  padding: 14px 16px;
  transition: border-color 0.2s;
}
.cl-stripe-box:focus-within {
  border-color: #00a19a;
}
</style>
