<template>
  <div class="ppv-root">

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
          <button
            class="hsw-tour"
            type="button"
            title="Take a quick tour"
            aria-label="Take a quick tour"
            @click="openTour"
          >
            ?
          </button>
          <button class="hsw-back" type="button" :aria-label="ppBack.label" @click="ppBack.go">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            {{ ppBack.label }}
          </button>
        </div>
      </div>
    </header>

    <main class="hsw-shell ppv-main">
      <!-- Page head — kicker + title + lede, role switch on the right -->
      <div class="ppv-head">
        <div class="ppv-head-text">
          <p class="ppv-kicker">Property Passport</p>
          <h1>Your Passport</h1>
          <p class="ppv-lede">
            Manage, publish and share your property information, with
            every answer ready before anyone asks.
          </p>
        </div>
        <div class="ppv-role-switch">
          <SegmentedSwitch
            v-model="selectedRole"
            :options="roleOptions"
            @update:modelValue="onRoleSwitch"
          />
        </div>
      </div>

    <div class="passport-content">
      <!-- ── Passport hero — book · details · progress ── -->
      <div class="pp-hero">
        <div class="pp-hero-book">
          <PassportCard
            :line1="passportAddress.line1"
            :line2="passportAddress.line2"
            :type="passportType"
          />
        </div>

        <div class="pp-hero-main">
          <div class="pp-hero-eyebrow">Property Passport · Live Record</div>
          <div class="pp-hero-addr-row">
            <div class="pp-hero-addr-text">
              <!-- The switcher belongs to the address line, not the two-line
                   block — centring it on both lines pushed it below the title. -->
              <div class="pp-hero-addr-l1-row">
                <div class="pp-hero-addr-l1">{{ passportAddress.line1 }}</div>
                <button
                  class="pp-hero-switch"
                  aria-label="Switch property"
                  title="Switch property"
                  @click="showPropertiesModal = true"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </div>
              <div class="pp-hero-addr-l2">{{ heroSubline }}</div>
            </div>
          </div>

          <div class="pp-hero-stats">
            <div class="pp-hero-stat">
              <div class="pp-hero-stat-val">{{ heroHsScore }}</div>
              <!-- heroHsScore is the property's HomeScore, not reward points
                   (those are per-task, see getStepPoints). It was labelled
                   "Points", which made the hero state something untrue. -->
              <div class="pp-hero-stat-lbl">HomeScore</div>
            </div>
            <div class="pp-hero-stat">
              <div class="pp-hero-stat-val">{{ heroDocsCount }}</div>
              <div class="pp-hero-stat-lbl">Documents</div>
            </div>
            <div class="pp-hero-stat">
              <div class="pp-hero-stat-val">{{ heroSectionsLabel }}</div>
              <div class="pp-hero-stat-lbl">Sections</div>
            </div>
          </div>

          <!-- Passport progress — the walking-man bar the landlord passport
               and the reference build both use. Replaces the donut that used
               to sit in a third hero column showing the same percentage. -->
          <div class="pp-hero-dash">
            <div class="pp-hero-dash-row">
              <span class="pp-hero-dash-label">Passport progress</span>
              <span class="pp-hero-dash-pct">{{ overallProgress }}%</span>
            </div>
            <div class="pp-hero-dash-bar">
              <div class="pp-hero-dash-fill" :style="{ width: safeProgress + '%' }">
                <OPIcon name="progressMan" class="pp-hero-dash-man" />
              </div>
            </div>
            <!-- "Issued" is the first stage of this passport's own timeline
                 (Issued → Matched → Published → …), so it is true from the
                 moment the passport exists, published or not. -->
            <div class="pp-hero-dash-issued">
              <span class="pp-hero-dash-dot" />
              Passport issued
            </div>
          </div>

          <!-- ── Collaborators + Manage visibility, side by side in the
               hero (client History handoff, 2026-09-25) — replaces the
               separate collaborators strip that used to sit below the hero
               and the old bare "Publish Passport" button. Underlying
               mechanism (togglePublish/PublishPassportDrawer) is unchanged;
               only the framing/copy moved to match "Manage visibility". ── -->
          <div class="pp-hero-actions">
            <button
              class="pp-hero-btn pp-hero-btn--ghost"
              @click="openCollaboratorModal"
            >
              <OPIcon name="matchToBuyers" class="pp-hero-btn-ic" />
              {{ collaborators.length }} {{ collaborators.length === 1 ? 'collaborator' : 'collaborators' }}
            </button>
            <button
              class="pp-hero-btn pp-hero-btn--primary"
              :class="{ 'is-loading': publishLoading }"
              :disabled="publishLoading"
              @click="onPublishClick"
            >
              <OPIcon name="publishPassport" class="pp-hero-btn-ic" />
              Manage visibility
              <span class="pp-hero-btn-badge">{{ isPublished ? 'Public' : 'Private' }}</span>
            </button>
            <button
              class="pp-hero-btn pp-hero-btn--ghost"
              @click="setTab('buyers')"
            >
              <OPIcon name="matchToBuyers" class="pp-hero-btn-ic" />
              Match to buyers
              <span v-if="matchedBuyers.length" class="pp-hero-btn-badge">{{
                matchedBuyers.length
              }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- ── Publish-readiness band ──────────────────────────────────
           Deliberately separate from the progress bar in the hero:
           that bar tracks the whole passport, this tracks only the
           disclosures a buyer pays to unlock, so it can reach 100% well
           before the passport itself is fully filled in. ── -->
      <button
        v-if="readiness && !readiness.canPublish"
        type="button"
        class="pp-ready"
        @click="openReadinessChecklist"
      >
        <span class="pp-ready-ic"><Icon name="i-lucide-rocket" /></span>
        <span class="pp-ready-body">
          <span class="pp-ready-head">
            <span class="pp-ready-label">Ready to publish</span>
            <span class="pp-ready-pct">{{ readiness.readinessPct }}%</span>
          </span>
          <span class="pp-ready-bar">
            <span
              class="pp-ready-fill"
              :style="{ width: readiness.readinessPct + '%' }"
            />
          </span>
          <span class="pp-ready-note">
            {{ readiness.missingBlockers.length }}
            required
            {{ readiness.missingBlockers.length === 1 ? 'question' : 'questions' }}
            left before you can publish. Click to see them
          </span>
        </span>
        <span class="pp-ready-chev">
          <Icon name="i-lucide-chevron-right" />
        </span>
      </button>

      <!-- ── UMU AI assistant entry. Answers given there land in these
           same sections, so the seller can use either route. ── -->
      <AgentEntryCard
        v-if="passportType === 'SELLER'"
        :sections="umuSections"
        :current-key="umuPickUpKey"
        @talk="openAssistant"
        @talk-section="openAssistantOn"
        @upload="openVaultFromCard"
        @manual="answerManually"
      />

      <!-- ── Tabs row: sections/street/buyers + list/map ── -->
      <div class="pp-tabs-row">
      <div class="pp-subtabs">
        <button
          :class="['pp-subtab', activeTab === 'sections' ? 'active' : '']"
          @click="setTab('sections')"
        >
          <OPIcon name="tabSections" class="pp-subtab-ic" />
          Sections
        </button>
        <button
          :class="['pp-subtab', activeTab === 'street' ? 'active' : '']"
          @click="setTab('street')"
        >
          <OPIcon name="tabStreet" class="pp-subtab-ic" />
          Street
        </button>
        <button
          :class="['pp-subtab', activeTab === 'buyers' ? 'active' : '']"
          @click="setTab('buyers')"
        >
          <OPIcon name="tabBuyers" class="pp-subtab-ic" />
          Buyers
          <span v-if="matchedBuyers.length" class="pp-subtab-badge">{{
            matchedBuyers.length
          }}</span>
        </button>
        <button
          :class="['pp-subtab', activeTab === 'vault' ? 'active' : '']"
          @click="setTab('vault')"
        >
          <OPIcon name="tabVault" class="pp-subtab-ic" />
          Vault
          <span v-if="vaultStoredCount" class="pp-subtab-badge">{{ vaultStoredCount }}</span>
        </button>
        <button
          :class="['pp-subtab', activeTab === 'history' ? 'active' : '']"
          @click="setTab('history')"
        >
          <OPIcon name="tabTimeline" class="pp-subtab-ic" />
          History
          <span v-if="historyCount" class="pp-subtab-badge">{{ historyCount }}</span>
        </button>
      </div>

        <div v-if="activeTab === 'sections'" class="view-toggle">
          <SegmentedSwitch v-model="viewMode" :options="viewOptions" />
        </div>
      </div>

      <!-- Sections tab -->
      <div v-if="activeTab === 'sections'">
        <!-- Pick up where you left off — works for both list and map view -->
        <button
          v-if="resumeTarget"
          class="pp-resume-cta"
          @click="goToResume"
        >
          <span class="pp-resume-ic"
            ><OPIcon name="resumeLeftOff" class="pp-resume-ic-img"
          /></span>
          <span class="pp-resume-text">
            <span class="pp-resume-title">Pick up where you left off</span>
            <span class="pp-resume-sub">{{ resumeSubtitle }}</span>
          </span>
          <span class="pp-resume-continue">Continue →</span>
        </button>

        <!-- Section list header -->
        <div v-if="viewMode === 'list'" class="pp-sec-header">
          <div class="pp-sec-head-text">
            <div class="pp-sec-kicker">
              {{ steps.length }} Verified Sections
            </div>
            <h2 class="pp-sec-title">Build your record, section by section</h2>
          </div>
          <span class="pp-sec-complete">
            {{ completeSectionCount }} of {{ steps.length }} complete
          </span>
        </div>

        <div v-if="viewMode === 'list'" class="steps-list">
          <div
            v-if="steps.some((s) => s.key === 'searches' || s.key === 'surveys')"
            class="pp-my-orders-link"
          >
            <button type="button" @click="router.push('/service-orders/my')">My searches &amp; surveys requests →</button>
          </div>
          <div
            v-for="step in steps"
            :key="step.id"
            class="step-card"
            :class="{ 'step-card--done': step.progress >= 100 }"
            :data-tour-section="step.id"
            @click="navigateToStep(step.id)"
          >
            <div class="step-card-top">
              <div class="step-icon-container">
                <div class="step-icon-bg">
                  <OPIcon :name="step.key" class="step-icon-img" />
                </div>
              </div>
              <button class="step-arrow">
                <OPIcon name="caretRight" class="step-arrow-ic" />
              </button>
            </div>
            <div class="step-info">
              <h3 class="step-title">{{ toSmartTitleCase(step.title) }}</h3>
              <p class="step-points">
                {{ getStepPoints(step) }} points earned so far
              </p>
              <div class="step-counts">
                <span class="step-count-pill step-count-docs">
                  <Icon name="i-lucide-paperclip" />
                  {{ getStepDocs(step).done }}/{{ getStepDocs(step).total }}
                  docs
                </span>
                <span class="step-count-pill step-count-q">
                  <Icon name="i-lucide-circle-help" />
                  {{ getStepQuestions(step).done }}/{{
                    getStepQuestions(step).total
                  }}
                  questions
                </span>
              </div>
              <div
                v-if="getStepExpiringDoc(step)"
                class="step-expiry"
                @click.stop="navigateToStep(step.id)"
              >
                <Icon name="i-lucide-triangle-alert" />
                {{ getStepExpiringDoc(step).label }}
              </div>
              <div class="step-progress">
                <div class="progress-bar small">
                  <div
                    class="progress-fill"
                    :style="{ width: step.progress + '%' }"
                  ></div>
                </div>
                <span class="progress-percentage">{{ step.progress }}%</span>
              </div>
            </div>
          </div>
        </div>

        <PassportMapView v-else />
      </div>

      <!-- Street tab -->
      <div v-if="activeTab === 'street'" class="pp-tab-content">
        <p class="pp-vm-header">
          See who else on your street has started a Property Passport.
        </p>

        <div v-if="streetProperties.length" class="pp-street-list">
          <div
            v-for="sp in streetProperties"
            :key="sp.id"
            class="pp-street-row"
            :class="{
              'is-published': sp.isPublished,
              'is-started': !sp.isPublished && sp.hasPassport,
              'is-none': !sp.isPublished && !sp.hasPassport,
            }"
            @click="navigateToProperty(sp.id)"
          >
            <div class="pp-street-icon"><img src="/homescore-icon/house.png" alt="" loading="lazy" /></div>
            <div class="pp-street-body">
              <div class="pp-street-addr">{{ sp.addressLine1 }}</div>
              <div class="pp-street-meta">
                <span v-if="sp.propertyType" class="pp-street-type">{{
                  sp.propertyType
                }}</span>
                <span
                  v-if="sp.epcRating"
                  class="pp-street-epc"
                  :style="{ background: epcColor(sp.epcRating) }"
                  >EPC {{ sp.epcRating }}</span
                >
              </div>
            </div>
            <span v-if="sp.isPublished" class="pp-street-badge published"
              ><span class="pp-street-dot" />Published</span
            >
            <span v-else-if="sp.hasPassport" class="pp-street-badge started"
              ><span class="pp-street-dot" />In progress</span
            >
            <span v-else class="pp-street-badge none"
              ><span class="pp-street-dot" />Not started</span
            >
            <svg
              class="pp-street-chev"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </div>
        <div v-else class="pp-empty">
          <div style="font-size: 32px; margin-bottom: 8px">🏘</div>
          <p>No other properties found on this street yet.</p>
        </div>

        <div v-if="streetStats" class="pp-street-stats">
          <div class="pp-stats-head">
            <span class="pp-stats-pin">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 21s-7-5.686-7-11a7 7 0 0 1 14 0c0 5.314-7 11-7 11z" />
                <circle cx="12" cy="10" r="2.6" />
              </svg>
            </span>
            <div>
              <div class="pp-stats-title">Street Overview</div>
              <div class="pp-stats-sub">{{ passportAddress.line2 }}</div>
            </div>
          </div>
          <div class="pp-stats-grid">
            <div class="pp-stat brand">
              <div class="pp-stat-val">{{ streetStats.published }}</div>
              <div class="pp-stat-lbl">Passports published</div>
            </div>
            <div class="pp-stat green">
              <div class="pp-stat-val">{{ streetStats.notStarted }}</div>
              <div class="pp-stat-lbl">Not yet started</div>
            </div>
            <div v-if="streetStats.avgEpc" class="pp-stat amber">
              <div class="pp-stat-val">{{ streetStats.avgEpc }}</div>
              <div class="pp-stat-lbl">Average EPC rating</div>
            </div>
            <div v-if="streetStats.avgPrice" class="pp-stat grey">
              <div class="pp-stat-val">
                £{{ Math.round(streetStats.avgPrice / 1000) }}k
              </div>
              <div class="pp-stat-lbl">Avg. estimated value</div>
            </div>
          </div>
          <div class="pp-street-tip">
            <span class="pp-street-tip-ic"><Icon name="i-lucide-lightbulb" /></span>
            <span
              ><strong>You're ahead of your street.</strong> Sellers with a
              passport typically accept offers
              <strong>18 days faster</strong>.</span
            >
          </div>
        </div>
        <div style="height: 80px" />
      </div>

      <!-- Buyers tab -->
      <div v-if="activeTab === 'buyers'" class="pp-tab-content">
        <!-- Hero -->
        <div class="pp-buyers-head">
          <div class="pp-buyers-head-text">
            <div class="pp-buyers-eyebrow">
              <span class="pp-buyers-eyebrow-ic">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.8 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" /></svg>
              </span>
              MATCHED BUYERS
            </div>
            <h2 class="pp-buyers-title">Buyers are already waiting for this home.</h2>
            <p class="pp-buyers-lede">
              As your Passport fills out, we match it to verified buyers. Reach
              out privately and gauge interest first, then publish when you're
              ready to go public.
            </p>
          </div>
          <img
            src="/passport-seller-and-buyer-icon/house-person.png"
            alt=""
            class="pp-buyers-illustration"
            loading="lazy"
          />
        </div>

        <!-- Hint -->
        <div class="pp-buyers-hint">
          <span class="pp-buyers-hint-ic" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" />
            </svg>
          </span>
          <span><b>Tap any buyer</b> to see how well they match your property.</span>
        </div>

        <div v-if="matchedBuyers.length" class="pp-buyer-list">
          <div
            v-for="buyer in matchedBuyers"
            :key="buyer.name"
            class="pp-buyer-card"
            role="button"
            tabindex="0"
            @click="onBuyerSelect(buyer)"
            @keydown.enter="onBuyerSelect(buyer)"
            @keydown.space.prevent="onBuyerSelect(buyer)"
          >
            <div class="pp-buyer-avatar">{{ buyerInitial(buyer.name) }}</div>
            <div class="pp-buyer-info">
              <div class="pp-buyer-name">{{ buyer.name }}</div>
              <div class="pp-buyer-criteria">
                {{ buyer.area }} · {{ buyer.budget }} · {{ buyer.timeline }}
              </div>
              <span class="pp-buyer-pill" :class="matchPillClass(buyer.matchScore)">
                {{ matchLabel(buyer.matchScore) }}
                <svg v-if="buyer.matchScore >= 55" viewBox="0 0 24 24" fill="currentColor" class="pp-buyer-star">
                  <path d="M12 2l2.9 6.6 7.1.6-5.4 4.8 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" />
                </svg>
              </span>
            </div>
            <div class="pp-buyer-gauge">
              <svg viewBox="0 0 80 80">
                <circle class="pp-mg-track" cx="40" cy="40" r="32" stroke-width="6" fill="none" />
                <circle
                  class="pp-mg-fill"
                  cx="40" cy="40" r="32"
                  :stroke="matchStrokeColor(buyer.matchScore)"
                  stroke-width="6" fill="none"
                  stroke-dasharray="201.06"
                  :stroke-dashoffset="201.06 - (buyer.matchScore / 100) * 201.06"
                  stroke-linecap="round" transform="rotate(-90 40 40)"
                />
              </svg>
              <div class="pp-buyer-gauge-num">{{ buyer.matchScore }}<small>%</small></div>
            </div>
            <svg class="pp-buyer-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </div>
        <div v-else class="pp-empty">
          <div class="pp-empty-ic"><Icon name="i-lucide-users" /></div>
          <p>
            {{
              propertyId
                ? 'Loading matched buyers…'
                : 'Property not linked, so no buyer data is available.'
            }}
          </p>
        </div>
        <div style="height: 80px" />
      </div>

      <!-- Vault tab — documents with per-document access levels -->
      <!-- Vault tab — rebuilt to match the mobile app's model (client
           decision, 2026-12-01): a Vault drill-down (Property documents /
           My private documents / Home records / Shared with me) plus a
           per-SECTION Public/Private toggle, replacing the old flat
           per-document accessLevel list that was visible here. The
           underlying per-document fetch (vaultHomeRecords/vaultPersonalDocs
           /loadVault, below) is KEPT and still runs - PublishPassportDrawer
           still needs it for publishedDocuments - it's just no longer what
           renders in this tab. See pages/vault/ and composables/useVault.ts
           (ported from umu-mobile-webapp). -->
      <div v-if="activeTab === 'vault'" class="pp-tab-content">
        <div class="pp-vault-tiles">
          <NuxtLink :to="`/vault/${route.params.id}`" class="pp-vault-tile">
            <span class="pp-vault-tile-icon"><img src="/op-icons/investment/house.png" alt="" loading="lazy" /></span>
            <span class="pp-vault-tile-label">Property documents</span>
            <span class="pp-vault-tile-sub">Documents related to this property</span>
          </NuxtLink>
          <NuxtLink :to="`/vault/${route.params.id}?scope=private`" class="pp-vault-tile">
            <span class="pp-vault-tile-icon"><img src="/op-icons/investment/padlock.png" alt="" loading="lazy" /></span>
            <span class="pp-vault-tile-label">My private documents</span>
            <span class="pp-vault-tile-sub">Personal documents, visible only to you</span>
          </NuxtLink>
          <NuxtLink :to="`/vault/${route.params.id}?scope=records`" class="pp-vault-tile">
            <span class="pp-vault-tile-icon"><img src="/op-icons/misc/fileCabinet.png" alt="" loading="lazy" /></span>
            <span class="pp-vault-tile-label">Home records</span>
            <span class="pp-vault-tile-sub">Files you've uploaded while answering questions</span>
          </NuxtLink>
        </div>
        <NuxtLink :to="`/vault/${route.params.id}?scope=shared`" class="pp-vault-shared-row">
          <span class="pp-vault-tile-icon"><img src="/op-icons/profile/collaborators.jpeg" alt="" loading="lazy" /></span>
          <span style="flex:1">Shared with me</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px;color:#c1c5d0"><polyline points="9 18 15 12 9 6" /></svg>
        </NuxtLink>

        <div class="vault-legend-t" style="margin:22px 0 10px">Section visibility</div>
        <div v-if="vaultSectionsLoading" class="pp-empty">
          <div class="pp-empty-ic"><Icon name="i-lucide-archive" /></div>
          <p>Loading your vault…</p>
        </div>

        <template v-else-if="vaultSections.length === 0">
          <div class="pp-empty">
            <div class="pp-empty-ic"><Icon name="i-lucide-archive" /></div>
            <p>Your vault is empty</p>
            <p style="font-size: 11.5px; margin-top: 6px; color: #94a3b8">
              As you complete sections, your documents are stored here -
              and you choose which are private and which publish with your
              passport.
            </p>
          </div>
        </template>

        <template v-else>
          <div class="vault-legend">
            <div class="vault-legend-t">Private or public?</div>
            <div class="vault-legend-row">
              <span class="vault-legend-ico private"><img src="/op-icons/investment/padlock.png" alt="" loading="lazy" /></span>
              <div>
                <b>Private</b> - only you. Kept out of the passport when you
                publish - for personal documents you're not required to
                disclose.
              </div>
            </div>
            <div class="vault-legend-row">
              <span class="vault-legend-ico public"><img src="/op-icons/misc/globe.png" alt="" loading="lazy" /></span>
              <div>
                <b>Public</b> - published with your passport. Visible to
                everyone once you publish (it doesn't go to anyone before
                then).
              </div>
            </div>
          </div>

          <div class="vault-count">
            {{ vaultStoredCount }} section{{ vaultStoredCount === 1 ? '' : 's' }} stored
          </div>

          <div
            v-for="s in completedVaultSections"
            :key="s.id"
            class="vault-row"
            :class="(s.visibility || 'PUBLIC').toLowerCase()"
          >
            <div class="vault-ico"><img :src="sectionIcon(s.key)" alt="" loading="lazy" /></div>
            <div class="vault-info">
              <div class="vault-name">{{ s.title }}</div>
              <div class="vault-vis-meta">
                {{
                  s.visibility === 'PRIVATE'
                    ? 'Completed · Private - only you. Not included when you publish.'
                    : 'Completed · Public - published with your passport when you go live.'
                }}
              </div>
            </div>
            <div class="vis-seg">
              <span
                class="vis-opt private"
                :class="{ on: s.visibility === 'PRIVATE' }"
                @click="setVisibility(s, 'PRIVATE')"
              ><img src="/op-icons/investment/padlock.png" alt="" class="inline-ic" loading="lazy" /> Private</span>
              <span
                class="vis-opt public"
                :class="{ on: s.visibility !== 'PRIVATE' }"
                @click="setVisibility(s, 'PUBLIC')"
              ><img src="/op-icons/misc/globe.png" alt="" class="inline-ic" loading="lazy" /> Public</span>
            </div>
          </div>
        </template>
        <div style="height: 80px" />
      </div>

      <!-- History tab — replaces the old sale-stage Timeline (client handoff,
           2026-09-25). A dated record of what was added or changed, who made
           the change and what needs your attention — never described as
           immutable/block-stamped, and never implies a sale-transaction
           stage (a passport can exist and evolve for years before a sale). -->
      <div v-if="activeTab === 'history'" class="pp-tab-content">
        <div class="hist-intro">
          <h3>Passport history</h3>
          <p>A dated record of what was added or changed, who made the change and what needs your attention.</p>
        </div>

        <div class="hist-layout">
          <section class="hist-feed">
            <div class="hist-filters" role="group" aria-label="Filter history">
              <button
                v-for="f in historyFilters"
                :key="f.key"
                type="button"
                :class="['hist-filter', historyCategory === f.key ? 'on' : '']"
                @click="setHistoryCategory(f.key)"
              >
                {{ f.label }}
              </button>
            </div>

            <div v-if="historyLoading && historyEvents.length === 0" class="pp-empty">
              <div class="pp-empty-ic"><Icon name="i-lucide-history" /></div>
              <p>Loading history…</p>
            </div>

            <div v-else-if="historyEvents.length === 0" class="pp-empty">
              <div class="pp-empty-ic"><Icon name="i-lucide-history" /></div>
              <p>No {{ historyCategory === 'all' ? 'activity' : historyFilterLabel }} yet.</p>
            </div>

            <template v-else>
              <div v-for="group in groupedHistory" :key="group.label">
                <div class="hist-day">{{ group.label }}</div>
                <article
                  v-for="e in group.events"
                  :key="e.id"
                  class="hist-item"
                >
                  <div class="hist-dot" :class="eventDisplay(e).dotClass"><Icon :name="eventDisplay(e).icon" /></div>
                  <div class="hist-entry">
                    <div class="hist-entry-top">
                      <b>{{ eventDisplay(e).title }}</b>
                      <span class="hist-time">{{ formatHistoryTime(e.occurredAt) }}</span>
                    </div>
                    <div class="hist-by">{{ eventDisplay(e).actorLabel }}</div>
                    <button class="hist-view" type="button" @click="openHistoryEvent(e)">
                      {{ eventDisplay(e).isAction ? 'View action →' : 'View change →' }}
                    </button>
                  </div>
                </article>
              </div>

              <button
                v-if="historyHasMore"
                type="button"
                class="hist-loadmore"
                :disabled="historyLoading"
                @click="fetchHistory(false)"
              >
                {{ historyLoading ? 'Loading…' : 'Load more' }}
              </button>
            </template>
          </section>

          <aside class="hist-side">
            <div class="hist-panel">
              <h3>Needs your attention</h3>
              <p>These come from answers or missing information in your passport.</p>
              <div v-if="allFlags.length === 0" class="hist-panel-empty">Nothing outstanding right now.</div>
              <div v-for="f in allFlags" :key="f.id" class="hist-todo">
                <span class="hist-todo-icon">!</span>
                <div>
                  <b>{{ f.title }}</b>
                  <small>{{ f.statusLabel }}</small>
                </div>
              </div>
              <button v-if="openActions.length" class="hist-link" type="button" @click="openAction(openActions[0])">
                View action →
              </button>
            </div>
            <div class="hist-panel hist-panel--privacy">
              <div class="hist-lock">◈</div>
              <h3>You control access</h3>
              <p>Your passport is private by default. You decide when to publish it or invite someone to see specific information. Changes to access appear in this history.</p>
              <button class="hist-link" type="button" @click="onPublishClick">Manage visibility →</button>
            </div>
          </aside>
        </div>

        <div style="height: 80px" />
      </div>
    </div>
    </main>

    <!-- History event/action detail drawer -->
    <div v-if="historyDrawerOpen" class="hist-overlay" @click.self="closeHistoryDrawer">
      <section class="hist-drawer" role="dialog" aria-modal="true">
        <div class="hist-drawer-head">
          <h2>{{ historyDrawerTitle }}</h2>
          <button class="hist-drawer-close" type="button" aria-label="Close" @click="closeHistoryDrawer">×</button>
        </div>
        <div class="hist-drawer-body">
          <div v-if="historyDrawerLoading" class="pp-empty"><p>Loading…</p></div>
          <template v-else-if="historyDrawerAction">
            <p>{{ historyDrawerAction.explanation }}</p>
            <div v-if="historyDrawerAction.suggestedSteps?.length" class="hist-steps">
              <small>YOUR NEXT STEPS</small>
              <label v-for="(step, i) in historyDrawerAction.suggestedSteps" :key="i">
                <input type="checkbox" disabled />
                {{ step }}
              </label>
            </div>
            <div class="hist-row"><span>Status</span><b>{{ historyDrawerAction.status }}</b></div>
            <div class="hist-row"><span>Who can see this</span><b>Private passport</b></div>
            <button
              v-if="historyDrawerAction.status === 'OPEN' || historyDrawerAction.status === 'REOPENED'"
              class="hist-primary"
              type="button"
              @click="markActionAddressed(historyDrawerAction.id)"
            >
              Mark as addressed
            </button>
            <p class="hist-fineprint">Addressed means you've taken a step. It does not certify legal compliance.</p>
          </template>
          <template v-else-if="historyDrawerEvent">
            <div class="hist-row"><span>Section</span><b>{{ formatSectionLabel(historyDrawerEvent.sectionId) }}</b></div>

            <template v-if="historyDrawerEvent.eventType === 'COLLABORATOR_SCOPE_CHANGED' || historyDrawerEvent.eventType === 'COLLABORATOR_INVITE_SENT'">
              <div v-if="historyDrawerEvent.beforeRef !== undefined" class="hist-record">
                <small>PREVIOUS</small>
                <div v-for="row in formatObjectRef(historyDrawerEvent.eventType, historyDrawerEvent.beforeRef)" :key="row.label" class="hist-scope-row">
                  <span>{{ row.label }}</span><b>{{ row.value }}</b>
                </div>
              </div>
              <div class="hist-record">
                <small>NEW</small>
                <div v-for="row in formatObjectRef(historyDrawerEvent.eventType, historyDrawerEvent.afterRef)" :key="row.label" class="hist-scope-row">
                  <span>{{ row.label }}</span><b>{{ row.value }}</b>
                </div>
              </div>
            </template>
            <template v-else>
              <div v-if="historyDrawerEvent.beforeRef !== undefined" class="hist-record">
                <small>PREVIOUS</small>
                <strong>{{ formatRef(historyDrawerEvent.beforeRef) }}</strong>
              </div>
              <div class="hist-record">
                <small>{{ historyDrawerEvent.afterRef ? 'NEW' : 'VALUE' }}</small>
                <strong>{{ formatRef(historyDrawerEvent.afterRef) }}</strong>
              </div>
            </template>
            <div class="hist-row"><span>Changed by</span><b>{{ eventDisplay(historyDrawerEvent).actorLabel }}</b></div>
            <div class="hist-row"><span>Source</span><b>{{ historyDrawerEvent.sourceType || 'System' }}</b></div>
            <div class="hist-row"><span>Who can see this</span><b>Private passport</b></div>
            <button
              v-if="historyDrawerEvent.linkedAction"
              class="hist-primary"
              type="button"
              @click="openAction(historyDrawerEvent.linkedAction)"
            >
              View linked action →
            </button>
          </template>
        </div>
      </section>
    </div>

    <SiteFooter wide />

    <!-- Add Collaborator Modal -->
    <AddCollaboratorModal
      v-model:show="showCollaboratorModal"
      :passport-id="route.params.id"
      :is-owner="isOwner"
      @added="handleCollaboratorAdded"
      @removed="handleCollaboratorRemoved"
    />

    <!-- Your Properties Modal -->
    <YourPropertiesModal
      :show="showPropertiesModal"
      :current-id="route.params.id"
      @close="showPropertiesModal = false"
      @select="switchPassport"
    />

    <Toast
      v-if="toastState.isVisible"
      :message="toastState.message"
      :icon-emoji="toastState.iconEmoji"
      @close="hideToast"
    />

    <!-- Buyer detail → buyer action. Two-step by design: the detail drawer
         only emits `action`, we close it and open the action drawer for the
         chosen kind, so one sheet is on screen at a time. -->
    <BuyerDetailDrawer
      :buyer="selectedBuyer"
      @close="selectedBuyer = null"
      @action="onBuyerAction"
    />
    <BuyerActionDrawer
      :kind="buyerActionKind"
      :buyer="buyerActionTarget"
      :property-id="propertyId"
      :passport-id="route.params.id"
      @close="buyerActionKind = null"
      @done="onBuyerActionDone"
    />

    <!-- Publish confirmation + readiness checklist -->
    <PublishPassportDrawer
      :open="publishDrawerOpen"
      :submitting="publishLoading"
      :readiness="readiness"
      :published-documents="publishedDocuments"
      @close="publishDrawerOpen = false"
      @publish="onPublishConfirm"
      @go-to-question="onGoToChecklistItem"
    />

    <!-- Guided tour — auto-runs once, replays from the "?" in the nav -->
    <OnboardingTour
      ref="passportTourRef"
      :steps="passportTourSteps"
      storage-key="umu_tour_passportview_v1"
      :ready="!founderPopupDue && !leavingPage"
    />

    <!-- Founding Homeowner congrats, shown a beat after landing here from a
         just-completed claim - see useFounderCelebration. -->
    <FoundingMemberModal
      v-if="founderCelebration"
      v-model="showFounderModal"
      :number-label="founderCelebration.numberLabel"
      :passport-path="`/passportview/${route.params.id}`"
      :certificate-path="founderCelebration.certificatePath"
      :first-claim="founderCelebration.firstClaim"
      stay-on-page
    />

  </div>
