// The home page's words, from board C (docs/design/appcraft-c/). Anything
// that counts the apps is a function of the count, so a fourth app changes
// "Three" to "Four" by itself.
import { countWord } from './countWord'
import type { AppEntry } from './types'

export const EMAIL = 'appcraftdigital@gmail.com'

export const home = {
  chip: (n: number) => `${countWord(n)} free Android apps`,
  titleLines: ['Lock your apps.', 'Encrypt your photos.', 'Watch your data.', 'Scan your documents.'],
  lead: 'AppCraft Digital is an independent studio making focused Android apps. Each one does a single job well, works without an account, and keeps your private data on your phone.',
  heroButtons: { apps: 'See the apps', contact: 'Contact us' },
  heroChips: ['Android 8.0 and later', 'Free on Google Play', 'No account needed'],

  appsHeadingHtml: (n: number) => `${countWord(n)} apps. One <em>promise</em>.`,
  appsLead: (n: number) =>
    `Locking apps, encrypting photos and files, watching your internet speed and data, and scanning documents. All ${countWord(n, { lower: true })} are free on Google Play, with optional upgrades.`,
  card: { play: 'Google Play', explore: (count: number) => `Explore ${count} features` },
  hoverHint: 'Move the pointer over the cards to bring their colour back.',

  principlesHeadingHtml: 'Built to stay on your <em>phone</em>.',
  principles: [
    {
      title: 'Your private data stays on your phone',
      text: 'PINs, photos, files, scanned documents, notes, intruder photos and usage history are stored on the device, and the sensitive ones are encrypted. None of it is uploaded to us.',
    },
    {
      title: 'No accounts',
      text: "Install and start. There's nothing to sign up for and no profile on a server to leak.",
    },
    {
      title: 'Free, with clear upgrades',
      text: "Every app is free on Google Play. Paid plans add extra features, and remove the ads in the apps that show them; each app page marks exactly what's included.",
    },
    {
      title: "Open about what's inside",
      text: 'Each app page lists the ads, analytics and permissions that app uses, so you know before you install.',
    },
  ],

  policiesHeading: 'Privacy policies, one per app.',
  policiesText: 'Each app page lists the ads, analytics and permissions that app uses, so you know before you install.',

  contact: {
    idea: {
      heading: 'Have an idea for the next one?',
      text: 'Tell us which everyday problem on your phone deserves a focused, private app of its own.',
      button: 'Suggest an app',
    },
    touch: {
      heading: 'Get in touch.',
      text: 'Questions about an app, a bug to report, or a business enquiry? Email us directly.',
      button: 'Email us',
      email: EMAIL,
    },
  },
}

/**
 * Screenshots for the hero's fanned cards: one of each app first (round
 * robin), then the rest, placed from the middle outwards so the first app's
 * first screenshot sits in the centre.
 */
export function heroShots(list: AppEntry[], count: number): { src: string; alt: string }[] {
  const picked: { src: string; alt: string }[] = []
  const most = Math.max(0, ...list.map((a) => a.screenshots.length))
  for (let round = 0; round < most; round++) {
    for (const app of list) if (app.screenshots[round]) picked.push(app.screenshots[round])
  }
  const chosen = picked.slice(0, count)
  // Middle-out: pick 0 in the centre, 1 to its left, 2 to its right, ...
  const placed = new Array<{ src: string; alt: string }>(chosen.length)
  const middle = Math.floor(chosen.length / 2)
  chosen.forEach((shot, i) => {
    const step = Math.ceil(i / 2)
    placed[i % 2 === 1 ? middle - step : middle + step] = shot
  })
  return placed
}
