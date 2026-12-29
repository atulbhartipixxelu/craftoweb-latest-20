import { guides as defaults } from '../data'

// Demo articles and dates are only used with the bundled offline content.
const samples = [
  {
    slug: 'business-web-design-2026', created_at: '2026-06-18', tags: ['Web Design'],
    title: '10 Web Design Best Practices for Business Websites in 2026',
    image: '/studio/web-design.jpg',
    text: 'From the first headline to the contact form, make it easier for visitors to understand your offer and take the next step.',
    points: ['Name your customer in the headline.', 'Explain one clear benefit above the fold.', 'Give your primary action a specific label.', 'Group navigation by customer task.', 'Show real work alongside each service.', 'Place testimonials near decisions.', 'Check text contrast in bright light.', 'Keep keyboard focus visible.', 'Ask only for essential contact details.', 'Test the whole journey on a phone.'],
  },
  {
    slug: 'choosing-a-tech-stack', created_at: '2026-06-09', tags: ['Development'],
    title: 'How to Choose the Right Tech Stack for Your Next Web Project',
    image: '/studio/fullstack.jpg',
    text: 'Compare the needs of your users, your team and your budget before committing to a framework.',
    points: ['List the tasks that require live data. Static pages can often handle the rest.', 'Prototype the hardest integration first, using realistic data volumes.', 'Budget for hosting, updates and the people who will maintain the site.'],
  },
  {
    slug: 'brand-identity', created_at: '2026-04-02', tags: ['Branding'],
    title: 'A visual identity that works beyond the logo',
    image: '/studio/graphic-design.jpg',
    text: 'Build a small set of rules for typography, colors and imagery that carries across every customer touchpoint.',
    points: ['Compare a landing page, an invoice and a social post side by side.', 'Define a type scale and a color role for each repeated element.', 'Save one approved example of each format as a template.'],
  },
  {
    slug: 'performance-tools', created_at: '2025-10-15', tags: ['Tools'],
    title: 'Find what slows down your website with DevTools',
    image: '/studio/web-development.jpg',
    text: 'Use the Network panel to spot oversized images and requests that delay the first screen.',
    points: ['Disable the cache and reload under mobile throttling.', 'Sort requests by size and compare image dimensions with the displayed size.', 'Resize the largest image and repeat the same test.'],
  },
]

const dates = ['2025-08-06', '2025-12-12', '2026-05-15', '2026-02-10']

export function blogPosts(guides) {
  if (guides !== defaults) return guides
  return [...samples, ...defaults.map((post, i) => ({ ...post, created_at: dates[i] }))]
}
