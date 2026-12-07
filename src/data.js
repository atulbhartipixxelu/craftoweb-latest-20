export const stats = [
  { value: 'Design', label: 'Web & graphic design' },
  { value: 'Build', label: 'Full stack & websites' },
  { value: 'Grow', label: 'SEO & marketing' },
]

export const portfolioTypes = [
  'Figma Design',
  'Frontend Development',
  'Wordpress Development',
  'Squarspace Development',
  'Wix Development',
  'React Development',
  'Laravel Development',
  'NextJs Development',
  'SEO',
  'Digital Marketing',
]

export const clients = [
  'Web Design',
  'Full Stack',
  'Web Development',
  'SEO',
  'Digital Marketing',
  'Graphic Design',
  'Brand Identity',
  'UI Design',
  'Landing Pages',
  'Online Stores',
]

export const aiPillars = [
  { n: '01', title: 'Web Design', text: 'Page layouts, UI and responsive screens that look sharp and are easy to use.' },
  { n: '02', title: 'Full Stack Development', text: 'Front end, back end and database, built as one product your team can run.' },
  { n: '03', title: 'SEO', text: 'Structure, speed and content so search can find the pages that bring enquiries.' },
  { n: '04', title: 'Graphic Design', text: 'Logos, social creatives and brand assets that match the website.', spark: true },
]

export const services = [
  {
    slug: 'fullstack-development',
    code: 'STACK',
    title: 'Full Stack Development',
    hot: true,
    blurb: 'Front end, back end and database in one build: dashboards, portals and custom web apps.',
    points: ['React and Next.js interfaces', 'Node.js or Laravel APIs', 'Databases, auth and admin tools'],
    timeline: 'Scoped after a discovery call, often 4–8 weeks',
  },
  {
    slug: 'web-development',
    code: 'WEB',
    title: 'Web Development',
    blurb: 'Fast, reliable websites and web apps, built to load quickly and stay easy to update.',
    points: ['Marketing sites and web applications', 'CMS so your team can edit content', 'Forms, speed and mobile layouts'],
    timeline: '2–4 weeks for a standard business website',
  },
  {
    slug: 'web-design',
    code: 'UI',
    title: 'Web Design',
    blurb: 'Clear page design, from the first wireframe to a polished interface ready to build.',
    points: ['Wireframes you can approve', 'Desktop and mobile layouts', 'Design files handed to development'],
    timeline: 'Set in the proposal before development starts',
  },
  {
    slug: 'graphic-design',
    code: 'BRAND',
    title: 'Graphic Design',
    blurb: 'Logos, social posts, banners and brand graphics that match your website.',
    points: ['Logo and colour system', 'Social and ad creatives', 'Decks, banners and print-ready files'],
    timeline: 'Depends on how many pieces you need',
  },
  {
    slug: 'seo',
    code: 'SEO',
    title: 'SEO',
    blurb: 'Technical SEO, page structure and content so the right people can find you on search.',
    points: ['Site structure and metadata', 'Speed and mobile checks', 'Page plans aimed at real searches'],
    timeline: 'An ongoing monthly engagement',
  },
  {
    slug: 'digital-marketing',
    code: 'GROWTH',
    title: 'Digital Marketing',
    blurb: 'Campaigns, content and ads with tracking, so you can see what brings enquiries.',
    points: ['Search and social campaigns', 'Content that matches the site', 'Plain-language monthly reports'],
    timeline: 'An ongoing monthly engagement',
  },
]

export const serviceFit = [
  ['A company website with a custom look', 'Web design + web development', '2–4 weeks for a standard site', 'Page list and content, before design'],
  ['A product with logins, dashboards or an admin', 'Full stack development', '4–8 weeks or more', 'A discovery call, then a written scope'],
  ['A logo, social posts or campaign visuals', 'Graphic design', 'Set from the number of pieces', 'Your current brand, if you have one'],
  ['More visits from Google', 'SEO', 'Monthly', 'A review of the current site'],
  ['Ads, content and a steady flow of enquiries', 'Digital marketing', 'Monthly', 'Where your audience already spends time'],
]