</template>

<script setup>
// import { usePassportSteps } from '~/composables/usePassportSteps'
import PassportMapView from '@/components/passport-view/PassportMapView.vue'
import SiteFooter from '~/components/homescore/SiteFooter.vue'
import PassportCard from '@/components/passport-view/PassportCard.vue'
import OPIcon from '~/components/ui/OPIcon.vue'
import SegmentedSwitch from '@/components/core/SegmentedSwitch.vue'
import AddCollaboratorModal from '@/components/modals/AddCollaboratorModal.vue'
import YourPropertiesModal from '@/components/modals/YourPropertiesModal.vue'
import { useVaultDocuments } from '~/composables/useVaultDocuments'
import OnboardingTour from '~/components/ui/OnboardingTour.vue'
import FoundingMemberModal from '~/components/claim/FoundingMemberModal.vue'
import PublishPassportDrawer from '~/components/passport/PublishPassportDrawer.vue'
import BuyerDetailDrawer from '~/components/passport/BuyerDetailDrawer.vue'
import BuyerActionDrawer from '~/components/passport/BuyerActionDrawer.vue'
import Toast from '~/components/ui/Toast.vue'
import AgentEntryCard from '~/components/agent/AgentEntryCard.vue'
import { umuSectionKeyOf, umuAssistantPath, lastUmuSection } from '~/utils/umuSections'
import { useAppToast } from '~/composables/useCustomToast'
import { toSmartTitleCase, toSentenceCase } from '~/utils/titleCase'
import { sectionTourBody } from '~/utils/passportSectionTourCopy'
import { usePassportHomeBack, usePassportTrail } from '~/composables/usePassportTrail'

