import type { BannerConfig } from './aaarrr/consent-core';

/**
 * The OSSHunt brand on the AAARRR stack. Every value is public by design: the
 * project key is publishable (it only allows signups, consent decisions,
 * events and flag evaluation for this brand, from this brand's origins) and
 * all of it appears in the page source.
 */
export const STACK = {
  tenant: 'osshunt',
  apiUrl: 'https://api.aaarrr.tools',
  cmsUrl: 'https://console.aaarrr.tools',
  projectKey: 'pk_live_d440f32dbb64d0b34f0d10be9b2c06d9c4ce1c068d84acef',
  /** Cloudflare Turnstile site key of the stack's signup challenge (the widget lists osshunt.com). */
  challengeSiteKey: '0x4AAAAAAFiYqBRVFKMf2jRD',
  umami: { scriptUrl: 'https://stats.aaarrr.tools/script.js', websiteId: '7fa7359f-7ff0-4f18-b3ea-f676d409d0ee' },
  lineup: 'newsletter',
  formTopic: 'newsletter',
  /** GrowthBook flag of the home headline test; its variations carry the headline text. */
  headlineExperiment: 'osshunt-headline',
} as const;

/** Version of the privacy policy shown at signup (its last-updated date); recorded with the consent. Change it with the policy page. */
export const PRIVACY_POLICY_VERSION = '2026-10-27';

export const HEADLINE_CONTROL = 'Find the open-source alternative to what you pay for';

/** Static fallback consent configuration for offline SSG builds when CMS is unreachable. */
export const CONSENT_FALLBACK: BannerConfig = {
  categories: [
    {
      description: 'Essential cookies and scripts for the website to function.',
      key: 'necessary',
      label: 'Necessary',
      required: true,
      saleOrShare: false,
    },
    {
      description: 'Helps us understand how you use our website.',
      key: 'analytics',
      label: 'Analytics',
      required: false,
      saleOrShare: false,
    },
    {
      description: 'Used to deliver relevant advertisements.',
      key: 'marketing',
      label: 'Marketing',
      required: false,
      saleOrShare: true,
    },
    {
      description: 'Enables personalized content and recommendations.',
      key: 'personalization',
      label: 'Personalization',
      required: false,
      saleOrShare: false,
    },
  ],
  languages: ['en', 'fr-CA'],
  notice: {
    language: 'en',
    text: '{"categories":[{"description":"Essential cookies and scripts for the website to function.","key":"necessary","label":"Necessary","required":true,"saleOrShare":false},{"description":"Helps us understand how you use our website.","key":"analytics","label":"Analytics","required":false,"saleOrShare":false},{"description":"Used to deliver relevant advertisements.","key":"marketing","label":"Marketing","required":false,"saleOrShare":true},{"description":"Enables personalized content and recommendations.","key":"personalization","label":"Personalization","required":false,"saleOrShare":false}],"language":"en","requester":{"brand":"osshunt","controllerContact":"","controllerName":""},"status":"default — lawyer review before publishing","texts":{"acceptAll":"Accept all","alwaysOn":"Always on","close":"Close","customize":"Choose","description":"We use cookies and similar technologies. Necessary ones keep the site working. The others stay off until you turn them on. You can change your choices at any time with the \\"Privacy choices\\" link at the bottom of every page.","doNotSellDone":"Saved: categories that sell or share personal information are off.","doNotSellLink":"Do not sell or share my personal information","gpcHonored":"Your browser sends a Global Privacy Control signal: categories that sell or share personal information stay off.","preferencesLink":"Privacy choices","preferencesTitle":"Privacy choices","rejectAll":"Reject all","save":"Save my choices","title":"Your privacy choices"}}',
    versionId: 'v20261027172652469',
    textSha256: 'a03ace4ffcb3cae48d407900b604b3059fd84777bef3ec4c4ea6b1e82754e900',
    textUrl: '/api/v1/consent/notice?tenant=osshunt&sha256=a03ace4ffcb3cae48d407900b604b3059fd84777bef3ec4c4ea6b1e82754e900',
  },
  policy: {
    doNotSellLink: true,
    refusalRepromptDays: 182,
    retentionDaysAfterEnd: 1096,
    validityDays: 395,
  },
  requester: {
    brand: 'osshunt',
  },
  texts: {
    title: 'Your privacy choices',
    description: 'We use cookies and similar technologies. Necessary ones keep the site working. The others stay off until you turn them on. You can change your choices at any time with the "Privacy choices" link at the bottom of every page.',
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    customize: 'Choose',
    save: 'Save my choices',
    close: 'Close',
    preferencesTitle: 'Privacy choices',
    preferencesLink: 'Privacy choices',
    alwaysOn: 'Always on',
    doNotSellLink: 'Do not sell or share my personal information',
    doNotSellDone: 'Saved: categories that sell or share personal information are off.',
    gpcHonored: 'Your browser sends a Global Privacy Control signal: categories that sell or share personal information stay off.',
  },
};