export const techGroups = [
  {
    id: 'frontend',
    title: 'Design & frontend',
    spark: true,
    items: [
      ['Figma', 'Interface design', '#F5B942', '/brand/figma.svg'],
      ['React', 'UI library', '#0B1F3A', '/brand/react.svg'],
      ['Next.js', 'React framework', '#0B1F3A', '/brand/nextjs.svg'],
      ['TypeScript', 'Typed JS', '#3178C6', '/brand/typescript.svg'],
      ['CSS', 'Layout & motion', '#1572B6', '/brand/css.svg'],
    ],
  },
  {
    id: 'backend',
    title: 'Full stack & data',
    items: [
      ['Node.js', 'APIs & servers', '#6cc24a', '/brand/nodejs.svg'],
      ['Laravel', 'PHP framework', '#FF2D20', '/brand/laravel.svg'],
      ['MySQL', 'Database', '#4479A1', '/brand/mysql.svg'],
      ['PostgreSQL', 'Database', '#4169E1', '/brand/postgresql.svg'],
      ['MongoDB', 'NoSQL database', '#47A248', '/brand/mongodb.svg'],
    ],
  },
  {
    id: 'platforms',
    title: 'Websites & stores',
    items: [
      ['WordPress', 'Websites & CMS', '#21759B', '/brand/wordpress.svg'],
      ['Shopify', 'Online stores', '#95BF47', '/brand/shopify.svg'],
      ['Webflow', 'Marketing sites', '#4353FF', '/brand/webflow.svg'],
    ],
  },
  {
    id: 'growth',
    title: 'SEO & marketing',
    items: [
      ['SEO', 'Search visibility', '#4285F4', '/brand/google.svg'],
      ['Google Ads', 'Paid search', '#4285F4', '/brand/googleads.svg'],
      ['Analytics', 'Traffic & goals', '#E37400', '/brand/analytics.svg'],
      ['Meta', 'Social ads', '#0668E1', '/brand/meta.svg'],
    ],
  },
]

export const industries = [
  {
    id: 'business',
    label: 'Growing businesses',
    prompt: 'We need a website that brings enquiries. What would you build?',
    lead: 'A site people understand in a few seconds. We would typically deliver:',
    points: ['Web design and a fast build', 'Clear service pages and a contact form', 'Basic SEO so the pages can be found'],
  },
  {
    id: 'store',
    label: 'Online stores',
    prompt: 'We sell online. What can you build?',
    lead: 'A store that is easy to browse and easy for your team to run:',
    points: ['Store design and development', 'Product pages that explain the offer', 'Tracking so you see what sells'],
  },
  {
    id: 'startup',
    label: 'Startups',
    prompt: 'We are launching. What should we start with?',
    lead: 'A focused first version, not a pile of features:',
    points: ['A landing site or a small web app', 'Brand graphics for the launch', 'SEO and marketing once the offer is clear'],
  },
  {
    id: 'brand',
    label: 'Rebrands',
    prompt: 'Our brand looks dated. Where do you start?',
    lead: 'Look and website together, so they match:',
    points: ['Graphic design and a simple brand system', 'Web design based on that system', 'A rebuild of the key pages'],
  },
]

export const steps = [
  { n: '01', title: 'Discover', text: 'We learn the offer, the audience and what a good result looks like.', tags: ['Call', 'Scope', 'Estimate'] },
  { n: '02', title: 'Design', text: 'Web design and graphics you can see before development starts.', tags: ['Wireframes', 'UI', 'Brand'] },
  { n: '03', title: 'Build', text: 'Web development or full stack, depending on what the product needs.', tags: ['Web', 'Full stack', 'CMS'] },
  { n: '04', title: 'Optimise', text: 'SEO, speed and the tracking you need before launch.', tags: ['SEO', 'Speed', 'Analytics'] },
  { n: '05', title: 'Grow', text: 'Digital marketing and updates after the site is live.', tags: ['Content', 'Ads', 'Support'] },
]