// Guided tour — auto-runs once per browser, replays from the "?" button.
const passportTourRef = ref(null)
const passportTourSteps = computed(() => [
  {
    selector: '.pp-hero',
    title: 'Your Property Passport',
    body: 'This card shows your address, the live HomeScore, document count and overall progress at a glance.',
  },
  {
    selector: '.pp-resume-cta',
    title: 'Pick up where you left off',
    body: 'Tap here anytime to jump straight back to the next task waiting for you.',
  },
  {
    selector: '.pp-hero-actions',
    title: 'Collaborators and visibility',
    body: 'Invite people to help fill this in, and choose whether your Passport is private or public.',
  },
  {
    selector: '.pp-subtabs',
    title: 'Sections, Street, Buyers',
    body: 'Three tabs: complete your sections, see how you compare to your street, and review matched buyers.',
  },
  {
    selector: '.view-toggle',
    title: 'List or Map view',
    body: 'Tap the map view for an isometric tour through every section of your Passport.',
  },
  // Then one step per section this passport actually has.
  ...steps.value.map((s) => ({
    selector: `[data-tour-section="${s.id}"]`,
    title: toSmartTitleCase(s.title),
    body: sectionTourBody(s),
  })),
])
import { usePassportRuntime } from '~/composables/usePassportRuntime'
import { usePassportClaim } from '~/composables/usePassportClaim'
import { usePassportCollaborators } from '~/composables/usePassportCollaborators'
import { usePathways } from '~/composables/usePathways'
import { onMounted, ref, computed, watch } from 'vue'

definePageMeta({
  middleware: 'auth',
})

const { steps, loadPassport, loadAccess, isOwner } = usePassportRuntime()
const { activatePassport } = usePassportClaim()
const { getCollaborators } = usePassportCollaborators()
const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()

// Founding Homeowner congrats popup, for a claim that just completed and
// redirected here - see useFounderCelebration.
const { takePending: takePendingFounderCelebration, peekPending: peekPendingFounderCelebration } = useFounderCelebration()
const founderCelebration = ref(null)
const showFounderModal = ref(false)

// The tour and the Founding Homeowner popup must never be open together.
// True from landing here after a claim until the popup has been closed;
// the tour's auto-start waits for it. Set during setup, not in onMounted,
// so it's known before OnboardingTour mounts.
const founderPopupDue = ref(
  import.meta.client && peekPendingFounderCelebration(String(route.params.id)),
)
let founderPopupTimer

function showFounderPopup() {
  if (founderPopupDue.value) showFounderModal.value = true
}

// The "?" button. The tour takes over from an open popup; a popup that
// hasn't appeared yet waits for the tour to end.
function openTour() {
  clearTimeout(founderPopupTimer)
  showFounderModal.value = false
  passportTourRef.value?.start?.()
}

watch(showFounderModal, (open) => {
  if (!open) founderPopupDue.value = false
})

// "View certificate now" closes the popup while navigating away; without
// this the tour would start on the page being left.
const leavingPage = ref(false)
onBeforeRouteLeave(() => {
  leavingPage.value = true
})

// Sections are seeded by /activate, which the claim flow calls on a
// best-effort basis. A passport whose activate never landed opens with an
// (all-but-)empty section list - a blank map and list. Activation is
// idempotent, so retry it once and reload.
async function loadSections() {
  const id = route.params.id
  loadAccess(id)
  try {
    await loadPassport(id)
    if (steps.value.length > 1) return
    await activatePassport(id)
    await loadPassport(id)
    if (steps.value.length > 1) return
  } catch (err) {
    console.error('[passport] could not load or seed sections for', id, err)
  }

  // Still no sections after that retry - this isn't a transient failure,
  // it means the claim itself was never actually finished (no type chosen
  // yet, or HM Land Registry hasn't verified ownership), so re-activating
  // will keep 400ing forever. The old behaviour just logged the error and
  // left the page sitting on a permanently blank section list with no
  // explanation (client bug report, 2026-10-06) - send them back to the
  // claim flow to resume instead, which knows how to show the right next
  // step (payment / KYC / Land Registry).
  if (steps.value.length <= 1) {
    try {
      const passportToken =
        typeof window !== 'undefined' ? getToken() : null
      const passport = await $fetch(
        `${config.public.apiBase}/passport/${id}`,
        { headers: { Authorization: `Bearer ${passportToken}` } },
      )
      if (passport?.propertyId) {
        await navigateTo(`/claim/${passport.propertyId}`, { replace: true })
      }
    } catch {
      // Nothing more we can do here - leave the empty state on screen.
    }
  }
}

// Navbar Back: this is the main passport screen, so it always goes to the
// passport collection (stepping back through history when the user came
// from there).
const ppBack = usePassportHomeBack()
// The tab / view / history filter the user is on is saved onto this page's
// trail entry, so coming Back here from a section, a question or the buyer
// view lands on the same screen they left.
const ppTrail = usePassportTrail()

// Collaborator state
const collaborators = ref([])
const showCollaboratorModal = ref(false)
const showPropertiesModal = ref(false)

const passportAddress = ref({ line1: '', line2: '' })
const passportTown = ref('')
// Drives which cover art the hero book shows. This page is the seller view,
// but /profile/passports can hand it a LANDLORD record for a 'both' user, so
// the real type is carried through rather than assumed.
const passportType = ref('SELLER')
const isPublished = ref(false)
const publishLoading = ref(false)
// Publish-readiness — null until first loaded, so the drawer never flashes
// its "not ready" gate before we actually know. Separate from
// overallProgress: this tracks only the disclosures required before a buyer
// can be charged for this passport.
const readiness = ref(null)
const propertyHomeScore = ref(null)

// Resume state — populated by GET /passport/:id/resume on mount and after
// every save / publish toggle so the "Pick up where you left off" CTA stays
// in sync with backend completion state.
const resumeTarget = ref(null)
const resumeTaskTitle = ref('')

// Tab state
const activeTab = ref('sections')
const viewMode = ref('list')
const viewOptions = [
  { label: 'List', value: 'list', icon: 'listView' },
  { label: 'Map', value: 'map', icon: 'mapView' },
]
const propertyId = ref(null)

// Street data
const streetProperties = ref([])
const streetStats = ref(null)

// Buyer data
const matchedBuyers = ref([])
const buyersTotal = ref(0)

// Matched-buyer card helpers (ported from the reference MatchedBuyersDrawer):
// teal initial avatar, match label + star pill, and the ring gauge stroke.
function buyerInitial(name) {
  return (name || '?').trim().charAt(0).toUpperCase()
}
function matchLabel(score) {
  if (score >= 75) return 'Strong match'
  if (score >= 55) return 'Good match'
  return 'Possible match'
}
function matchPillClass(score) {
  if (score >= 75) return 'pp-buyer-pill--strong'
  if (score >= 55) return 'pp-buyer-pill--good'
  return 'pp-buyer-pill--possible'
}
function matchStrokeColor(score) {
  if (score >= 75) return '#00A19A'
  if (score >= 55) return '#4CBFB4'
  return '#7FD0CB'
}

onMounted(async () => {
  // A just-completed claim redirected here with a pending celebration -
  // show it a beat after landing rather than the instant the page mounts.
  const pendingFounder = takePendingFounderCelebration(String(route.params.id))
  if (pendingFounder) {
    founderCelebration.value = pendingFounder
    founderPopupTimer = setTimeout(showFounderPopup, 1500)
  }

  // Coming back to this entry: put the user on the screen they left before
  // anything renders; the tab's data loads once the passport is known.
  const saved = ppTrail.savedScreen(route.path)
  if (saved?.view === 'list' || saved?.view === 'map') viewMode.value = saved.view
  if (typeof saved?.historyCategory === 'string') historyCategory.value = saved.historyCategory
  const savedTab = typeof saved?.tab === 'string' ? saved.tab : null
  if (savedTab) activeTab.value = savedTab
  watch(
    [activeTab, viewMode, historyCategory],
    ([tab, view, category]) =>
      ppTrail.saveScreen(route.path, { tab, view, historyCategory: category }),
    { immediate: true },
  )

  // Quickly probe the passport type so we can hand landlord passports off
  // to the dedicated landlord view before we kick off the heavy seller-side
  // data loaders below.
  try {
    const token =
      typeof window !== 'undefined' ? getToken() : null
    const probe = await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    if (probe?.type === 'LANDLORD') {
      navigateTo(`/passportview/landlord/${route.params.id}`, { replace: true })
      return
    }
  } catch {
    /* fall through to normal seller load */
  }

  await loadSections()
  await loadCollaborators()
  // Load readiness up front — the "Ready to publish" bar and the Publish
  // button's label both key off it, so waiting for a click would mean the
  // seller sees a plain "Publish Passport" they can't actually use yet.
  fetchReadiness()
  try {
    const token =
      typeof window !== 'undefined' ? getToken() : null
    const passport = await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    )
    passportAddress.value = {
      line1: passport.addressLine1 ?? '',
      line2: passport.postcode ?? '',
    }
    passportTown.value = passport.town ?? passport.city ?? ''
    isPublished.value = passport.status === 'PUBLISHED'
    passportType.value = passport.type || 'SELLER'
    propertyId.value = passport.propertyId ?? null
    // Pre-fetch street + buyer data in background
    if (passport.propertyId) {
      fetchStreetData(passport.propertyId)
      fetchBuyerData(passport.propertyId)
      fetchPropertyHomeScore(passport.propertyId)
    }
    // Load the restored tab's own data (street/buyers already load above).
    if (savedTab === 'vault' || savedTab === 'history') setTab(savedTab)
    fetchResumeTarget()
  } catch (e) {
    console.error('Failed to load passport address', e)
  }
})

async function fetchResumeTarget() {
  const token =
    typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  try {
    const r = await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}/resume`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    resumeTarget.value = r?.target ?? null
    if (resumeTarget.value) {
      // Look up the task title from local steps so the subtitle is friendly.
      for (const s of steps.value) {
        const t = s.tasks?.find((x) => x.id === resumeTarget.value.taskId)
        if (t) {
          resumeTaskTitle.value = `${s.title} · ${toSentenceCase(t.title) || 'Continue'}`
          break
        }
      }
    } else {
      resumeTaskTitle.value = ''
    }
  } catch {
    resumeTarget.value = null
  }
}

const resumeSubtitle = computed(() => {
  if (!resumeTarget.value) return ''
  if (resumeTaskTitle.value) return resumeTaskTitle.value
  if (resumeTarget.value.reason === 'last-visited') return 'Continue your last task'
  if (resumeTarget.value.reason === 'next-in-section') return 'Next task in this section'
  if (resumeTarget.value.reason === 'next-section') return 'Move on to the next section'
  return 'Start your first task'
})

function goToResume() {
  if (!resumeTarget.value) return
  router.push(
    `/passportview/steps/tasks/${resumeTarget.value.taskId}?stepId=${resumeTarget.value.sectionId}&propertyId=${route.params.id}`,
  )
}

async function fetchPropertyHomeScore(pid) {
  try {
    const r = await $fetch(`${config.public.apiBase}/property/${pid}`)
    const score = r?.homeScore ?? r?.epcScore ?? null
    if (typeof score === 'number') propertyHomeScore.value = score
  } catch {}
}

async function fetchStreetData(pid) {
  try {
    const data = await $fetch(`${config.public.apiBase}/property/${pid}/street`)
    streetProperties.value = data.properties ?? []
    streetStats.value = data.stats ?? null
  } catch {}
}

async function fetchBuyerData(pid) {
  try {
    const data = await $fetch(
      `${config.public.apiBase}/property/${pid}/matched-buyers`,
    )
    matchedBuyers.value = data.buyers ?? []
    buyersTotal.value = data.total ?? 0
  } catch {}
}

const { toastState, showToast, hideToast } = useAppToast()

// ── Buyer detail + actions (invite / share / message) ──────────────────
const selectedBuyer = ref(null)
const buyerActionKind = ref(null)
const buyerActionTarget = ref(null)

function onBuyerSelect(buyer) {
  selectedBuyer.value = buyer
}

function onBuyerAction(kind) {
  if (!selectedBuyer.value?.userId) {
    console.warn(
      '[buyer-action] Selected buyer has no userId, cannot invite/share/message. ' +
        'Backend /property/:id/matched-buyers must return { userId }.',
    )
    return
  }
  buyerActionTarget.value = { ...selectedBuyer.value }
  buyerActionKind.value = kind
  // Close the detail drawer so only one sheet is on screen at a time.
  selectedBuyer.value = null
}

function onBuyerActionDone(kind, _result) {
  buyerActionKind.value = null
  buyerActionTarget.value = null
  showToast({
    message:
      kind === 'invite'
        ? 'Invite sent. The buyer will be notified.'
        : kind === 'share'
          ? 'Passport shared. The buyer can preview and unlock it.'
          : 'Message sent. Carry on in your inbox.',
    iconEmoji: '✓',
    duration: 3000,
  })
}

function setTab(tab) {
  activeTab.value = tab
  if (
    tab === 'street' &&
    propertyId.value &&
    streetProperties.value.length === 0
  ) {
    fetchStreetData(propertyId.value)
  }
  if (
    tab === 'buyers' &&
    propertyId.value &&
    matchedBuyers.value.length === 0
  ) {
    fetchBuyerData(propertyId.value)
  }
  if (tab === 'vault' && vaultDocCount.value === 0) {
    loadVault()
  }
  if (tab === 'vault' && vaultSections.value.length === 0) {
    fetchVaultSections()
  }
  if (tab === 'history' && historyEvents.value.length === 0) {
    fetchHistory(true)
    fetchActions()
    fetchPathwayFlags()
  }
}

function navigateToProperty(pid) {
  router.push(`/property/${pid}`)
}

function epcColor(rating) {
  const map = {
    A: '#00b050',
    B: '#33b800',
    C: '#92d050',
    D: '#d4e800',
    E: '#ffbf00',
    F: '#ff6600',
    G: '#ff0000',
  }
  return map[rating?.toUpperCase()] ?? '#8e8e93'
}

// ── Publish confirmation drawer + readiness gate ───────────────────────
const publishDrawerOpen = ref(false)

async function fetchReadiness() {
  const token =
    typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  try {
    readiness.value = await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}/readiness`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
  } catch (e) {
    console.error('Failed to load publish readiness', e)
  }
}

function onGoToChecklistItem(item) {
  publishDrawerOpen.value = false
  // System-fact checks (title number / EPC) aren't tied to a section the
  // seller answers directly — the EPC one has an upload fallback in
  // Environmental, so send them there; title number has nothing to action.
  if (!item?.taskId || !item?.sectionId) {
    if (item?.question?.toLowerCase().includes('epc')) {
      const envStep = steps.value.find((s) => s.key === 'environmental')
      if (envStep) navigateToStep(envStep.id)
    }
    return
  }
  // Deep-links straight to the exact question (not just its section) —
  // steps/tasks/[id].vue reads ?questionId= and jumps to it directly.
  router.push({
    path: `/passportview/steps/tasks/${item.taskId}`,
    query: {
      stepId: item.sectionId,
      propertyId: route.params.id,
      ...(item.questionId ? { questionId: item.questionId } : {}),
    },
  })
}

function onPublishClick() {
  // Unpublishing stays a one-click action; publishing shows the explainer
  // (or the outstanding-disclosures checklist) first.
  if (isPublished.value) {
    togglePublish()
  } else {
    publishDrawerOpen.value = true
    fetchReadiness()
    // Vault is lazy-loaded on first visit to that tab - load it here too so
    // the drawer's document manifest isn't empty for a seller who publishes
    // without ever opening Vault first.
    if (vaultDocCount.value === 0) loadVault()
  }
}

// The readiness bar itself is clickable — lets a seller see exactly what's
// outstanding without first going through the Publish button.
function openReadinessChecklist() {
  publishDrawerOpen.value = true
  fetchReadiness()
}

async function onPublishConfirm() {
  await togglePublish()
  publishDrawerOpen.value = false
  // Refresh history so the freshly-logged "Published" entry shows up.
  if (activeTab.value === 'history') fetchHistory(true)
  else historyEvents.value = [] // force re-fetch next time
}

