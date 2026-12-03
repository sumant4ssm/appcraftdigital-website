// The 404 page's words, as master's 404.html has them (checked against
// src/content/404.json by tests/notFound.test.ts).
import { EMAIL } from './home'

export const notFound = {
  heading: "This page doesn't exist",
  text: 'The link may be out of date, or the page may have moved. Head back to the homepage or pick one of our apps below.',
  buttons: [
    { label: 'Go to the homepage', href: '/' },
    { label: 'Email us', href: `mailto:${EMAIL}` },
  ],
}

/**
 * Master's 404 head script, character for character: old portfolio addresses
 * (/my-professional-portfolio/...) go on to the portfolio's own site.
 */
export const PORTFOLIO_REDIRECT =
  "(function(p){if(p.indexOf('/my-professional-portfolio/')===0)location.replace('https://sumant4ssm.github.io'+p+'?ref=redirect'+location.hash);})(location.pathname);"