export const needs = [
  { title: 'Launch a website that sells', href: '/services/web-development', link: 'Web development', chips: ['Web design', 'CMS', 'Forms', 'Mobile', 'Speed'] },
  { title: 'A product with a real back end', href: '/services/fullstack-development', link: 'Full stack development', chips: ['React', 'API', 'Database', 'Admin', 'Auth'] },
  { title: 'Get found on search', href: '/services/seo', link: 'SEO', chips: ['Structure', 'Content', 'Speed', 'Metadata'] },
  { title: 'Get found and grow every month', href: '/services/digital-marketing', link: 'Digital marketing', chips: ['SEO', 'Ads', 'Social', 'Reports'] },
  { title: 'A brand people remember', href: '/services/graphic-design', link: 'Graphic design', chips: ['Logo', 'Colours', 'Social', 'Templates'] },
]

export const reviews = [
  { initials: 'WD', name: 'Web design', role: 'Look and layout', kind: 'Service', quote: 'Pages are designed before they are built, so you approve the look on desktop and mobile first.' },
  { initials: 'FS', name: 'Full stack', role: 'Product builds', kind: 'Service', quote: 'When a brochure site is not enough, we build the interface, the API and the admin in one team.' },
  { initials: 'SE', name: 'SEO', role: 'Search', kind: 'Service', quote: 'We treat search as part of the build: structure, speed and pages written for the queries you want.' },
  { initials: 'DM', name: 'Marketing', role: 'After launch', kind: 'Service', quote: 'Design, site and campaigns stay together, so ads and posts match the website people land on.' },
  { initials: 'GD', name: 'Graphic design', role: 'Brand assets', kind: 'Service', quote: 'Logo, social creatives and web design share one colour system, so the brand does not split across vendors.' },
]

export const faqs = [
  { q: 'What does Craftoweb do?', a: 'Craftoweb is a design and development studio. We do web design, web development, full stack development, graphic design, SEO and digital marketing. One team can take a project from the first layout to launch and the marketing after it.' },
  { q: 'Do you only build websites?', a: 'Websites are the centre of the work. Around them we design the brand graphics, build custom web apps when you need a back end, and run SEO and digital marketing so the site keeps bringing people in.' },
  { q: 'What is included in full stack development?', a: 'A full stack build covers the screens people use, the server and API behind them, and the database. Typical pieces are logins, dashboards, forms that save data, and an admin your team can use.' },
  { q: 'Can you redesign a site we already have?', a: 'Yes. We can redesign the interface, rebuild the pages, and keep the content that already works. SEO is part of that move so important URLs are not dropped on the floor.' },
  { q: 'How does SEO fit with a new website?', a: 'The build includes clean structure, fast pages and room for the content you want to rank. Ongoing SEO is a separate monthly engagement if you want search work after launch.' },
  { q: 'How do we start?', a: 'Tell us what you need on the contact page, or book a call. We reply with a scope, a timeline and a price. Design is shown before development starts.' },
]

export const contactFaqs = [
  { q: 'What services do you offer?', a: 'Full stack development, web development, web design, graphic design, SEO and digital marketing.' },
  { q: 'How long does a website take?', a: 'A standard business website is often 2–4 weeks after the content and design are agreed. A full stack product takes longer and is timed in the proposal.' },
  { q: 'Can one team do design and development?', a: 'Yes. Web design, graphic design and development sit together, so the site is built from the layouts we already agreed.' },
  { q: 'Do you offer marketing after launch?', a: 'Yes. SEO and digital marketing can continue as a monthly service once the site is live.' },
  { q: 'Will the site work on phones?', a: 'Yes. Every website and web design we ship is laid out for desktop and mobile.' },
]

export const serviceFaqs = faqs

