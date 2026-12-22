export const roleOptions = [
  {
    id: 'superadmin',
    label: 'Super admin',
    control: 'Every menu, including who can sign in and which role they get.',
  },
  {
    id: 'admin',
    label: 'Admin',
    control: 'Blog, services, testimonials, portfolio, SEO, contact and social. Cannot manage users.',
  },
  {
    id: 'developer',
    label: 'Developer',
    control: 'Can change blog and portfolio. Can view services and testimonials.',
  },
  {
    id: 'seo',
    label: 'SEO Specialist',
    control: 'Can change blog, services, portfolio and SEO. Can view testimonials.',
  },
  {
    id: 'designer',
    label: 'UI/UX Designer',
    control: 'Can change services and portfolio. Can view blog and testimonials.',
  },
  {
    id: 'bdm',
    label: 'BDM',
    control: 'Can change testimonials, contact and social. Can view blog, services and portfolio.',
  },
]

const roleAccess = {
  superadmin: {
    view: ['overview', 'posts', 'services', 'testimonials', 'portfolio', 'seo', 'contact', 'contactmail', 'social', 'users'],
    edit: ['posts', 'services', 'testimonials', 'portfolio', 'seo', 'contact', 'social', 'users'],
  },
  admin: {
    view: ['overview', 'posts', 'services', 'testimonials', 'portfolio', 'seo', 'contact','contactmail', 'social'],
    edit: ['posts', 'services', 'testimonials', 'portfolio', 'seo', 'contact', 'social'],
  },
  developer: {
    view: ['overview', 'posts', 'services', 'testimonials', 'portfolio'],
    edit: ['posts', 'portfolio'],
  },
  seo: {
    view: ['overview', 'posts', 'services', 'testimonials', 'portfolio', 'seo'],
    edit: ['posts', 'services', 'portfolio', 'seo'],
  },
  designer: {
    view: ['overview', 'posts', 'services', 'testimonials', 'portfolio'],
    edit: ['services', 'portfolio'],
  },
  bdm: {
    view: ['overview', 'posts', 'services', 'testimonials', 'portfolio', 'contact', 'contactmail', 'social'],
    edit: ['testimonials', 'contact', 'social'],
  },
}

export function roleById(id) {
  return roleOptions.find((role) => role.id === id) || { id, label: id || 'User', control: '' }
}

export function canView(role, tab) {
  if (tab === 'account' || tab === 'tasks') return Boolean(roleAccess[role])
  return Boolean(roleAccess[role]?.view.includes(tab))
}

export function canEdit(role, tab) {
  return Boolean(roleAccess[role]?.edit.includes(tab))
}
