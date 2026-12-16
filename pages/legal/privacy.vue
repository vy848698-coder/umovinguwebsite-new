<template>
  <LegalPage
    greeting="How we handle your data"
    title="Privacy Policy"
    lede="What we collect, why we collect it, who sees it and how long we keep it — and
      the rights you have over all of it under UK GDPR."
    :meta="meta"
    :glance="glance"
    :sections="sections"
    contact-title="Questions about your data?"
    contact-sub="Email us and we'll reply within five working days."
    fineprint="umovingu Limited · ICO registration ZC111880"
  >
    <section id="who-we-are" class="lg-sec">
      <h2><span class="lg-num">01</span>Who we are</h2>
      <p>
        umovingu Limited operates the Property Passport and umovingu platform. Registered in England
        and Wales, Company No. 13321548, at 116 Yardley Road, Birmingham, B27 6LG. For UK data
        protection purposes, umovingu Limited is the data controller. Contact:
        <a href="mailto:hello@umovingu.io">hello@umovingu.io</a>.
      </p>
      <p>
        The company is registered with the Information Commissioner's Office (ICO) under reference
        ZC111880.
      </p>
    </section>

    <section id="what-we-collect" class="lg-sec">
      <h2><span class="lg-num">02</span>What information we collect</h2>
      <p>
        Information collected includes: name (via contact form), email address (contact form or
        signup), phone number (voluntarily provided), property address (during Passport setup),
        uploaded documents, and website usage data (via cookies).
      </p>
      <p class="lg-callout">
        <Icon name="i-lucide-shield-check" />
        The company does not collect payment card details, health information, or government identity
        documents at this stage.
      </p>
    </section>

    <section id="legal-basis" class="lg-sec">
      <h2><span class="lg-num">03</span>Our legal basis for using your information</h2>
      <ul class="lg-list">
        <li>Contractual necessity when you sign up for a Property Passport or early access</li>
        <li>Legitimate interests to analyse website usage and improve it</li>
        <li>Consent for marketing emails, withdrawable at any time</li>
        <li>Legal obligation in rare cases</li>
      </ul>
    </section>

    <section id="how-we-use" class="lg-sec">
      <h2><span class="lg-num">04</span>How we use your information</h2>
      <ul class="lg-list">
        <li>Respond to contact form enquiries</li>
        <li>Set up and manage Property Passport records</li>
        <li>Send updates about records, expiring documents or new features where agreed</li>
        <li>Contact applicants about Founding 30 applications</li>
        <li>Improve website and product using anonymised analytics</li>
        <li>Comply with legal obligations</li>
      </ul>
      <p class="lg-callout">
        <Icon name="i-lucide-shield-check" />
        The company does not use information for automated decision-making, does not sell information,
        and does not share it with third parties for marketing purposes.
      </p>
    </section>

    <section id="who-we-share-with" class="lg-sec">
      <h2><span class="lg-num">05</span>Who we share your information with</h2>
      <div class="lg-rows">
        <div v-for="p in processors" :key="p.name" class="lg-row">
          <strong>{{ p.name }}</strong>
          <span>{{ p.what }}</span>
        </div>
      </div>
    </section>

    <section id="international-transfers" class="lg-sec">
      <h2><span class="lg-num">06</span>International transfers</h2>
      <p>
        Your account and property data are stored in the UK, in Microsoft Azure's London region.
        Some of the services listed above (for example Persona, Stripe, Groq, Sentry, Resend and
        Mapbox) may process limited personal data outside the UK. Where they do, we rely on
        appropriate safeguards required by UK GDPR, such as the UK International Data Transfer
        Addendum or Standard Contractual Clauses.
      </p>
    </section>

    <section id="how-long" class="lg-sec">
      <h2><span class="lg-num">07</span>How long we keep your information</h2>
      <div class="lg-rows">
        <div v-for="r in retention" :key="r.what" class="lg-row">
          <strong>{{ r.what }}</strong>
          <span :class="{ 'lg-pill': r.how.length <= 20 }">{{ r.how }}</span>
        </div>
      </div>
    </section>

    <section id="your-rights" class="lg-sec">
      <h2><span class="lg-num">08</span>Your rights</h2>
      <p>
        Under UK GDPR, individuals may exercise rights by emailing
        <a href="mailto:hello@umovingu.io">hello@umovingu.io</a> within one month:
      </p>
      <div class="lg-rights">
        <div v-for="r in rights" :key="r.title" class="lg-right">
          <span class="lg-right-ic"><Icon :name="r.icon" /></span>
          <strong>{{ r.title }}</strong>
          <span>{{ r.desc }}</span>
        </div>
      </div>
      <p>
        Right to complain to the ICO at
        <a href="https://ico.org.uk" target="_blank" rel="noopener">ico.org.uk</a> or 0303 123 1113.
      </p>
    </section>

    <section id="security" class="lg-sec">
      <h2><span class="lg-num">09</span>Security</h2>
      <ul class="lg-list">
        <li>Encrypted transmission between browser and servers (HTTPS)</li>
        <li>Access controls for authorised team members only</li>
        <li>Regular review of data handling practices</li>
        <li>Use of reputable third-party platforms with maintained security standards</li>
      </ul>
      <p>Data breach notification to ICO within 72 hours if likely to affect rights.</p>
    </section>

    <section id="links-children" class="lg-sec">
      <h2><span class="lg-num">10</span>Links and children</h2>
      <p>
        External site links are not covered by this privacy policy. The service is not directed at
        children under 16. Contact the company if a child has provided information.
      </p>
    </section>

    <section id="contact" class="lg-sec">
      <h2><span class="lg-num">11</span>Contact us</h2>
      <div class="lg-contact-grid">
        <div>
          <small>Email</small>
          <a href="mailto:hello@umovingu.io">hello@umovingu.io</a>
        </div>
        <div>
          <small>Post</small>
          <span>umovingu Limited, 116 Yardley Road, Birmingham, B27 6LG</span>
        </div>
        <div>
          <small>Company No.</small>
          <span>13321548</span>
        </div>
        <div>
          <small>Response time</small>
          <span>Within five working days</span>
        </div>
      </div>
    </section>
  </LegalPage>