export const projects = [
  { slug: 'company-website', title: 'Company website', type: 'Web Development', summary: 'A multi-page business site with service pages, a contact path and a CMS.', group: 'work' },
  { slug: 'product-dashboard', title: 'Product dashboard', type: 'Full Stack', summary: 'A signed-in web app with an API, roles and an admin the team uses daily.', group: 'work' },
  { slug: 'brand-refresh', title: 'Brand refresh', type: 'Graphic Design', summary: 'A logo, colour system and social templates, then a website designed to match.', group: 'work' },
  { slug: 'search-launch', title: 'Search-ready launch', type: 'SEO', summary: 'Page structure, metadata and content outlines prepared before the site goes live.', group: 'work' },
  { slug: 'campaign-site', title: 'Campaign site', type: 'Digital Marketing', summary: 'A landing page plus the ads and tracking around a single offer.', group: 'work' },
  { slug: 'storefront', title: 'Online storefront', type: 'Web Design', summary: 'A store layout focused on product photos, trust and a short path to checkout.', group: 'concept' },
]

export const aiServices = []

export const courses = [
  { title: 'Web design basics', text: 'Layout, type and colour for people who need to brief or review website design.', length: 'Workshop' },
  { title: 'SEO for site owners', text: 'How pages, speed and content affect search, without the jargon.', length: 'Workshop' },
]

export const jobs = [
  { title: 'Full stack developer', place: 'Remote · Project based', text: 'React or Next.js on the front, Node or Laravel on the back. You ship with designers and write things clients can maintain.' },
  { title: 'Web designer', place: 'Remote · Project based', text: 'Web design from wireframe to final UI, in the same navy and gold clarity we expect on the live site.' },
  { title: 'SEO & marketing executive', place: 'Remote · Project based', text: 'Search, content and simple reporting for the sites the studio builds.' },
]

export const guides = [
  {
    slug: 'website-or-web-app',
    title: 'Website or full stack app?',
    text: 'A website explains and captures enquiries. A full stack build is for logins, dashboards and data your team edits every day.',
    image: '/studio/web-development.jpg?v=2',
    quote: 'Build only what the business actually needs to run.',
    tags: ['Development', 'Full stack'],
  },
  {
    slug: 'design-before-code',
    title: 'Why design comes before code',
    text: 'Web design and graphic design are approved first. Development then follows those screens, so the build does not invent the brand.',
    image: '/studio/web-design.jpg?v=2',
    quote: 'Approve the screens before a line of code is written.',
    tags: ['Web design'],
  },
  {
    slug: 'seo-at-launch',
    title: 'SEO on the day you launch',
    text: 'Titles, structure, speed and internal links are cheaper to set during the build than to repair later.',
    image: '/studio/seo.jpg?v=2',
    quote: 'Search should read the page you already designed.',
    tags: ['SEO'],
  },
  {
    slug: 'one-team',
    title: 'Design, build and marketing in one place',
    text: 'The people who design the pages can also build them and run the campaigns, so the message stays the same.',
    image: '/studio/marketing.jpg?v=2',
    quote: 'One team keeps the message the same after launch.',
    tags: ['Marketing'],
  },
]

export const offices = [
  {
    flag: '',
    region: 'Studio',
    lines: ['Craftoweb · design, development and marketing'],
    hours: 'We reply within one business day',
    phone: 'info@craftoweb.com',
    tel: '',
    map: '',
    mapLabel: 'Email the studio',
  },
]

export const budgets = ['Under $2K', '$2K – $5K', '$5K – $10K', '$10K – $20K', '$20K+', 'Not sure yet']

export const partners = [
  { name: 'Web Design', src: '/brand/figma.svg' },
  { name: 'Web Development', src: '/brand/wordpress.svg' },
  { name: 'Full Stack', src: '/brand/nodejs.svg' },
  { name: 'Graphic Design', src: '/brand/dribbble.svg' },
  { name: 'SEO', src: '/brand/google.svg' },
  { name: 'Digital Marketing', src: '/brand/meta.svg' },
]

export function servicePath(service) {
  return service.path || `/services/${service.slug}`
}
