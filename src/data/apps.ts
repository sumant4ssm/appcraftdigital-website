// The apps list: one entry per app, in the order the site shows them.
// Imports only TypeScript and JSON, because vite.config.ts reads it too.
// To add an app: add its content JSON, icon, screenshots and an entry here.
import type { AppContent, AppEntry } from './types'
import applockUltra from '../content/applock-ultra.json'
import encryptedGallery from '../content/encrypted-gallery.json'
import internetVelocity from '../content/internet-velocity.json'
import sheetfox from '../content/sheetfox.json'

const policy = (id: string) => `https://sumant4ssm.github.io/${id}-legal/privacy-policy.html`

export const apps: AppEntry[] = [
  {
    id: 'applock-ultra',
    name: 'AppLock Ultra',
    playUrl: 'https://play.google.com/store/apps/details?id=com.guardshield.applocker',
    icon: '/assets/icons/applock-ultra.png',
    accent: '#b01d5a',
    tint: '#fde3ee',
    kind: 'App locker · Free · Premium',
    summary:
      'Lock any app with a PIN, pattern or fingerprint. Hide message previews from locked apps, see who tried to get in, and let lock profiles change the rules at work, at night or at home.',
    chips: ['Hide notifications', 'Lock profiles', 'Intruder selfie', 'Fake icon'],
    related: 'Lock any app with a PIN, pattern or fingerprint',
    screenshots: [
      { src: '/assets/screens/al-home.webp', alt: 'AppLock Ultra home screen with 10 locked apps' },
      { src: '/assets/screens/al-lock.webp', alt: "AppLock Ultra's lock screen over a locked Calendar app" },
    ],
    policyUrl: policy('applock-ultra'),
    sitemap: { priority: '0.9', changefreq: 'monthly' },
    content: applockUltra satisfies AppContent,
  },
  {
    id: 'encrypted-gallery',
    name: 'Encrypted Gallery',
    playUrl: 'https://play.google.com/store/apps/details?id=com.encryptedgallery.app',
    icon: '/assets/icons/encrypted-gallery.png',
    accent: '#5a2fd0',
    tint: '#ece5ff',
    kind: 'Photo and file vault · Free · Pro',
    summary:
      'Encrypt photos, videos, files and notes on your phone with AES-256. View them in a private gallery and players, and keep a decoy vault ready in case someone makes you unlock it.',
    chips: ['Encrypted, not just hidden', 'Decoy vault', 'Secure notes', 'Encrypted backup'],
    related: 'Encrypted vault for photos, videos and files',
    screenshots: [
      { src: '/assets/screens/eg-gallery.webp', alt: 'Encrypted Gallery showing a private photo and video grid' },
      {
        src: '/assets/screens/eg-home.webp',
        alt: "Encrypted Gallery's vault home: 7 photos, 2 videos, 1 audio file, 6 files and 1 note",
      },
    ],
    policyUrl: policy('encrypted-gallery'),
    sitemap: { priority: '0.8', changefreq: 'monthly' },
    content: encryptedGallery satisfies AppContent,
  },
  {
    id: 'internet-velocity',
    name: 'Internet Velocity',
    playUrl: 'https://play.google.com/store/apps/details?id=com.internetvelocity.speedmeter',
    icon: '/assets/icons/internet-velocity.png',
    accent: '#ad4306',
    tint: '#ffe7d8',
    kind: 'Speed meter and data usage · Free',
    summary:
      "See your live download and upload speed in the status bar, find the apps using the most data, and keep a daily history of your usage. Cut off any app's internet with a local VPN.",
    chips: ['Speed in the status bar', 'Data used by each app', 'Daily usage history', 'App internet blocker'],
    related: 'Live speed meter and data usage',
    screenshots: [
      { src: '/assets/screens/iv-home.webp', alt: 'Internet Velocity showing a live download speed of 4.2 MB/s' },
      {
        src: '/assets/screens/iv-apps.webp',
        alt: "Internet Velocity's Apps screen: 1.9 GB used by apps in the last 24 hours",
      },
    ],
    policyUrl: policy('internet-velocity'),
    sitemap: { priority: '0.8', changefreq: 'monthly' },
    content: internetVelocity satisfies AppContent,
  },
  {
    id: 'sheetfox',
    name: 'Sheetfox',
    playUrl: 'https://play.google.com/store/apps/details?id=com.sheetfox.app',
    icon: '/assets/icons/sheetfox.png',
    // The navy of its icon: an orange dark enough to read as text sits right
    // next to Internet Velocity's.
    accent: '#24345c',
    tint: '#e6ebf5',
    kind: 'Document scanner · Free · Pro',
    summary:
      'Scan documents, books and ID cards to sharp, flat, clean pages. Share them as PDFs, read and copy their text, and sign and mark them up, all on your phone.',
    chips: ['Books and ID cards', 'Text from any page', 'Sign and mark up', 'Private folder'],
    related: 'Scan documents, books and ID cards to clean PDFs',
    screenshots: [
      {
        src: '/assets/screens/sf-documents.webp',
        alt: "Sheetfox's Documents screen: recent scans and the ID card, Book, Text, QR and Import tools",
      },
      { src: '/assets/screens/sf-scan.webp', alt: 'A scanned electricity bill in Sheetfox, with its colour filters' },
    ],
    policyUrl: '/sheetfox/privacy-policy',
    documents: [{ title: 'Privacy policy', href: '/sheetfox/privacy-policy' }],
    sitemap: { priority: '0.8', changefreq: 'monthly' },
    content: sheetfox satisfies AppContent,
  },
]

export function appById(id: string): AppEntry | undefined {
  return apps.find((a) => a.id === id)
}