</template>

<script setup lang="ts">
import LegalPage from '~/components/legal/LegalPage.vue'

definePageMeta({ title: 'Privacy Policy · UMovingU' })

useHead({
  link: [
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap',
    },
  ],
})

const meta = [
  { icon: 'i-lucide-calendar', text: 'Last updated March 2025' },
  { icon: 'i-lucide-building-2', text: 'Controller: umovingu Limited' },
  { icon: 'i-lucide-badge-check', text: 'ICO ZC111880' },
]

const glance = [
  { icon: 'i-lucide-ban', strong: 'We never sell your data', text: 'or share it for marketing.' },
  { icon: 'i-lucide-cpu', strong: 'No automated decisions', text: 'are made about you.' },
  { icon: 'i-lucide-lock', strong: 'Encrypted in transit', text: ', with access limited to authorised staff.' },
  { icon: 'i-lucide-mail-check', strong: 'Replies within five working days', text: 'to any privacy request.' },
]

const sections = [
  { id: 'who-we-are', num: '01', title: 'Who we are' },
  { id: 'what-we-collect', num: '02', title: 'What we collect' },
  { id: 'legal-basis', num: '03', title: 'Legal basis' },
  { id: 'how-we-use', num: '04', title: 'How we use it' },
  { id: 'who-we-share-with', num: '05', title: 'Who we share with' },
  { id: 'international-transfers', num: '06', title: 'International transfers' },
  { id: 'how-long', num: '07', title: 'How long we keep it' },
  { id: 'your-rights', num: '08', title: 'Your rights' },
  { id: 'security', num: '09', title: 'Security' },
  { id: 'links-children', num: '10', title: 'Links and children' },
  { id: 'contact', num: '11', title: 'Contact us' },
]

const processors = [
  { name: 'Google Analytics', what: 'Receives anonymised website usage data' },
  { name: 'Mailchimp or equivalent', what: 'Receives name and email if subscribed to updates' },
  { name: 'OpenProperty Tech Ltd', what: 'Receives property address and record data' },
  {
    name: 'Microsoft Azure (UK South, London)',
    what: 'Hosts our website, application servers, database and file storage. Your account and property data are stored in the UK.',
  },
  { name: 'Persona', what: 'Verifies identity documents during KYC checks' },
  { name: 'Stripe', what: 'Processes payments' },
  { name: 'Groq', what: 'Powers the AI assistant and AI-generated summaries' },
  { name: 'Sentry', what: 'Receives application error reports for monitoring and debugging' },
  { name: 'Resend', what: 'Sends transactional emails (one-time codes, notifications)' },
  { name: 'HM Land Registry', what: 'Receives property/title lookups to verify ownership' },
  { name: 'Mapbox', what: 'Provides maps and address geocoding' },
  { name: 'Ordnance Survey', what: 'Provides UK address and property data' },
  { name: 'Legal or regulatory authorities', what: 'Information required by law or court order' },
]

const retention = [
  { what: 'Contact form enquiries', how: '2 years' },
  { what: 'Property Passport records', how: 'For the duration of an active account plus up to 2 years after closure' },
  { what: 'Marketing preferences', how: 'Until changed' },
  { what: 'Analytics data', how: "Anonymised data retained per Google's standard settings (default 26 months)" },
]

const rights = [
  { title: 'Access', desc: 'Confirm held information and receive a copy', icon: 'i-lucide-eye' },
  { title: 'Rectification', desc: 'Correct inaccurate or incomplete information', icon: 'i-lucide-pencil' },
  { title: 'Erasure', desc: 'Delete information in certain circumstances', icon: 'i-lucide-trash-2' },
  { title: 'Restriction', desc: 'Pause information use while disputing accuracy', icon: 'i-lucide-pause-circle' },
  { title: 'Portability', desc: 'Receive information in portable format', icon: 'i-lucide-download' },
  { title: 'Object', desc: 'Object to processing based on legitimate interests', icon: 'i-lucide-hand' },
  { title: 'Withdraw consent', desc: 'Withdraw marketing consent at any time', icon: 'i-lucide-undo-2' },
]
</script>