async function togglePublish() {
  if (publishLoading.value) return
  const token =
    typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  publishLoading.value = true
  try {
    const endpoint = isPublished.value ? 'unpublish' : 'publish'
    await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}/${endpoint}`,
      { method: 'PUT', headers: { Authorization: `Bearer ${token}` } },
    )
    isPublished.value = !isPublished.value
    fetchReadiness()
  } catch (e) {
    console.error('Failed to toggle publish state', e)
    // The backend gates publish on readiness — a 403 for that carries the
    // full result, so surface the checklist instead of failing silently.
    const gate = e?.data?.readiness
    if (gate) {
      readiness.value = gate
      publishDrawerOpen.value = true
    }
  } finally {
    publishLoading.value = false
  }
}

const loadCollaborators = async () => {
  try {
    collaborators.value = await getCollaborators(route.params.id)
  } catch (err) {
    console.error('Failed to load collaborators:', err)
  }
}

const openCollaboratorModal = () => {
  showCollaboratorModal.value = true
}

const handleCollaboratorAdded = () => {
  // Collaborators list will be reloaded by the modal
  loadCollaborators()
}

const handleCollaboratorRemoved = () => {
  // Collaborators list will be reloaded by the modal
  loadCollaborators()
}

const displayCollaborators = computed(() => {
  // Show max 3 collaborators in the avatars
  return collaborators.value.slice(0, 3)
})

const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0).toUpperCase() : ''
  const last = lastName ? lastName.charAt(0).toUpperCase() : ''
  return `${first}${last}` || '?'
}

const safeProgress = computed(() =>
  Math.min(Math.max(overallProgress.value, 5), 95),
)

// Hero sub-line — "Town · Postcode" when a town is known, else just postcode.
const heroSubline = computed(() => {
  const parts = [passportTown.value, passportAddress.value?.line2].filter(
    Boolean,
  )
  return parts.join(' · ')
})

// Sections shown as "X of Y complete" in the list header.
const completeSectionCount = computed(
  () => (steps.value ?? []).filter((s) => (s?.progress ?? 0) >= 100).length,
)

// const { steps } = usePassportSteps()
const selectedRole = ref('seller')

const roleOptions = [
  { label: 'Buyer', value: 'buyer', icon: 'buyer' },
  { label: 'Seller', value: 'seller', icon: 'seller' },
]

const overallProgress = computed(() => {
  const totalTasks = steps.value.reduce(
    (sum, step) => sum + step.tasks.length,
    0,
  )
  const completedTasks = steps.value.reduce(
    (sum, step) => sum + step.tasks.filter((t) => t.completed).length,
    0,
  )
  return Math.round((completedTasks / totalTasks) * 100) || 0
})

// ── Hero stat strip (HS / Docs / Sections / Ready) ───────────────
const heroHsScore = computed(() =>
  typeof propertyHomeScore.value === 'number' ? propertyHomeScore.value : 'N/A',
)
const heroDocsCount = computed(() =>
  steps.value.reduce(
    (sum, step) => sum + step.tasks.filter((t) => t.completed).length,
    0,
  ),
)
const heroSectionsLabel = computed(() => {
  const total = steps.value.length
  const started = steps.value.filter((s) => (s.progress ?? 0) > 0).length
  return `${started}/${total}`
})
const heroReadyPct = computed(() => `${overallProgress.value}%`)

// Identify whether a task is an upload (doc) or a regular question.
// Falls back to the task `type` field; treats UPLOAD/MULTIPART as docs.
function isUploadTask(t) {
  const type = String(t?.type || '').toUpperCase()
  return type === 'UPLOAD' || type === 'MULTIPART'
}

const getStepDocs = (step) => {
  const tasks = (step?.tasks ?? []).filter(isUploadTask)
  return {
    done: tasks.filter((t) => t.completed).length,
    total: tasks.length,
  }
}

const getStepQuestions = (step) => {
  const tasks = (step?.tasks ?? []).filter((t) => !isUploadTask(t))
  return {
    done: tasks.filter((t) => t.completed).length,
    total: tasks.length,
  }
}

// Detect any uploaded doc that's expiring within 30 days. The runtime task
// model exposes the upload metadata under `answer` / `attachments`; we look
// for any `expiresAt` / `expiryDate` / `validUntil` field on completed
// upload tasks.
const getStepExpiringDoc = (step) => {
  const now = Date.now()
  const SOON_MS = 30 * 24 * 60 * 60 * 1000
  for (const t of step?.tasks ?? []) {
    if (!t?.completed || !isUploadTask(t)) continue
    const candidates = [
      t.expiresAt,
      t.expiryDate,
      t.validUntil,
      t.answer?.expiresAt,
      t.answer?.expiryDate,
      t.answer?.validUntil,
      ...(t.attachments ?? []).map(
        (a) => a?.expiresAt ?? a?.expiryDate ?? a?.validUntil,
      ),
    ].filter(Boolean)
    for (const raw of candidates) {
      const ts = new Date(raw).getTime()
      if (!Number.isFinite(ts)) continue
      const diff = ts - now
      if (diff < 0) {
        return {
          expired: true,
          label: `${toSentenceCase(t.title) || 'A document'} has expired, please re-upload`,
        }
      }
      if (diff <= SOON_MS) {
        const days = Math.max(1, Math.ceil(diff / (24 * 60 * 60 * 1000)))
        return {
          expired: false,
          label: `${toSentenceCase(t.title) || 'A document'} expires in ${days} day${days === 1 ? '' : 's'}`,
        }
      }
    }
  }
  return null
}

const getStepPoints = (step) => {
  if (!step?.tasks || !Array.isArray(step.tasks)) {
    return 0
  }
  return step.tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => {
      // Support multiple property names: pointsReward, points, pointsAward, reward
      const points =
        t.pointsReward || t.points || t.pointsAward || t.reward || 0
      return sum + (Number(points) || 0)
    }, 0)
}

const navigateToStep = (stepId) => {
  router.push(`/passportview/steps/${stepId}?propertyId=${route.params.id}`)
}

const navigateToServiceOrder = (sectionKey) => {
  router.push(`/service-orders/${sectionKey}/${route.params.id}`)
}

// "How would you like to create your Seller Passport?" card.
// Talk to UMU opens the assistant; the other two bring the matching tab
// below into view.
const openAssistant = () => {
  router.push(umuAssistantPath(route.params.id))
}

// The sections UMU covers (utils/umuSections), as buttons on the card that
// open the assistant straight on that section
const umuSections = computed(() =>
  steps.value
    .filter((s) => umuSectionKeyOf(s))
    .map((s) => ({ key: umuSectionKeyOf(s), title: toSmartTitleCase(s.title), progress: s.progress || 0 })),
)
// Where the seller picks up: the section last open in the assistant if it
// still has work left, otherwise the first one not finished. Read after
// mount, since it lives in this browser's storage.
const umuLastKey = ref(null)
onMounted(() => {
  umuLastKey.value = lastUmuSection(String(route.params.id))
})
const umuPickUpKey = computed(() => {
  const list = umuSections.value
  const last = list.find((s) => s.key === umuLastKey.value && s.progress < 100)
  return (last || list.find((s) => s.progress < 100) || list[0])?.key || ''
})
const openAssistantOn = (key) => {
  router.push(umuAssistantPath(route.params.id, key))
}

const scrollToTabs = async () => {
  await nextTick()
  document
    .querySelector('.pp-tabs-row')
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const openVaultFromCard = () => {
  setTab('vault')
  scrollToTabs()
}

const answerManually = () => {
  setTab('sections')
  viewMode.value = 'list'
  scrollToTabs()
}

const switchPassport = (passportId) => {
  router.push(`/passportview/${passportId}`)
}

const onRoleSwitch = (role) => {
  if (role === 'buyer') {
    router.push(`/buyer-passport/${route.params.id}`)
  }
}

// ── Vault ──────────────────────────────────────────────────────
// Verified documents grouped by section, each with a private/public toggle
// that controls whether the section publishes with the passport.
// Individual documents (passport-linked file answers + freestanding
// uploads), each with a real per-document access level - see
// composables/useVaultDocuments.ts. Replaces the old per-SECTION
// Private/Public toggle in this repo's UI; the underlying section-level
// endpoint (PATCH /passport/section/:id/visibility) is untouched and still
// used by the mobile app.
const { getPassportVault } = useVaultDocuments()
const vaultHomeRecords = ref([])
const vaultPersonalDocs = ref([])
const vaultLoading = ref(false)
const vaultDocCount = computed(
  () => vaultHomeRecords.value.length + vaultPersonalDocs.value.length,
)
// Fed into PublishPassportDrawer's manifest preview - publishing flips the
// whole Passport's visibility on, so this reviews the standing per-document
// choices already made in the Vault rather than re-picking them.
const publishedDocuments = computed(() =>
  [...vaultHomeRecords.value, ...vaultPersonalDocs.value].filter(
    (d) => d.accessLevel === 'PUBLISHED',
  ),
)

async function loadVault() {
  vaultLoading.value = true
  try {
    const data = await getPassportVault(route.params.id)
    vaultHomeRecords.value = data.homeRecords ?? []
    vaultPersonalDocs.value = data.personalDocuments ?? []
  } catch (e) {
    console.error('Failed to load vault', e)
  } finally {
    vaultLoading.value = false
  }
}

// Per-SECTION Public/Private visibility, ported verbatim from
// umu-mobile-webapp/pages/passportview/[id].vue (client decision,
// 2026-12-01) - this is what actually renders in the Vault tab now; the
// vaultHomeRecords/vaultPersonalDocs state above keeps running
// unchanged purely to feed PublishPassportDrawer's publishedDocuments.
const vaultSections = ref([])
const vaultSectionsLoading = ref(false)
const completedVaultSections = computed(() =>
  vaultSections.value.filter((s) => s.status === 'COMPLETED'),
)
const vaultStoredCount = computed(() => completedVaultSections.value.length)

async function fetchVaultSections() {
  const token = typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  vaultSectionsLoading.value = true
  try {
    const data = await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}/vault`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    vaultSections.value = data.sections ?? []
  } catch (e) {
    console.error('Failed to load vault sections', e)
  } finally {
    vaultSectionsLoading.value = false
  }
}

async function setVisibility(section, visibility) {
  const current = section.visibility || 'PUBLIC'
  if (current === visibility) return
  const prev = current
  section.visibility = visibility
  const token = typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  try {
    await $fetch(
      `${config.public.apiBase}/passport/section/${section.id}/visibility`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: { visibility },
      },
    )
  } catch (e) {
    console.error('Failed to update section visibility', e)
    section.visibility = prev
  }
}

// Paths point at this repo's own section-illustration set
// (public/passport-seller-and-buyer-icon/), matching OPIcon.vue's own map.
function sectionIcon(key) {
  const map = {
    ownership_profile: '/passport-seller-and-buyer-icon/ownerShipProfile.png',
    boundaries: '/passport-seller-and-buyer-icon/boundaries.png',
    disputes_complaints: '/passport-seller-and-buyer-icon/disputesAndComplaints.png',
    notices_proposals: '/passport-seller-and-buyer-icon/noticesAndProposals.png',
    alterations: '/passport-seller-and-buyer-icon/alterationsAndPlanning.png',
    guarantees_warranties: '/passport-seller-and-buyer-icon/gurantessAndWarranties.png',
    insurance: '/passport-seller-and-buyer-icon/insurance.png',
    environmental: '/passport-seller-and-buyer-icon/environmental.png',
    rights: '/passport-seller-and-buyer-icon/rightsAndInformalArrangements.png',
    parking: '/passport-seller-and-buyer-icon/parkings.png',
    other_charges: '/passport-seller-and-buyer-icon/otherCharges.png',
    occupiers: '/passport-seller-and-buyer-icon/occupiers.png',
    services: '/passport-seller-and-buyer-icon/services.png',
    energy_epc: '/passport-seller-and-buyer-icon/lightning.png',
    transaction_info: '/passport-seller-and-buyer-icon/transactionInformation.png',
    fixtures_fittings: '/passport-seller-and-buyer-icon/fixturesAndFittings.png',
    leasehold_info: '/op-icons/passportview/leasehold.svg',
    title_deeds: '/passport-seller-and-buyer-icon/titleDeedsAndPlan.png',
  }
  return map[key] || '/passport-seller-and-buyer-icon/titleDeedsAndPlan.png'
}

// ── History ────────────────────────────────────────────────────
// Replaces the old sale-stage Timeline (client handoff, 2026-09-25) —
// a dated, permission-scoped record of passport events, not a claim of
// cryptographic immutability and not a transaction-stage tracker.
const historyEvents = ref([])
const historyCursor = ref(null)
const historyHasMore = ref(false)
const historyLoading = ref(false)
const historyCategory = ref('all')
const historyCount = computed(() => historyEvents.value.length)

const historyFilters = [
  { key: 'all', label: 'All activity' },
  { key: 'information', label: 'Information' },
  { key: 'documents', label: 'Documents' },
  { key: 'actions', label: 'Actions' },
  { key: 'access', label: 'Access' },
]
const historyFilterLabel = computed(
  () => historyFilters.find((f) => f.key === historyCategory.value)?.label.toLowerCase() ?? 'activity',
)

function setHistoryCategory(key) {
  if (historyCategory.value === key) return
  historyCategory.value = key
  fetchHistory(true)
}

async function fetchHistory(reset = false) {
  const token = typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  historyLoading.value = true
  try {
    const params = new URLSearchParams()
    if (historyCategory.value !== 'all') params.set('category', historyCategory.value)
    if (!reset && historyCursor.value) params.set('cursor', historyCursor.value)
    const data = await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}/history?${params.toString()}`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    historyEvents.value = reset ? (data.events ?? []) : [...historyEvents.value, ...(data.events ?? [])]
    historyCursor.value = data.nextCursor ?? null
    historyHasMore.value = !!data.nextCursor
  } catch (e) {
    console.error('Failed to load history', e)
  } finally {
    historyLoading.value = false
  }
}

// ── Actions ("Needs your attention") ──────────────────────────────
const passportActions = ref([])
const openActions = computed(() =>
  passportActions.value.filter((a) => a.status === 'OPEN' || a.status === 'REOPENED'),
)
const actionsById = computed(() => {
  const map = {}
  for (const a of passportActions.value) map[a.id] = a
  return map
})

// Resolution-pathway flags (client handoff, 2026-09-29) — merged into the
// same "Needs your attention" panel as the legacy PassportAction rule
// engine above, since both mean the same thing to the homeowner: something
// their answers raised that isn't resolved yet.
const { listFlags } = usePathways()
const pathwayFlags = ref([])
const PATHWAY_STATUS_LABEL = {
  CHECK: 'Check before you sell',
  FLAG: 'For a conveyancer',
  ESCALATE: 'Needs a conveyancer',
}
async function fetchPathwayFlags() {
  try {
    pathwayFlags.value = await listFlags(route.params.id)
  } catch (e) {
    console.error('Failed to load pathway flags', e)
  }
}
const allFlags = computed(() => [
  ...openActions.value.map((a) => ({
    id: `action:${a.id}`,
    title: a.title,
    statusLabel: a.status === 'REOPENED' ? 'Reopened' : 'To do',
    kind: 'action',
    source: a,
  })),
  ...pathwayFlags.value.map((f) => ({
    id: `pathway:${f.journeyId}`,
    title: f.issue,
    statusLabel: PATHWAY_STATUS_LABEL[f.status] ?? f.status,
    kind: 'pathway',
    source: f,
  })),
])

async function fetchActions() {
  const token = typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  try {
    passportActions.value = await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}/actions`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
  } catch (e) {
    console.error('Failed to load actions', e)
  }
}

