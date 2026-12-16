<template>
  <LegalPage
    greeting="The legal bit"
    title="Terms of Service"
    lede="The agreement between you and umovingu — what the platform does, what it does not, and what each of us is responsible for."
    :meta="meta"
    :glance="glance"
    :sections="sections"
    contact-title="Questions about these terms?"
    contact-sub="Email us — most issues are resolved with a direct conversation."
    fineprint="umovingu Limited · 116 Yardley Road, Birmingham, B27 6LG · Company No. 13321548 · ICO ZC111880"
  >
    <section id="who-we-are" class="lg-sec">
      <h2><span class="lg-num">01</span>Who we are and what we provide</h2>
      <p>
        umovingu Limited is registered in England and Wales, Company No. 13321548, 116 Yardley Road,
        Birmingham, B27 6LG. The company operates the Property Passport platform, allowing homeowners
        and buyers to build, store and share property documents, certificates and history. The service
        is currently in early access with features still being developed.
      </p>
    </section>

    <section id="accepting" class="lg-sec">
      <h2><span class="lg-num">02</span>Accepting these terms</h2>
      <p>
        By creating an account, submitting contact forms, joining early access, or using any service
        component, you agree to these terms. Users must be at least 18 years old.
      </p>
    </section>

    <section id="what-we-provide" class="lg-sec">
      <h2><span class="lg-num">03</span>What we provide — and what we do not</h2>
      <p>
        umovingu provides a platform for organising, storing and sharing property-related documents and
        information. The company is not solicitors, conveyancers, financial advisers, surveyors or
        estate agents. Nothing constitutes legal, financial, mortgage or property advice.
      </p>
      <p class="lg-callout">
        <Icon name="i-lucide-info" />
        The service does not guarantee faster sales, prevent transaction failures, or ensure lender
        acceptance. It functions as a preparation tool only, with outcomes depending on factors beyond
        the company's control.
      </p>
    </section>

    <section id="your-account" class="lg-sec">
      <h2><span class="lg-num">04</span>Your account and your responsibilities</h2>
      <p>Users must:</p>
      <ul class="lg-list">
        <li>Provide accurate personal and property information</li>
        <li>Keep login credentials secure and not share them</li>
        <li>Notify us immediately if accounts are compromised</li>
        <li>Only upload documents you have rights to share</li>
      </ul>
      <p>
        Users must not misrepresent property conditions, store others' documents without permission,
        or use the service unlawfully.
      </p>
    </section>

    <section id="your-content" class="lg-sec">
      <h2><span class="lg-num">05</span>Your content</h2>
      <p>
        Users own uploaded documents and information. By uploading, users grant the company licences
        to store, process and share content per instructions and these terms. The company claims no
        ownership. Deleted accounts result in content deletion per the
        <NuxtLink to="/legal/privacy">Privacy Policy</NuxtLink>.
      </p>
    </section>

    <section id="sharing" class="lg-sec">
      <h2><span class="lg-num">06</span>Sharing your Passport</h2>
      <p>
        Users control Property Passport visibility and duration. Access can be revoked anytime. The
        company is not responsible for third-party use of shared information. Transferring Passports
        to new owners upon completion requires confirmation of rights and accuracy.
      </p>
    </section>

    <section id="pricing" class="lg-sec">
      <h2><span class="lg-num">07</span>Pricing and payment</h2>
      <p>
        Early access is currently free. Paid features may be introduced with clear advance notice and
        explicit user agreement before charges apply.
      </p>
    </section>

    <section id="availability" class="lg-sec">
      <h2><span class="lg-num">08</span>Availability and service changes</h2>
      <p>
        The company aims for constant availability but cannot guarantee uninterrupted access. Features
        may be added, changed or removed. Significant changes receive reasonable notice.
      </p>
    </section>

    <section id="liability" class="lg-sec">
      <h2><span class="lg-num">09</span>Our liability to you</h2>
      <p>
        The company is not liable for unforeseeable losses, losses from user actions, losses from
        inaccurate uploaded information, or business losses including lost profits or interruption.
        For free services, total liability per claim is limited to £100. Nothing limits liability for
        death, personal injury from negligence, fraud, or non-excludable liabilities.
      </p>
    </section>

    <section id="ip" class="lg-sec">
      <h2><span class="lg-num">10</span>Intellectual property</h2>
      <p>
        All website and platform content — including text, design, graphics, software and the Property
        Passport concept — belongs to umovingu Limited or licensors. The umovingu name, logo and
        branding are protected. Use requires prior written consent.
      </p>
    </section>

    <section id="closing" class="lg-sec">
      <h2><span class="lg-num">11</span>Closing your account</h2>
      <p>
        Users can close accounts anytime by emailing
        <a href="mailto:hello@umovingu.io">hello@umovingu.io</a>. Requests are actioned within
        10 working days.
      </p>
    </section>

    <section id="governing-law" class="lg-sec">
      <h2><span class="lg-num">12</span>Governing law and disputes</h2>
      <p>
        These terms are governed by England and Wales law. Disputes fall under exclusive jurisdiction
        of English and Welsh courts. Complaints should first go to
        <a href="mailto:hello@umovingu.io">hello@umovingu.io</a>, as direct conversation resolves
        most issues.
      </p>
    </section>
  </LegalPage>
</template>

<script setup lang="ts">
import LegalPage from '~/components/legal/LegalPage.vue'

definePageMeta({ title: 'Terms of Service · UMovingU' })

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
  { icon: 'i-lucide-scale', text: 'Governing law: England & Wales' },
  { icon: 'i-lucide-badge-check', text: 'ICO ZC111880' },
]

const glance = [
  { icon: 'i-lucide-gift', strong: 'Free during early access', text: '— any paid feature needs your explicit agreement first.' },
  { icon: 'i-lucide-folder-lock', strong: 'You own your content', text: '— we claim no ownership of what you upload.' },
  { icon: 'i-lucide-share-2', strong: 'You control sharing', text: 'and can revoke access to your Passport any time.' },
  { icon: 'i-lucide-log-out', strong: 'Close your account any time', text: '— actioned within 10 working days.' },
]

const sections = [
  { id: 'who-we-are', num: '01', title: 'Who we are' },
  { id: 'accepting', num: '02', title: 'Accepting these terms' },
  { id: 'what-we-provide', num: '03', title: 'What we provide' },
  { id: 'your-account', num: '04', title: 'Your account' },
  { id: 'your-content', num: '05', title: 'Your content' },
  { id: 'sharing', num: '06', title: 'Sharing your Passport' },
  { id: 'pricing', num: '07', title: 'Pricing and payment' },
  { id: 'availability', num: '08', title: 'Availability' },
  { id: 'liability', num: '09', title: 'Our liability' },
  { id: 'ip', num: '10', title: 'Intellectual property' },
  { id: 'closing', num: '11', title: 'Closing your account' },
  { id: 'governing-law', num: '12', title: 'Governing law' },
]
</script>