async function markActionAddressed(actionId) {
  const token = typeof window !== 'undefined' ? getToken() : null
  if (!token) return
  try {
    await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}/actions/${actionId}/addressed`,
      { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } },
    )
    await fetchActions()
    if (activeTab.value === 'history') fetchHistory(true)
    closeHistoryDrawer()
  } catch (e) {
    console.error('Failed to mark action addressed', e)
  }
}

// ── Event/action detail drawer ────────────────────────────────────
const historyDrawerOpen = ref(false)
const historyDrawerLoading = ref(false)
const historyDrawerEvent = ref(null)
const historyDrawerAction = ref(null)

const historyDrawerTitle = computed(() => {
  if (historyDrawerAction.value) return historyDrawerAction.value.title
  if (historyDrawerEvent.value) return eventDisplay(historyDrawerEvent.value).title
  return ''
})

async function openHistoryEvent(e) {
  historyDrawerAction.value = null
  historyDrawerEvent.value = null
  historyDrawerOpen.value = true
  historyDrawerLoading.value = true
  const token = typeof window !== 'undefined' ? getToken() : null
  try {
    historyDrawerEvent.value = await $fetch(
      `${config.public.apiBase}/passport/${route.params.id}/history/${e.id}`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    // Action-category events (created/superseded/reopened/addressed) open
    // straight into the action's own detail rather than a raw before/after
    // diff — entityId is the PassportAction id for these event types.
    if (e.category === 'actions' && actionsById.value[e.entityId]) {
      historyDrawerAction.value = actionsById.value[e.entityId]
      historyDrawerEvent.value = null
    }
  } catch (err) {
    console.error('Failed to load event detail', err)
  } finally {
    historyDrawerLoading.value = false
  }
}

function openAction(action) {
  historyDrawerEvent.value = null
  historyDrawerAction.value = action
  historyDrawerOpen.value = true
}

function closeHistoryDrawer() {
  historyDrawerOpen.value = false
  historyDrawerEvent.value = null
  historyDrawerAction.value = null
}

// ── Display formatting ────────────────────────────────────────────
const EVENT_DISPLAY = {
  PASSPORT_CREATED: { title: 'Property Passport created', icon: 'i-lucide-house', dotClass: 'navy' },
  PASSPORT_CLAIM_SUBMITTED: { title: 'Ownership claim submitted', icon: 'i-lucide-file-pen', dotClass: 'navy' },
  PASSPORT_ACTIVATED: { title: 'Passport activated', icon: 'i-lucide-check', dotClass: 'navy' },
  PASSPORT_ARCHIVED: { title: 'Passport archived', icon: 'i-lucide-archive', dotClass: 'navy' },
  QUESTION_ANSWER_ADDED: { title: 'Information added', icon: 'i-lucide-pencil', dotClass: '' },
  QUESTION_ANSWER_CHANGED: { title: 'Information updated', icon: 'i-lucide-pencil', dotClass: '' },
  QUESTION_ANSWER_CLEARED: { title: 'Answer cleared', icon: 'i-lucide-pencil', dotClass: '' },
  SECTION_COMPLETED: { title: 'Section completed', icon: 'i-lucide-check', dotClass: '' },
  DOCUMENT_UPLOADED: { title: 'Document added', icon: 'i-lucide-file-text', dotClass: '' },
  DOCUMENT_REPLACED: { title: 'Document replaced', icon: 'i-lucide-file-text', dotClass: '' },
  DOCUMENT_REMOVED: { title: 'Document removed from view', icon: 'i-lucide-file-text', dotClass: '' },
  ACTION_CREATED: { title: 'Action added', icon: 'i-lucide-circle-alert', dotClass: 'gold', isAction: true },
  ACTION_SUPERSEDED: { title: 'Action no longer applies', icon: 'i-lucide-check', dotClass: '', isAction: true },
  ACTION_REOPENED: { title: 'Action reopened', icon: 'i-lucide-circle-alert', dotClass: 'gold', isAction: true },
  ACTION_ADDRESSED: { title: 'Action marked as addressed', icon: 'i-lucide-check', dotClass: '', isAction: true },
  COLLABORATOR_INVITED: { title: 'Collaborator invited', icon: 'i-lucide-user', dotClass: 'navy' },
  COLLABORATOR_INVITE_SENT: { title: 'Collaborator invite sent', icon: 'i-lucide-user', dotClass: 'navy' },
  COLLABORATOR_REMOVED: { title: 'Collaborator removed', icon: 'i-lucide-user', dotClass: 'navy' },
  COLLABORATOR_SCOPE_CHANGED: { title: 'Collaborator access changed', icon: 'i-lucide-user', dotClass: 'navy' },
  SHARE_LINK_CREATED: { title: 'Share link created', icon: 'i-lucide-link', dotClass: 'navy' },
  BUYER_ACCESS_GRANTED: { title: 'Buyer access granted', icon: 'i-lucide-key-round', dotClass: 'navy' },
  PASSPORT_PUBLISHED: { title: 'Passport published and live to buyers', icon: 'i-lucide-rocket', dotClass: 'navy' },
  PASSPORT_UNPUBLISHED: { title: 'Passport unpublished, back to private', icon: 'i-lucide-lock', dotClass: 'navy' },
  SECTION_VISIBILITY_CHANGED: { title: 'Section visibility changed', icon: 'i-lucide-globe', dotClass: 'navy' },
}

function formatSectionLabel(sectionId) {
  if (!sectionId) return 'Section'
  return sectionId
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/^./, (c) => c.toUpperCase())
}

function actorLabelFor(e) {
  if (e.actorType === 'SYSTEM') return 'Umovingu · System'
  if (e.actorType === 'ADMIN') return 'Umovingu · Admin'
  if (e.actorType === 'SOURCE') return 'Umovingu · Source record'
  if (e.actorType === 'COLLABORATOR') return 'Collaborator'
  return 'You · Owner'
}

function eventDisplay(e) {
  const base = EVENT_DISPLAY[e.eventType] || { title: e.eventType, icon: 'i-lucide-dot', dotClass: '' }
  let title = base.title
  if (e.sectionId && !base.isAction) title = `${formatSectionLabel(e.sectionId)}: ${base.title.toLowerCase()}`
  if (base.isAction && actionsById.value[e.entityId]) {
    title = `${actionsById.value[e.entityId].title}`
  }
  return { ...base, title, actorLabel: actorLabelFor(e) }
}

function formatRef(ref) {
  if (ref === null || ref === undefined) return 'Not answered'
  if (typeof ref === 'string') return ref
  if (typeof ref === 'object') {
    const val = ref.answerText ?? ref.answerJson ?? ref.fileUrl ?? ref
    return typeof val === 'string' ? val : JSON.stringify(val)
  }
  return String(ref)
}

const SCOPE_PERMISSION_LABEL = {
  view: 'View only',
  view_add: 'View & add information',
  view_add_update_own: 'View, add & update own information',
}

function formatScopeRef(ref) {
  if (!ref || typeof ref !== 'object') {
    return [{ label: 'Value', value: formatRef(ref) }]
  }
  const sections = !ref.sectionKeys
    ? 'Entire passport'
    : Array.isArray(ref.sectionKeys)
      ? `${ref.sectionKeys.length} section${ref.sectionKeys.length === 1 ? '' : 's'}`
      : 'Entire passport'
  const rows = [
    { label: 'Role', value: ref.role || 'Not specified' },
    { label: 'Permission', value: SCOPE_PERMISSION_LABEL[ref.permission] || ref.permission || '—' },
    { label: 'Sections', value: sections },
  ]
  if (ref.taskKeys && typeof ref.taskKeys === 'object') {
    const taskCount = Object.values(ref.taskKeys).reduce(
      (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
      0,
    )
    rows.push({ label: 'Items narrowed', value: `${taskCount} item${taskCount === 1 ? '' : 's'}` })
  }
  rows.push(
    { label: 'Passport history', value: ref.historyAccess ? 'Can view' : 'No access' },
    { label: 'Access', value: ref.expiresAt ? `Until ${new Date(ref.expiresAt).toLocaleDateString()}` : 'Until removed' },
  )
  return rows
}

function formatInviteRef(ref) {
  if (!ref || typeof ref !== 'object') {
    return [{ label: 'Value', value: formatRef(ref) }]
  }
  return [
    { label: 'Email', value: ref.email || '—' },
    { label: 'Role', value: ref.role || 'Not specified' },
  ]
}

function formatObjectRef(eventType, ref) {
  if (eventType === 'COLLABORATOR_SCOPE_CHANGED') return formatScopeRef(ref)
  if (eventType === 'COLLABORATOR_INVITE_SENT') return formatInviteRef(ref)
  return []
}

function formatHistoryTime(iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    const hh = String(d.getHours()).padStart(2, '0')
    const mm = String(d.getMinutes()).padStart(2, '0')
    return `${hh}:${mm}`
  } catch {
    return ''
  }
}

function dayLabelFor(iso) {
  const d = new Date(iso)
  const now = new Date()
  const startOfDay = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate())
  const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / 86400000)
  if (diffDays === 0) return `Today · ${d.getDate()} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]}`
  if (diffDays === 1) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined })
}

const groupedHistory = computed(() => {
  const groups = []
  let current = null
  for (const e of historyEvents.value) {
    const label = dayLabelFor(e.occurredAt)
    if (!current || current.label !== label) {
      current = { label, events: [] }
      groups.push(current)
    }
    current.events.push(e)
  }
  return groups
})
</script>

<style scoped>
/* ── Web canvas ───────────────────────────────────────────────────── */
.ppv-root {
  --color-border: #e7ecf2;
  min-height: 100dvh;
  color: #231d45;
  background: #f3f2ef;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont,
    'Segoe UI', Inter, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  /* `clip` keeps the sticky nav working. */
  overflow: clip;
  position: relative;
}

.ppv-ambient,
.ppv-mesh {
  pointer-events: none;
  position: fixed;
}

.ppv-ambient {
  border-radius: 999px;
  filter: blur(48px);
  opacity: 0.16;
}

.ppv-ambient-a {
  width: 300px;
  height: 300px;
  left: -100px;
  top: 120px;
  background: #00a19a;
}

.ppv-ambient-b {
  width: 320px;
  height: 320px;
  right: -120px;
  top: 160px;
  background: #5a4cf0;
}

.ppv-mesh {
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

.hsw-tour {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  border: 1px solid #e2f1ea;
  background: #f1f9f4;
  color: #00a19a;
  font-family: inherit;
  font-size: 17px;
  font-weight: 800;
  cursor: pointer;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  transition: background 0.18s, color 0.18s, border-color 0.18s;
}

.hsw-tour:hover {
  background: #f2faf8;
  border-color: #b2e4e1;
  color: #007e78;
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

/* ── Page head ────────────────────────────────────────────────────── */
.ppv-main {
  padding: 36px 0 60px;
}

.ppv-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.ppv-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  color: #00857f;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.ppv-kicker-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #00a19a;
  box-shadow: 0 0 0 4px rgba(0, 161, 154, 0.16);
}

.ppv-head h1 {
  margin: 0;
  color: #231d45;
  font-size: clamp(28px, 3.4vw, 40px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.02em;
}

.ppv-lede {
  margin: 14px 0 0;
  max-width: 460px;
  color: #5b6d89;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
}

.ppv-head-house {
  width: clamp(160px, 22vw, 240px);
  height: auto;
  object-fit: contain;
  flex-shrink: 0;
  margin-top: -8px;
  filter: drop-shadow(0 24px 36px rgba(31, 61, 98, 0.16));
  pointer-events: none;
  user-select: none;
}

.ppv-role-switch {
  margin-bottom: 18px;
}

.ppv-mobile-nav {
  display: none;
}

.passport-content {
  padding: 0 0 40px !important;
}

/* ── Hero bottom — stats + circular progress ring ─────────────────── */
.pp-hero-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.pp-hero-progress {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
}

.pp-hero-progress-meta {
  min-width: 0;
}

.pp-hero-progress-label {
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
  margin-bottom: 6px;
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.title {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  color: #1a1a1a;
}

.header-icons {
  display: flex;
  gap: 8px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f0f0f0;
  border: none;
  font-size: 18px;
  cursor: pointer;
}

.role-buttons {
  display: flex;
  gap: 12px;
}

.role-btn {
  flex: 1;
  padding: 10px 16px;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}

.role-btn.seller-btn.active {
  background: #00a19a;
  color: white;
  border-color: #00a19a;
}

.btn-icon {
  font-size: 16px;
}

.passport-content {
  padding: 20px;
}

.passport-cards-carousel {
  margin-bottom: 20px;
  overflow-x: auto;
  padding: 10px 0;
}

.passport-card {
  /* background: linear-gradient(135deg, #00a19a 0%, #00d4c3 100%); */
  /* border-radius: 20px; */
  padding: 24px 24px;
  color: white;
  min-width: 280px;
  /* box-shadow: 0 8px 24px rgba(0, 184, 169, 0.3); */
  position: relative;
}

.card-badge {
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(255, 255, 255, 0.25);
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.card-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
}

.house-logo {
  width: 100%;
  height: 100%;
}

.card-address {
  font-size: 18px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 4px;
}

.card-location {
  font-size: 13px;
  text-align: center;
  opacity: 0.9;
}

.property-info {
  background: white;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 0px;
}

.info-header {
  margin-bottom: 20px;
}

.address-row {
  display: flex;
  align-items: start;
  justify-content: center;
  gap: 8px;
}

.pin-icon {
  font-size: 18px;
}

.property-address-small {
  flex: 1;
  font-size: 20px;
  line-height: 25px;
  letter-spacing: -0.45px;
  font-weight: 590;
  color: #000000;
  text-align: center;
}
.property-address-small-sub {
  font-weight: 400;
  font-size: 15px;
  line-height: 20px;
  letter-spacing: -0.23px;
  color: #3c3c4399;
}
.dropdown-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
  padding: 4px;
}

.progress-label {
  font-size: 11px;
  color: #999;
  margin: 0 0 8px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  position: relative;
  flex: 1;
  height: 16px;
  background: #00a19a33;
  border-radius: 8px;
  overflow: visible;
}

.progress-fill {
  position: relative;
  height: 100%;
  background: linear-gradient(90deg, #00a19a 0%, #00d4c3 100%);
  transition: width 0.3s ease;
  border-radius: 8px;
  z-index: 2;
}

/* Dotted remaining part */
.progress-dotted {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 2px;
  transform: translateY(-50%);
  border-radius: 2px;
  background-image: repeating-linear-gradient(
    to right,
    #3c3c432e 0,
    #3c3c432e 6px,
    transparent 6px,
    transparent 12px
  );
  z-index: 1;
}

.progress-man {
  position: absolute;
  right: -5px;
  top: -35%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
}

.progress-percentage {
  font-size: 11px;
  color: #00a19a;
  font-weight: 700;
  min-width: 35px;
  text-align: right;
}
.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.collaborators {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 10px;
  border: 1px solid #3c3c432e;
  margin-bottom: 10px;
  background-color: white;
  border-radius: 32px;
}

.collaborator-avatars {
  display: flex;
  align-items: center;
  gap: 4px;
}

.avatar {
  width: 32px;
  height: 32px;
  margin-left: -8px;
}

.avatar:first-child {
  margin-left: 0;
}

.avatar-circle {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #00a19a;
  border: 2px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
  font-weight: 600;
}

.add-collaborator {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f0f0f0;
  border: 2px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #666;
  cursor: pointer;
  margin-left: -8px;
}

.collaborators-label {
  flex: 1;
  font-size: 13px;
  color: #666;
}

.add-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: none;
  border: none;
  font-size: 24px;
  color: #00a19a;
  cursor: pointer;
}

.view-toggle {
  display: flex;
  gap: 16px;
  margin: 20px auto;
}

.toggle-btn {
  flex: 1;
  padding: 12px;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
  color: #666;
}

.toggle-btn.active {
  background: #00a19a;
  color: white;
  border-color: #00a19a;
}

.steps-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}

.step-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 20px 20px 18px;
  background: #fff;
  border: 1px solid #eef2f7;
  border-radius: 18px;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 0.25s ease, border-color 0.25s ease;
  box-shadow: 0 1px 2px rgba(15, 36, 62, 0.04),
    0 8px 22px rgba(15, 36, 62, 0.05);
  position: relative;
  overflow: hidden;
}

/* Top accent bar that intensifies on hover for a premium feel */
.step-card::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 3px;
  background: linear-gradient(90deg, #00a19a 0%, #00d4c3 100%);
  opacity: 0;
  transition: opacity 0.25s ease;
}

.step-card:hover {
  transform: translateY(-4px);
  border-color: #d8ece9;
  box-shadow: 0 1px 2px rgba(15, 36, 62, 0.04),
    0 18px 38px rgba(0, 161, 154, 0.14);
}

.step-card:hover::before {
  opacity: 1;
}

.step-card:active {
  transform: translateY(-1px) scale(0.995);
}

.step-card--done::before {
  opacity: 1;
}

.step-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10px;
}

.step-icon-container {
  flex-shrink: 0;
}

.step-icon-bg {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, #f1f9f7 0%, #e9f6f4 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.step-title {
  font-size: 17.5px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: #0f2440;
}

.step-points {
  font-size: 13px;
  line-height: 18px;
  color: #00a19a;
  font-weight: 600;
  margin-top: 2px;
}

.step-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}
.step-count-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  letter-spacing: 0.01em;
  white-space: nowrap;
  line-height: 1.4;
}
.step-count-docs {
  background: #f1f9f4;
  color: #00a19a;
  border: 1px solid #e2f1ea;
}
.step-count-q {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}
.step-expiry {
  margin-top: 6px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fef3c7;
  padding: 3px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.step-expiry:hover {
  background: #fef3c7;
}

.step-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding-top: 14px;
}

.pp-my-orders-link {
  /* .steps-list is a 3-column grid; without this the link just filled
     column 1's cell instead of spanning above the cards, pushing the
     first real step-card into column 2 and leaving a blank gap. */
  grid-column: 1 / -1;
  text-align: right;
  margin-bottom: 8px;
}
.pp-my-orders-link button {
  background: none;
  border: none;
  color: #00726c;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}
.step-order-btn {
  margin-top: 10px;
  padding: 8px 14px;
  background: #fff;
  border: 1.5px solid #00a19a;
  color: #00726c;
  font-weight: 700;
  font-size: 12px;
  border-radius: 999px;
  cursor: pointer;
}

.progress-bar.small {
  height: 6px;
  flex: 1;
  background: #eef2f7;
  border-radius: 999px;
}

.progress-bar.small .progress-fill {
  border-radius: 999px;
}

.step-arrow {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #f7f9fc;
  border: 1px solid #e6ebf2;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.step-card:hover .step-arrow {
  background: #00a19a;
  border-color: #00a19a;
  color: #fff;
}

.match_publish_container {
  display: flex;
}

.match_publish_container button {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  flex: 1;
  margin: 10px 5px;
  padding: 12px;
  background: #ffffff;
  border: none;
  border-radius: 12px;
  font-weight: 400;
  font-size: 17px;
  line-height: 22px;
  letter-spacing: -0.43px;
  color: #00a19a;
  cursor: pointer;
}

.match_publish_container button.active {
  background: #00a19a;
  color: #ffffff;
}

.pp-match-badge {
  background: #fff;
  color: #00a19a;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 999px;
  margin-left: 4px;
  vertical-align: middle;
}

/* ── Tab bar ─────────────────────────────────────────── */
.pp-tab-bar {
  display: flex;
  gap: 6px;
  background: #f1f5f9;
  border-radius: 14px;
  padding: 4px;
  margin: 4px 0 16px;
}
.pp-tab {
  flex: 1;
  background: none;
  border: none;
  border-radius: 10px;
  padding: 9px 6px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition:
    background 0.18s,
    color 0.18s,
    box-shadow 0.18s;
  position: relative;
}
.pp-tab.active {
  background: white;
  color: #1f7a66;
  box-shadow:
    0 1px 4px rgba(15, 23, 42, 0.1),
    0 0 0 1px rgba(15, 23, 42, 0.04);
}
.pp-tab-icon {
  font-size: 14px;
  line-height: 1;
}
.pp-tab-label {
  font-size: 12px;
}
.pp-tab-badge {
  background: #1f7a66;
  color: white;
  font-size: 9px;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: 999px;
  line-height: 1.5;
  position: absolute;
  top: 4px;
  right: 4px;
}
.pp-tab-content {
  padding-top: 0;
}

/* ── Street tab ──────────────────────────────────────── */
.pp-vm-header {
  font-size: 13px;
  color: #5b6d84;
  line-height: 1.5;
  margin: 0 0 14px;
}

/* ── Street list ─────────────────────────────────────── */
.pp-street-list {
  background: #fff;
  border-radius: 18px;
  overflow: hidden;
  margin-bottom: 14px;
  border: 1px solid #eef2f7;
  box-shadow: 0 1px 2px rgba(15, 36, 62, 0.04),
    0 8px 22px rgba(15, 36, 62, 0.05);
}
.pp-street-row {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px 16px;
  border-bottom: 1px solid #f2f5f9;
  cursor: pointer;
  transition: background 0.18s ease;
}
.pp-street-row:last-child {
  border-bottom: none;
}
.pp-street-row:hover {
  background: #f7fbfa;
}
.pp-street-row:hover .pp-street-chev {
  color: #00a19a;
  transform: translateX(2px);
}
.pp-street-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 20px;
  flex-shrink: 0;
  background: #f1f5f9;
  box-shadow: inset 0 0 0 1px rgba(15, 36, 62, 0.05);
}
.pp-street-icon img { width: 34px; height: 34px; object-fit: contain; }
.pp-street-row.is-published .pp-street-icon {
  background: linear-gradient(135deg, #e8f7f2 0%, #d6f0ea 100%);
  box-shadow: inset 0 0 0 1px rgba(0, 161, 154, 0.18);
}
.pp-street-row.is-started .pp-street-icon {
  background: linear-gradient(135deg, #fef6e6 0%, #fdedcf 100%);
  box-shadow: inset 0 0 0 1px rgba(245, 158, 11, 0.2);
}
.pp-street-body {
  flex: 1;
  min-width: 0;
}
.pp-street-addr {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f2440;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pp-street-meta {
  font-size: 11.5px;
  color: #64748b;
  margin-top: 3px;
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}
.pp-street-type {
  font-weight: 500;
}
.pp-street-epc {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #fff;
  padding: 2px 6px;
  border-radius: 5px;
}
.pp-street-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px 4px 8px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}
.pp-street-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}
.pp-street-badge.published {
  background: #e7f6f1;
  color: #0f7a63;
}
.pp-street-badge.started {
  background: #fdf3e0;
  color: #a5680d;
}
.pp-street-badge.none {
  background: #f1f5f9;
  color: #64748b;
}
.pp-street-chev {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: #cbd5e1;
  transition: color 0.18s ease, transform 0.18s ease;
}
.pp-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 44px 20px;
  color: #64748b;
  font-size: 13px;
  text-align: center;
  background: #fff;
  border: 1px solid #eef2f7;
  border-radius: 18px;
  margin-bottom: 14px;
}

/* ── Street overview stats ───────────────────────────── */
.pp-street-stats {
  background: #fff;
  border-radius: 18px;
  padding: 18px;
  margin-bottom: 14px;
  border: 1px solid #eef2f7;
  box-shadow: 0 1px 2px rgba(15, 36, 62, 0.04),
    0 8px 22px rgba(15, 36, 62, 0.05);
}
.pp-stats-head {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 15px;
}
.pp-stats-pin {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: #00a19a;
  background: linear-gradient(135deg, #f1f9f7 0%, #e4f4f1 100%);
}
.pp-stats-pin svg {
  width: 19px;
  height: 19px;
}
.pp-stats-title {
  font-size: 15.5px;
  font-weight: 800;
  color: #0f2440;
  letter-spacing: -0.01em;
  line-height: 1.2;
}
.pp-stats-sub {
  font-size: 12px;
  color: #7688a0;
  margin-top: 1px;
}
.pp-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;
}
.pp-stat {
  border-radius: 14px;
  padding: 13px 14px;
  border: 1px solid transparent;
}
.pp-stat.brand {
  background: #f0faf8;
  border-color: #dcefeb;
}
.pp-stat.green {
  background: #f1faf3;
  border-color: #dcefe0;
}
.pp-stat.amber {
  background: #fdf7ea;
  border-color: #f4e6c6;
}
.pp-stat.grey {
  background: #f7f9fc;
  border-color: #e9eef5;
}
.pp-stat-val {
  font-size: 26px;
  font-weight: 800;
  color: #0f2440;
  letter-spacing: -0.02em;
  line-height: 1.05;
}
.pp-stat.brand .pp-stat-val {
  color: #0f8a76;
}
.pp-stat.green .pp-stat-val {
  color: #17a34a;
}
.pp-stat.amber .pp-stat-val {
  color: #b5760f;
}
.pp-stat-lbl {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
  margin-top: 4px;
}
.pp-street-tip {
  display: flex;
  gap: 9px;
  align-items: flex-start;
  font-size: 12.5px;
  color: #4a5b72;
  line-height: 1.5;
  padding: 12px 13px;
  background: #f0faf8;
  border: 1px solid #dcefeb;
  border-radius: 12px;
}
.pp-street-tip-ic {
  flex-shrink: 0;
  line-height: 1.4;
}
.pp-street-tip strong {
  color: #0f2440;
  font-weight: 700;
}

/* ── Buyers tab ──────────────────────────────────────── */
.pp-buyers-head {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 4px 2px 2px;
}
.pp-buyers-head-text { flex: 1; min-width: 0; }
.pp-buyers-illustration {
  width: 104px;
  height: 104px;
  object-fit: contain;
  flex-shrink: 0;
  margin-top: 4px;
}
.pp-buyers-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 800;
  color: #008a84;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  margin-bottom: 10px;
}
.pp-buyers-eyebrow-ic {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #e9f6f5;
  color: #008a84;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pp-buyers-eyebrow-ic svg { width: 15px; height: 15px; }
.pp-buyers-title {
  font-size: 22px;
  font-weight: 800;
  color: #231d45;
  letter-spacing: -0.5px;
  line-height: 1.15;
  margin: 0 0 10px;
}
.pp-buyers-lede {
  font-size: 13px;
  color: #4a5876;
  font-weight: 500;
  line-height: 1.5;
  margin: 0;
}
.pp-buyers-hint {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 14px 2px 12px;
  font-size: 13px;
  color: #4a5876;
  font-weight: 500;
}
.pp-buyers-hint b { color: #231d45; font-weight: 800; }
.pp-buyers-hint-ic {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: #e9f6f5;
  color: #008a84;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pp-buyers-hint-ic svg { width: 18px; height: 18px; }

.pp-buyer-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}
.pp-buyer-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 14px 14px 16px;
  background: #fff;
  border: 1px solid #e7eaee;
  border-radius: 18px;
  box-shadow: 0 3px 10px rgba(35, 29, 69, 0.05);
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.15s ease;
}
.pp-buyer-card:hover { box-shadow: 0 6px 18px rgba(35, 29, 69, 0.08); }
.pp-buyer-card:active { transform: scale(0.99); }
.pp-buyer-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00b8b0, #008a84);
  color: #fff;
  font-size: 20px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 14px rgba(0, 161, 154, 0.28);
}
.pp-buyer-info { flex: 1; min-width: 0; }
.pp-buyer-name {
  font-size: 16px;
  font-weight: 800;
  color: #231d45;
  letter-spacing: -0.3px;
  line-height: 1.15;
}
.pp-buyer-criteria {
  font-size: 12.5px;
  font-weight: 500;
  color: #4a5876;
  margin-top: 4px;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pp-buyer-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 100px;
  margin-top: 8px;
  background: #e9f6f5;
  color: #008a84;
}
.pp-buyer-pill--possible { background: #f5f7f9; color: #4a5876; }
.pp-buyer-star { width: 12px; height: 12px; }
.pp-buyer-pill--possible .pp-buyer-star { color: #9aa3b8; }
.pp-buyer-gauge {
  position: relative;
  width: 56px;
  height: 56px;
  flex-shrink: 0;
}
.pp-buyer-gauge svg { width: 100%; height: 100%; }
.pp-buyer-gauge .pp-mg-track { stroke: #e9f6f5; }
.pp-buyer-gauge .pp-mg-fill {
  transition: stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1);
}
.pp-buyer-gauge-num {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 900;
  color: #008a84;
  letter-spacing: -0.3px;
}
.pp-buyer-gauge-num small { font-size: 8px; font-weight: 800; margin-left: 1px; }
.pp-buyer-chev {
  width: 18px;
  height: 18px;
  color: #c4cbd6;
  flex-shrink: 0;
}

/* The UMU AI card scrolls here; keep it clear of the sticky nav. */
.pp-tabs-row {
  scroll-margin-top: 84px;
}

/* ── Pick up where you left off — resume CTA ──────────────────────── */
.pp-resume-cta {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  background: linear-gradient(135deg, #00a19a, #00a19a);
  color: #fff;
  border: none;
  border-radius: 14px;
  padding: 12px 14px;
  margin-bottom: 12px;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  box-shadow: 0 4px 14px rgba(0, 161, 154, 0.28);
  transition: transform 0.12s ease, box-shadow 0.15s ease;
}
.pp-resume-cta:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 22px rgba(0, 161, 154, 0.34);
}
.pp-resume-ic {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.2);
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 800;
  flex-shrink: 0;
}
.pp-resume-ic-img {
  width: 26px;
  height: 26px;
  object-fit: contain;
}
.pp-resume-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.pp-resume-title {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.pp-resume-sub {
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.78);
  margin-top: 1px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pp-resume-chev {
  font-size: 20px;
  font-weight: 600;
  opacity: 0.7;
  flex-shrink: 0;
}

/* ── Premium Passport hero (prototype-matching) ───────────────────── */
.pp-hero {
  background:
    radial-gradient(
      circle at 18% 30%,
      rgba(0, 161, 154, 0.08),
      transparent 50%
    ),
    radial-gradient(circle at 90% 90%, rgba(35, 29, 69, 0.04), transparent 50%),
    linear-gradient(180deg, #f4fbfa 0%, #fff 100%);
  border: 1px solid #e2f1ea;
  border-radius: 22px;
  padding: 24px 26px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 26px;
  position: relative;
  overflow: hidden;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.9) inset,
    0 18px 40px rgba(31, 61, 98, 0.08);
}
.pp-hero-glow {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  background: radial-gradient(circle, rgba(0, 161, 154, 0.18), transparent 70%);
  border-radius: 50%;
  pointer-events: none;
}
.pp-hero-book {
  width: 132px;
  flex-shrink: 0;
  display: flex;
  align-items: stretch;
  justify-content: center;
  filter: drop-shadow(0 12px 26px rgba(0, 140, 134, 0.3));
}
.pp-hero-book :deep(.passport-card) {
  padding: 0;
  margin: 0;
  width: 100%;
  min-width: 0;
}
.pp-hero-book :deep(.passport-container) {
  width: 100%;
  height: 172px;
}
.pp-hero-book :deep(.passport-image) {
  width: 100%;
  height: 100%;
}
.pp-hero-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  z-index: 1;
}
.pp-hero-eyebrow {
  font-size: 10.5px;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #00a19a;
  margin-bottom: 5px;
}
.pp-hero-addr-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.pp-hero-addr-text {
  flex: 0 1 auto;
  min-width: 0;
}
.pp-hero-addr-l1 {
  font-size: 22px;
  font-weight: 900;
  color: #231d45;
  letter-spacing: -0.02em;
  line-height: 1.15;
}
.pp-hero-addr-l2 {
  font-size: 13px;
  color: #94a3b8;
  margin-top: 3px;
}
.pp-hero-switch {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #f1f9f4;
  border: 1px solid #e2f1ea;
  color: #00a19a;
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
}
.pp-hero-stats {
  display: flex;
  align-items: center;
  gap: 0;
}
.pp-hero-stat {
  text-align: center;
  padding: 0 22px;
}
.pp-hero-stat:first-child {
  padding-left: 0;
}
.pp-hero-stat + .pp-hero-stat {
  border-left: 1px solid rgba(35, 29, 69, 0.1);
}
.pp-hero-stat-val {
  font-size: 24px;
  font-weight: 900;
  color: #231d45;
  line-height: 1;
  letter-spacing: -0.02em;
}
.pp-hero-stat-val--ready {
  color: #00a19a;
}
.pp-hero-stat-lbl {
  font-size: 10px;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-top: 5px;
  font-weight: 800;
}

.pp-hero-dash {
  margin-top: 10px;
}
.pp-hero-dash-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.pp-hero-dash-label {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #4a5568;
}
.pp-hero-dash-pct {
  color: #00a19a;
  font-weight: 800;
  font-size: 13px;
  letter-spacing: -0.01em;
}
.pp-hero-dash-bar {
  height: 6px;
  background: #eef0f6;
  border-radius: 999px;
  position: relative;
  overflow: visible;
}
.pp-hero-dash-fill {
  height: 100%;
  background: linear-gradient(90deg, #00a19a, #00b5ad);
  border-radius: 999px;
  transition: width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
}
.pp-hero-dash-man {
  position: absolute;
  right: -10px;
  top: 50%;
  transform: translateY(-50%);
  width: 22px !important;
  height: 22px !important;
  pointer-events: none;
}
.pp-hero-dash-issued {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 9.5px;
  color: #94a3b8;
  font-weight: 600;
  margin-top: 7px;
  letter-spacing: 0.02em;
}
.pp-hero-dash-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #00a19a;
  box-shadow: 0 0 0 2.5px #f1f9f4;
}

/* ── Action row (Match to Buyers + Publish) ────────────────────── */
.pp-action-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}
.pp-action-btn {
  border: none;
  border-radius: 12px;
  padding: 11px 12px;
  cursor: pointer;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition:
    transform 0.1s,
    box-shadow 0.15s;
}
.pp-action-btn:active {
  transform: scale(0.98);
}
.pp-action-outline {
  background: #fff;
  color: #231d45;
  border: 1.5px solid #eef0f6;
}
.pp-action-outline:hover {
  border-color: #e2f1ea;
}
.pp-action-primary {
  background: #00a19a;
  color: #fff;
  box-shadow: 0 4px 14px rgba(0, 161, 154, 0.28);
}
.pp-action-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
.pp-action-loading {
  opacity: 0.85;
}
.pp-action-badge {
  background: #00a19a;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 999px;
  margin-left: 2px;
}

/* ── Sub-tabs ──────────────────────────────────────────────────── */
.pp-subtabs {
  display: flex;
  background: #fff;
  border: 1px solid #eef0f6;
  border-radius: 12px;
  padding: 4px;
  margin-bottom: 12px;
}
.pp-subtab {
  flex: 1;
  border: none;
  background: transparent;
  padding: 9px 8px;
  border-radius: 9px;
  cursor: pointer;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition:
    background 0.15s,
    color 0.15s;
}
.pp-subtab.active {
  background: #00a19a;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 161, 154, 0.28);
}
/* Illustrated tab icons. They're teal-on-white artwork, so on the active
   (teal) chip they get a white plate to keep the shape readable. */
.pp-subtab-ic {
  width: 20px;
  height: 20px;
  object-fit: contain;
  flex-shrink: 0;
}
.pp-subtab.active .pp-subtab-ic {
  background: #fff;
  border-radius: 50%;
  padding: 2px;
  box-sizing: border-box;
}
.pp-subtab-badge {
  background: #fff;
  color: #00a19a;
  font-size: 10px;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 999px;
  margin-left: 2px;
}
.pp-subtab:not(.active) .pp-subtab-badge {
  background: #00a19a;
  color: #fff;
}

/* ── Vault tab ─────────────────────────────────────────────────── */
.vault-legend { margin: 8px 0 6px; padding: 14px; background: #f5f6fa; border: 1px solid #e4e5ed; border-radius: 13px; }
.vault-legend-t { font-size: 14px; font-weight: 800; color: #231d45; margin-bottom: 6px; }
.vault-legend-body { font-size: 12px; font-weight: 500; color: #6b7089; line-height: 1.5; margin: 0; }
.vault-count { padding: 6px 0 4px; font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #6b7089; }
.pp-vault-tiles { display: flex; flex-wrap: wrap; gap: 10px; padding: 0; margin-bottom: 10px; }
.pp-vault-tile {
  flex: 1 1 calc(50% - 5px);
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  background: #fff;
  border: 1px solid #f0f2f5;
  border-radius: 14px;
  text-decoration: none;
}
.pp-vault-tile-icon { display: inline-flex; width: 28px; height: 28px; }
.pp-vault-tile-icon img { width: 100%; height: 100%; object-fit: contain; display: block; }
.pp-vault-tile-label { font-size: 0.8125rem; font-weight: 700; color: #231d45; }
.pp-vault-tile-sub { font-size: 0.6875rem; color: #6b7089; line-height: 1.4; }
.pp-vault-shared-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 14px;
  background: #fff;
  border: 1px solid #f0f2f5;
  border-radius: 14px;
  font-size: 0.8125rem;
  font-weight: 700;
  color: #231d45;
  text-decoration: none;
}
.vault-legend-row { display: flex; align-items: flex-start; gap: 9px; font-size: 0.6875rem; font-weight: 600; color: #6b7089; line-height: 1.45; }
.vault-legend-row + .vault-legend-row { margin-top: 7px; }
.vault-legend-ico { width: 22px; height: 22px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 0.6875rem; color: #fff; flex-shrink: 0; overflow: hidden; }
.vault-legend-ico img { width: 100%; height: 100%; object-fit: contain; display: block; }
.vault-legend-ico.private { background: #6b7089; }
.vault-legend-ico.public { background: #00a19a; }
.vault-legend-row b { color: #231d45; font-weight: 800; }
.vault-row { display: flex; align-items: flex-start; gap: 12px; margin: 0 0 10px; padding: 14px; background: #fff; border: 1px solid #e4e5ed; border-radius: 14px; box-shadow: 0 2px 8px rgba(35, 29, 69, 0.05); }
.vault-ico { width: 40px; height: 40px; border-radius: 11px; background: #e5f4f2; color: #008a84; display: flex; align-items: center; justify-content: center; font-size: 1.125rem; flex-shrink: 0; overflow: hidden; }
.vault-ico img { width: 26px; height: 26px; object-fit: contain; display: block; }
.vault-info { flex: 1; min-width: 0; }
.vault-name { font-size: 0.875rem; font-weight: 800; color: #231d45; }
.vault-vis-meta { font-size: 0.6563rem; font-weight: 700; margin-top: 3px; line-height: 1.35; }
.vault-row.public .vault-vis-meta { color: #008a84; }
.vault-row.private .vault-vis-meta { color: #6b7089; }
.vis-seg { display: flex; gap: 2px; background: #f5f6fa; border: 1px solid #e4e5ed; border-radius: 100px; padding: 3px; flex-shrink: 0; align-self: center; }
.vis-opt { display: flex; align-items: center; gap: 4px; padding: 6px 11px; border-radius: 100px; font-size: 0.6875rem; font-weight: 800; color: #6b7089; cursor: pointer; transition: all 0.12s; }
.vis-opt:hover { color: #231d45; }
.vis-opt.on { color: #fff; }
.vis-opt.on.private { background: #6b7089; }
.vis-opt.on.public { background: #00a19a; }
.inline-ic { width: 12px; height: 12px; object-fit: contain; vertical-align: -1px; display: inline-block; }
.vault-group-h { margin: 16px 0 8px; font-size: 11px; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; color: #9c98ad; }
.vault-doc-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 10px;
  padding: 14px;
  background: #fff;
  border: 1px solid #e4e5ed;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(35, 29, 69, 0.05);
  cursor: pointer;
  transition: border-color 0.15s;
}
.vault-doc-row:hover { border-color: #00a19a; }
.vault-doc-ic { width: 38px; height: 38px; border-radius: 11px; background: #e5f4f2; color: #008a84; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.vault-doc-info { flex: 1; min-width: 0; }
.vault-doc-name { font-size: 14px; font-weight: 800; color: #231d45; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.vault-doc-meta { font-size: 11px; color: #9c98ad; margin-top: 2px; }
.vault-doc-badge {
  flex-shrink: 0;
  font-size: 10.5px;
  font-weight: 800;
  padding: 5px 10px;
  border-radius: 100px;
  white-space: nowrap;
}
.badge-private { background: #f1f0f6; color: #6b7089; }
.badge-selected { background: rgba(217, 154, 43, 0.16); color: #c98a1e; }
.badge-eligible { background: rgba(0, 161, 154, 0.12); color: #008a84; }
.badge-published { background: rgba(21, 128, 61, 0.12); color: #15803d; }
.vault-doc-chevron { width: 16px; height: 16px; color: #c9c7d4; flex-shrink: 0; }

/* ── Timeline tab ──────────────────────────────────────────────── */
.tl-intro { margin: 8px 0 0; padding: 13px 15px; background: #f2faf8; border: 1px solid #e5f4f2; border-radius: 13px; font-size: 12px; font-weight: 600; color: #6b7089; line-height: 1.55; display: flex; gap: 9px; align-items: flex-start; }
.tl-intro .lockico { font-size: 16px; flex-shrink: 0; }
.tl-intro b { color: #008a84; font-weight: 800; }
.tl-stage { margin: 14px 0 0; padding: 16px 14px 12px; background: #fff; border: 1px solid #e4e5ed; border-radius: 16px; box-shadow: 0 2px 8px rgba(35, 29, 69, 0.05); }
.tl-stage-h { font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #a8a9ad; margin-bottom: 14px; }
.tl-steps { display: flex; align-items: flex-start; }
.tl-step { flex: 1; display: flex; flex-direction: column; align-items: center; position: relative; }
.tl-step::before { content: ''; position: absolute; top: 9px; left: -50%; width: 100%; height: 2.5px; background: #e4e5ed; z-index: 0; }
.tl-step:first-child::before { display: none; }
.tl-step.done::before,
.tl-step.now::before { background: #00a19a; }
.tl-dot { width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 2.5px solid #e4e5ed; z-index: 1; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 900; color: #a8a9ad; }
.tl-step.done .tl-dot { background: #00a19a; border-color: #00a19a; color: #fff; }
.tl-step.now .tl-dot { border-color: #00a19a; color: #008a84; box-shadow: 0 0 0 4px #e5f4f2; }
.tl-step-lbl { font-size: 9px; font-weight: 800; color: #a8a9ad; margin-top: 7px; text-align: center; line-height: 1.2; letter-spacing: 0.2px; }
.tl-step.done .tl-step-lbl,
.tl-step.now .tl-step-lbl { color: #231d45; }
.tl-list-h { padding: 18px 0 6px; font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #a8a9ad; }
.tl-item { display: flex; gap: 12px; margin: 0; padding: 4px 0; position: relative; }
.tl-rail { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
.tl-rail-dot { width: 34px; height: 34px; border-radius: 11px; background: #e5f4f2; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; z-index: 1; }
.tl-rail-line { width: 2px; flex: 1; background: #e4e5ed; margin: 4px 0; min-height: 14px; }
.tl-item:last-child .tl-rail-line { display: none; }
.tl-card { flex: 1; min-width: 0; background: #fff; border: 1px solid #e4e5ed; border-radius: 14px; box-shadow: 0 2px 8px rgba(35, 29, 69, 0.05); padding: 12px 14px; margin-bottom: 12px; }
.tl-card-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.tl-title { font-size: 13.5px; font-weight: 800; color: #231d45; letter-spacing: -0.2px; line-height: 1.25; }
.tl-time { font-size: 10px; font-weight: 700; color: #a8a9ad; white-space: nowrap; flex-shrink: 0; }
.tl-who { font-size: 11px; font-weight: 600; color: #6b7089; margin-top: 2px; }
.tl-stamp { display: inline-flex; align-items: center; gap: 6px; margin-top: 9px; padding: 5px 9px; background: #f2faf8; border: 1px solid #e5f4f2; border-radius: 8px; }
.tl-stamp-lock { font-size: 11px; }
.tl-stamp-txt { font-family: 'SFMono-Regular', Menlo, Consolas, monospace; font-size: 10px; font-weight: 700; color: #008a84; letter-spacing: 0.3px; }
.tl-stamp-verif { font-size: 9px; font-weight: 800; color: #008a84; letter-spacing: 0.4px; text-transform: uppercase; margin-left: 2px; }

/* ── History tab (replaces Timeline) ─────────────────────────────── */
.hist-intro { margin: 8px 0 18px; }
.hist-intro h3 { margin: 0 0 6px; font-size: 18px; color: #231d45; letter-spacing: -0.3px; }
.hist-intro p { margin: 0; font-size: 12.5px; color: #6b7089; line-height: 1.6; }
.hist-layout { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 18px; }
@media (max-width: 860px) { .hist-layout { grid-template-columns: 1fr; } }
.hist-feed { min-width: 0; }
.hist-filters { display: flex; gap: 7px; flex-wrap: wrap; margin: 0 0 18px; }
.hist-filter { border: 1px solid #e4e5ed; border-radius: 22px; background: #fff; color: #686477; font-size: 11px; font-weight: 700; padding: 8px 13px; cursor: pointer; }
.hist-filter.on { background: #231d45; color: #fff; border-color: #231d45; }
.hist-day { font-size: 10px; text-transform: uppercase; letter-spacing: 1.2px; font-weight: 800; color: #a8a9ad; margin: 18px 0 10px; }
.hist-day:first-child { margin-top: 0; }
.hist-item { position: relative; display: flex; gap: 12px; padding: 0 0 14px; }
.hist-dot { width: 26px; height: 26px; border-radius: 9px; background: #eaf8f7; color: #008b85; display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; }
.hist-dot.gold { background: #fff5e5; color: #a87d32; }
.hist-dot.navy { background: #eeedf4; color: #231d45; }
.hist-dot :deep(svg) { width: 14px; height: 14px; }
.hist-entry { flex: 1; min-width: 0; border: 1px solid #e4e5ed; border-radius: 13px; padding: 13px 15px; background: #fff; }
.hist-entry-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.hist-entry-top b { color: #231d45; font-size: 13px; line-height: 1.35; }
.hist-time { white-space: nowrap; color: #a8a9ad; font-size: 10px; font-weight: 700; flex-shrink: 0; }
.hist-by { margin: 6px 0 0; color: #777382; font-size: 11px; }
.hist-view { border: 0; background: none; color: #007f79; padding: 0; font-size: 11px; font-weight: 800; margin-top: 9px; cursor: pointer; }
.hist-loadmore { display: block; margin: 8px auto 0; border: 1px solid #e4e5ed; background: #fff; color: #231d45; font-weight: 700; font-size: 12px; padding: 10px 18px; border-radius: 10px; cursor: pointer; }
.hist-side { display: flex; flex-direction: column; gap: 16px; }
.hist-panel { background: #fff; border: 1px solid #e4e5ed; border-radius: 16px; padding: 20px; }
.hist-panel h3 { margin: 0 0 6px; font-size: 14px; color: #231d45; }
.hist-panel p { margin: 0; font-size: 11px; color: #6b7089; line-height: 1.6; }
.hist-panel-empty { font-size: 11px; color: #a8a9ad; margin-top: 10px; }
.hist-panel--privacy { background: #f0faf9; border-color: #d9f0ed; }
.hist-lock { font-size: 20px; margin-bottom: 10px; }
.hist-todo { display: flex; gap: 10px; margin-top: 15px; align-items: flex-start; }
.hist-todo-icon { width: 22px; height: 22px; flex: none; border-radius: 7px; background: #fff4df; color: #98702b; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 12px; }
.hist-todo b { font-size: 11px; line-height: 1.4; color: #231d45; display: block; }
.hist-todo small { display: block; color: #6b7089; margin-top: 2px; font-size: 10px; }
.hist-link { border: 0; background: none; color: #007f79; font-size: 11px; font-weight: 800; padding: 0; margin-top: 16px; cursor: pointer; }
.hist-overlay { position: fixed; inset: 0; background: rgba(24, 19, 43, 0.66); z-index: 60; display: flex; justify-content: flex-end; }
.hist-drawer { background: #fff; width: min(100%, 460px); height: 100%; overflow: auto; box-shadow: -12px 0 40px rgba(23, 19, 38, 0.23); padding: 26px 28px 40px; }
.hist-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; border-bottom: 1px solid #e4e5ed; padding-bottom: 16px; }
.hist-drawer-head h2 { margin: 0; color: #231d45; font-size: 19px; letter-spacing: -0.4px; }
.hist-drawer-close { background: #f2f1f3; border: 0; border-radius: 9px; width: 32px; height: 32px; color: #231d45; font-size: 18px; cursor: pointer; flex-shrink: 0; }
.hist-drawer-body { padding-top: 18px; font-size: 12px; line-height: 1.65; color: #5b5869; }
.hist-record { border: 1px solid #e4e5ed; border-radius: 11px; padding: 13px 15px; margin: 10px 0; }
.hist-record small { display: block; color: #87838f; font-weight: 700; margin-bottom: 4px; font-size: 10px; letter-spacing: 0.4px; }
.hist-record strong { color: #231d45; }
.hist-row { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid #e4e5ed; font-size: 12px; }
.hist-row b { color: #231d45; text-align: right; }
.hist-scope-row { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; font-size: 11px; }
.hist-scope-row b { color: #231d45; text-align: right; }
.hist-steps { border: 1px solid #f0e4ca; background: #fffaf0; border-radius: 10px; padding: 13px 15px; margin: 12px 0; }
.hist-steps small { display: block; color: #87838f; font-weight: 700; margin-bottom: 8px; font-size: 10px; letter-spacing: 0.4px; }
.hist-steps label { display: flex; gap: 8px; align-items: flex-start; font-size: 12px; margin: 7px 0; color: #5b5869; }
.hist-primary { border: 0; background: #00a19a; color: #fff; font-weight: 800; padding: 11px 16px; border-radius: 10px; margin-top: 14px; cursor: pointer; }
.hist-fineprint { font-size: 10.5px; color: #a8a9ad; margin-top: 10px; }

/* ── Section cards ─────────────────────────────────────────────── */
.pp-sections-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.pp-section-card {
  background: #fff;
  border: 1px solid #eef0f6;
  border-radius: 14px;
  padding: 0 14px;
  box-shadow:
    0 1px 3px rgba(35, 29, 69, 0.06),
    0 2px 8px rgba(35, 29, 69, 0.04);
  transition:
    border-color 0.15s,
    transform 0.1s;
  cursor: pointer;
}
.pp-section-card:hover {
  border-color: #e2f1ea;
}
.pp-section-card:active {
  transform: scale(0.99);
}
.pp-section-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 0;
}
.pp-section-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(140deg, #f3fbfa 0%, #f1f9f4 100%);
  border: 1px solid #e2f1ea;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: #00a19a;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
}
.pp-section-body {
  flex: 1;
  min-width: 0;
}
.pp-section-name {
  font-size: 14px;
  font-weight: 700;
  color: #231d45;
}
.pp-section-meta {
  font-size: 11.5px;
  color: #94a3b8;
  margin-top: 2px;
}
.pp-section-progress {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
}
.pp-section-pct {
  font-size: 11px;
  font-weight: 800;
  background: #f1f9f4;
  color: #00a19a;
  border: 1px solid #e2f1ea;
  padding: 3px 9px;
  border-radius: 999px;
}
.pp-section-pct.zero {
  background: #f1f5f9;
  color: #94a3b8;
  border-color: #eef0f6;
}
.pp-section-pct.full {
  background: #d1fae5;
  color: #1f7a66;
  border-color: #a7f3d0;
}
.pp-section-chev {
  color: #94a3b8;
  font-size: 18px;
  font-weight: 600;
  flex-shrink: 0;
}

/* ── Responsive ───────────────────────────────────────────────────── */
@media (max-width: 980px) {
  .ppv-head-house {
    width: 150px;
  }

  .steps-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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

  .ppv-main {
    padding-top: 26px;
    padding-bottom: 96px;
  }

  .ppv-mobile-nav {
    display: block;
  }

  .ppv-head-house {
    display: none;
  }

  .pp-hero {
    flex-direction: column;
    align-items: stretch;
    gap: 18px;
  }

  .pp-hero-book {
    width: 120px;
  }
}

@media (max-width: 640px) {
  .hsw-shell {
    width: calc(100% - 24px);
  }

  .steps-list {
    grid-template-columns: 1fr;
  }

  .pp-hero-bottom {
    gap: 14px;
  }

  .pp-hero-stat {
    padding: 0 14px;
  }
}

/* ══════════════════════════════════════════════════════════════════════
   REDESIGN — target look: dark hero, inline actions, combined tab row,
   verified-sections header, refined section cards. Overrides above.
   ══════════════════════════════════════════════════════════════════════ */

/* ── Page head — role switch sits at top-right ─────────────────────── */
.ppv-head {
  align-items: center;
  margin-bottom: 22px;
}
.ppv-lede {
  max-width: 520px;
}
.ppv-kicker-line {
  width: 20px;
  height: 2px;
  border-radius: 2px;
  background: #00a19a;
}

/* Compact, pill-style segmented switches (role + list/map) */
.ppv-role-switch {
  margin-bottom: 0;
  flex-shrink: 0;
  display: inline-flex;
}
.ppv-role-switch :deep(.switch-container),
.view-toggle :deep(.switch-container) {
  width: auto;
  display: inline-flex;
  padding: 4px;
  border-radius: 999px;
  border: 1px solid #e6e3dd;
  background: #fff;
}
.ppv-role-switch :deep(.switch-btn),
.view-toggle :deep(.switch-btn) {
  flex: 0 0 auto;
  border-radius: 999px !important;
  font-size: 14px;
  font-weight: 700;
  color: #6b6885;
  padding: 8px 22px;
}
.ppv-role-switch :deep(.btn-icon) {
  display: none;
}
.ppv-role-switch :deep(.switch-btn:not(.active)),
.view-toggle :deep(.switch-btn:not(.active)) {
  background: transparent;
}
.ppv-role-switch :deep(.switch-btn.active) {
  background: #231d45;
  color: #fff;
}
.view-toggle {
  margin: 0;
}
/* Track hugs the segments: thin even padding, a small gap between them, and
   one fixed height so the active segment (whose icon sits on a white plate)
   isn't taller than the inactive one. */
.view-toggle :deep(.switch-container) {
  background: #fff;
  padding: 3px;
  gap: 3px;
  align-items: stretch;
}
.view-toggle :deep(.switch-btn) {
  box-sizing: border-box;
  height: 36px;
  font-size: 13.5px;
  padding: 0 18px;
  gap: 8px;
  color: #00a19a;
}
.view-toggle :deep(.btn-icon) {
  width: 22px;
  height: 22px;
  justify-content: center;
  box-sizing: border-box;
}
.view-toggle :deep(.btn-icon) {
  display: inline-flex;
  align-items: center;
}
.view-toggle :deep(.btn-icon img) {
  width: 16px;
  height: 16px;
  object-fit: contain;
}
.view-toggle :deep(.switch-btn:not(.active)) {
  background: #e6f8f7;
  color: #00a19a;
}
.view-toggle :deep(.switch-btn.active) {
  background: #00a19a;
  color: #fff;
  box-shadow: 0 1px 4px rgba(0, 161, 154, 0.28);
}
/* Active button sits on teal. Inverting the PNG to a flat white silhouette
   erased the list glyph's detail, so the icon keeps its own colours and sits
   on the white plate the switch adds. */
.view-toggle :deep(.switch-btn.active .btn-icon img) {
  filter: none;
}

/* ── Dark hero ─────────────────────────────────────────────────────── */
.pp-hero {
  /* One flat colour, no glows (user request 2026-10-07). */
  background: #231d45;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 24px;
  padding: 30px 34px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 34px;
  overflow: hidden;
  box-shadow: 0 26px 64px rgba(13, 9, 36, 0.3);
}
.pp-hero-book {
  /* The book is the page's hero object and the address is printed on it, so
     it has to be big enough for PassportCard's auto-fit to land the address
     above its font-size floor - below ~200px long addresses crowd the cover
     edges. Height stays auto so each cover keeps its own proportions. */
  width: 220px;
  flex-shrink: 0;
  filter: drop-shadow(0 18px 26px rgba(0, 0, 0, 0.32));
}
/* Let the book render at its natural 965×1362 aspect ratio so the baked-in
   layout and the overlaid address stay aligned (a forced fixed height was
   letterboxing the image and pushing the address text past its edges). */
.pp-hero-book :deep(.passport-card) {
  margin: 0;
}
.pp-hero-book :deep(.passport-container) {
  width: 100%;
  height: auto;
}
.pp-hero-book :deep(.passport-image) {
  width: 100%;
  height: auto;
}
.pp-hero-main {
  flex: 1;
  min-width: 0;
}
.pp-hero-eyebrow {
  color: #38dccc;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  margin-bottom: 9px;
}
.pp-hero-addr-l1 {
  color: #fff;
  font-size: 27px;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.1;
}
.pp-hero-addr-l2 {
  color: #b6b1d6;
  font-size: 13.5px;
  margin-top: 5px;
}
.pp-hero-addr-l1-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pp-hero-switch {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  /* a V's visual weight is at its wide top, so it reads high when centred
     exactly; drop it 1px to the optical centre */
  padding: 2px 0 0;
  box-sizing: border-box;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #d7d3ee;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.16s, border-color 0.16s, color 0.16s, transform 0.16s;
}
.pp-hero-switch svg {
  width: 16px;
  height: 16px;
}
.pp-hero-switch:hover {
  background: rgba(47, 208, 198, 0.16);
  border-color: rgba(47, 208, 198, 0.5);
  color: #2fd0c6;
  transform: translateY(-1px);
}
.pp-hero-stats {
  margin-top: 20px;
}
.pp-hero-stat-val {
  color: #fff;
  font-size: 26px;
}
.pp-hero-stat-lbl {
  color: #8f8ab0;
}
.pp-hero-stat:first-child {
  padding-left: 0;
}
.pp-hero-stat + .pp-hero-stat {
  border-left: 1px solid rgba(255, 255, 255, 0.1);
}

.pp-hero-actions {
  display: flex;
  gap: 10px;
  margin-top: 22px;
}
.pp-hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: none;
  border-radius: 12px;
  padding: 11px 18px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.18s ease, background 0.18s ease;
}
.pp-hero-btn:active {
  transform: scale(0.98);
}
.pp-hero-btn--primary {
  background: #00a19a;
  color: #fff;
  /* Flat, no teal glow (user request 2026-10-07). */
  box-shadow: none;
}
.pp-hero-btn--primary:hover {
  background: #00b3ab;
}
.pp-hero-btn--primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
.pp-hero-btn--ghost {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.16);
}
.pp-hero-btn--ghost:hover {
  background: rgba(255, 255, 255, 0.13);
}
.pp-hero-btn-ic {
  width: 20px;
  height: 20px;
  object-fit: contain;
  flex-shrink: 0;
}
.pp-hero-btn-badge {
  background: #00d4c3;
  color: #0d0924;
  font-size: 11px;
  font-weight: 900;
  padding: 1px 7px;
  border-radius: 999px;
}

/* ── Publish-readiness band — amber on purpose, so it never reads as a
      second copy of the teal completion ring in the hero above it. ─── */
.pp-ready {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  margin-bottom: 16px;
  padding: 16px 20px;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  border-radius: 18px;
  background: linear-gradient(180deg, #fffaf1 0%, #fff7e8 100%);
  border: 1px solid #fbe4bd;
  box-shadow: 0 8px 22px rgba(180, 83, 9, 0.06);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.pp-ready:hover {
  border-color: #f5cf94;
  box-shadow: 0 10px 26px rgba(180, 83, 9, 0.11);
}
.pp-ready-ic {
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 20px;
  color: #b45309;
  background: #fff1d9;
  border: 1px solid #fbe4bd;
}
.pp-ready-body {
  flex: 1;
  min-width: 0;
  display: block;
}
.pp-ready-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 7px;
}
.pp-ready-label {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #92400e;
}
.pp-ready-pct {
  font-size: 15px;
  font-weight: 800;
  color: #b45309;
}
.pp-ready-bar {
  display: block;
  height: 6px;
  border-radius: 999px;
  background: #fdead0;
  overflow: hidden;
}
.pp-ready-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
  transition: width 0.4s ease;
}
.pp-ready-note {
  display: block;
  margin-top: 8px;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.45;
  color: #92400e;
}
.pp-ready-chev {
  flex-shrink: 0;
  font-size: 18px;
  color: #c98a3c;
}

.pp-empty-ic {
  font-size: 30px;
  line-height: 1;
  margin-bottom: 10px;
  color: #b6b1d6;
}

/* ── Tabs row (sections/street/buyers · list/map) ──────────────────── */
.pp-tabs-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 10px 0 20px;
}
.pp-subtabs {
  display: inline-flex;
  align-items: stretch;
  width: auto;
  border: 1px solid #e6e3dd;
  border-radius: 999px;
  padding: 3px;
  gap: 2px;
  margin-bottom: 0;
}
/* Fixed height keeps every tab the same size whether or not it has a badge
   or the white icon plate, so the gap to the track is even on all sides. */
.pp-subtab {
  flex: 0 0 auto;
  box-sizing: border-box;
  height: 38px;
  border-radius: 999px;
  padding: 0 18px;
}
.pp-subtab.active {
  box-shadow: none;
}
.pp-subtab-badge {
  line-height: 16px;
  min-width: 18px;
  text-align: center;
  box-sizing: border-box;
}

/* ── Resume banner — dark ──────────────────────────────────────────── */
.pp-resume-cta {
  background: linear-gradient(135deg, #241e4c, #14102f 70%);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 15px 18px;
  box-shadow: 0 12px 32px rgba(20, 16, 47, 0.26);
  margin-bottom: 4px;
}
.pp-resume-cta:hover {
  box-shadow: 0 16px 40px rgba(20, 16, 47, 0.32);
}
.pp-resume-ic {
  background: rgba(0, 212, 195, 0.16);
  color: #3fe0d2;
}
.pp-resume-sub {
  color: rgba(255, 255, 255, 0.6);
}
/* A white button on the navy banner, rather than bare teal text, so the
   action reads as the thing to press. */
.pp-resume-continue {
  display: inline-flex;
  align-items: center;
  padding: 9px 16px;
  border-radius: 10px;
  background: #fff;
  color: #231d45;
  font-size: 13px;
  font-weight: 800;
  flex-shrink: 0;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}
.pp-resume-cta:hover .pp-resume-continue {
  transform: translateX(2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.24);
}

/* ── Verified-sections header ──────────────────────────────────────── */
.pp-sec-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin: 22px 0 16px;
}
.pp-sec-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #00857f;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 8px;
}
.pp-sec-title {
  margin: 0;
  color: #1b2340;
  font-size: clamp(20px, 2.4vw, 26px);
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.1;
}
.pp-sec-complete {
  flex-shrink: 0;
  background: #fff;
  border: 1px solid #e6e3dd;
  color: #5b6d89;
  font-size: 12.5px;
  font-weight: 800;
  padding: 8px 15px;
  border-radius: 999px;
  white-space: nowrap;
}

/* ── Section cards — refined ───────────────────────────────────────── */
/* The illustration is the hero of the card: big, straight on the white
   card with no tinted tile behind it. The copy steps down from it. */
.step-icon-bg {
  width: 64px;
  height: 64px;
  border-radius: 0;
  background: none;
}
.step-icon-img {
  width: 64px;
  height: 64px;
  object-fit: contain;
  transition: transform 0.26s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.step-card:hover .step-icon-img {
  transform: scale(1.06) rotate(-3deg);
}
.step-arrow-ic {
  width: 14px;
  height: 14px;
}
.step-points {
  color: #6b7489;
  font-weight: 600;
}
.step-count-pill :deep(svg),
.step-count-pill :deep(.iconify),
.step-expiry :deep(svg),
.step-expiry :deep(.iconify) {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
}
.step-progress .progress-percentage {
  font-size: 13px;
  min-width: 40px;
}
.step-count-docs,
.step-count-q {
  background: #f3f4f8;
  color: #5b6478;
  border: 1px solid #eceef3;
}

/* ── Responsive ────────────────────────────────────────────────────── */
@media (max-width: 899px) {
  .pp-hero {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
    padding: 22px;
  }
  .pp-hero-book {
    width: 144px;
    align-self: center;
  }
  .pp-tabs-row {
    flex-wrap: wrap;
  }
  .ppv-head {
    align-items: flex-start;
  }
}

/* ── Passport progress bar on the dark hero ──────────────────────────
   The base .pp-hero-dash rules above were written for a light card; the
   hero is navy, so the label, track and caption need inverting. */
.pp-hero-main .pp-hero-dash {
  margin-top: 18px;
  max-width: 420px;
}
.pp-hero-main .pp-hero-dash-label {
  color: rgba(255, 255, 255, 0.62);
  font-size: 10px;
  letter-spacing: 0.1em;
}
.pp-hero-main .pp-hero-dash-pct {
  color: #2fd0c6;
  font-size: 14px;
}
.pp-hero-main .pp-hero-dash-bar {
  height: 7px;
  background: rgba(255, 255, 255, 0.12);
}
.pp-hero-main .pp-hero-dash-fill {
  background: linear-gradient(90deg, #2fd0c6, #00a19a);
}
.pp-hero-main .pp-hero-dash-man {
  width: 26px !important;
  height: 26px !important;
  right: -13px;
}
.pp-hero-main .pp-hero-dash-issued {
  color: rgba(255, 255, 255, 0.6);
  font-size: 10.5px;
}
.pp-hero-main .pp-hero-dash-dot {
  background: #2fd0c6;
  box-shadow: 0 0 0 2.5px rgba(47, 208, 198, 0.18);
}

/* ── Big screens ──────────────────────────────────────────────────────
   Scale with the window width (--wide-zoom = width / 1366, set in
   nuxt.config.ts) so a desktop monitor shows this exactly as a 1366px
   laptop does, only bigger. Zoom multiplies vh/dvh too, so any
   viewport-height rule divides the zoom back out. Nothing changes at
   1366px or below. */
@media (min-width: 1367px) {
  .hsw-shell { zoom: var(--wide-zoom, 1); }
  /* History detail panel is outside the shell, so it scales on its own. */
  .hist-drawer { zoom: var(--wide-zoom, 1); }
}

/* ── Phones ───────────────────────────────────────────────────────────
   Nothing in the hero or the tab row may run past the card or the screen:
   stats share the width, actions wrap into a grid, tabs swipe sideways. */
@media (max-width: 640px) {
  .pp-hero {
    padding: 20px 18px;
    border-radius: 20px;
  }
  .pp-hero-addr-l1 {
    font-size: 23px;
  }
  .pp-hero-stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .pp-hero-stat {
    min-width: 0;
    padding: 0 8px;
  }
  .pp-hero-stat:first-child {
    padding-left: 0;
  }
  .pp-hero-stat-val {
    font-size: 22px;
  }
  .pp-hero-stat-lbl {
    font-size: 9.5px;
    letter-spacing: 0.06em;
  }
  /* The primary action spans the row; the other two share the next one. */
  .pp-hero-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 18px;
  }
  .pp-hero-btn {
    min-width: 0;
    justify-content: center;
    padding: 11px 12px;
    font-size: 13px;
    text-align: center;
  }
  .pp-hero-btn--primary {
    grid-column: 1 / -1;
    order: -1;
  }
  .pp-tabs-row {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  /* All five tabs share the row evenly, icon above a short label, so none
     is hidden off the edge. Count badges tuck into the tab's corner. */
  .pp-subtabs {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    width: 100%;
    border-radius: 16px;
  }
  .pp-subtab {
    position: relative;
    flex-direction: column;
    gap: 3px;
    height: auto;
    min-width: 0;
    padding: 7px 2px 6px;
    border-radius: 12px;
    font-size: 10.5px;
    line-height: 1.1;
  }
  .pp-subtab-ic {
    width: 20px;
    height: 20px;
  }
  .pp-subtab-badge {
    position: absolute;
    top: 3px;
    right: 4px;
    margin: 0;
    font-size: 9px;
    min-width: 16px;
    line-height: 14px;
    padding: 0 4px;
  }
  .view-toggle {
    align-self: flex-start;
  }
  .pp-sec-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
/* Publish-readiness band on phones: rocket + label on one row, the bar and
   the note get the full width under it instead of a narrow column between
   the icon and the chevron. */
@media (max-width: 520px) {
  .pp-ready {
    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-areas:
      'ic head chev'
      'body body body';
    align-items: center;
    gap: 12px;
    padding: 14px 16px 16px;
  }
  .pp-ready-ic { grid-area: ic; }
  .pp-ready-chev { grid-area: chev; }
  .pp-ready-body { display: contents; }
  .pp-ready-head { grid-area: head; margin-bottom: 0; flex-wrap: wrap; gap: 4px 10px; }
  .pp-ready-bar { grid-column: 1 / -1; }
  .pp-ready-note { grid-column: 1 / -1; margin-top: -2px; }
}

/* "Pick up where you left off": icon + copy on top, Continue as a full
   width button underneath, instead of the title stacking a word per line
   beside the button. The icon sits on the banner itself, bigger, with no
   tinted tile behind it. */
@media (max-width: 520px) {
  .pp-resume-cta {
    flex-wrap: wrap;
    gap: 12px 14px;
    padding: 16px;
  }
  .pp-resume-ic {
    width: 44px;
    height: 44px;
    background: none;
  }
  .pp-resume-ic-img {
    width: 40px;
    height: 40px;
  }
  .pp-resume-text {
    flex: 1 1 calc(100% - 58px);
  }
  .pp-resume-title {
    font-size: 15px;
  }
  .pp-resume-sub {
    white-space: normal;
    font-size: 12.5px;
    line-height: 1.4;
  }
  .pp-resume-continue {
    flex: 1 1 100%;
    justify-content: center;
    padding: 11px 16px;
    font-size: 14px;
  }
  .pp-subtab {
    font-size: 11px;
  }
  .pp-subtab-ic {
    width: 22px;
    height: 22px;
  }
}
/* Very small phones: five tabs leave ~50px each, so the labels scale with
   the screen and the tabs lose their side padding; the longest label
   ("Sections") always stays inside its pill. */
@media (max-width: 380px) {
  .pp-subtabs {
    gap: 1px;
    padding: 3px;
  }
  .pp-subtab {
    padding: 7px 0 6px;
    font-size: clamp(9px, 3.05vw, 11px);
    letter-spacing: -0.01em;
  }
  .pp-subtab-ic {
    width: 20px;
    height: 20px;
  }
}
@media (max-width: 380px) {
  .pp-hero-actions {
    grid-template-columns: 1fr;
  }
  .pp-hero-stat {
    padding: 0 5px;
  }
  .pp-hero-stat-val {
    font-size: 19px;
  }
}

/* Small phones: the section card keeps its big illustration but trims it
   and the padding a touch so the title still gets a comfortable line. */
@media (max-width: 420px) {
  .step-card {
    padding: 16px 16px 15px;
  }
  .step-icon-bg,
  .step-icon-img {
    width: 56px;
    height: 56px;
  }
  .step-title {
    font-size: 16.5px;
  }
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
