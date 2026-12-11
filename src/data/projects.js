import { ExternalLink, Github, Gamepad2, Globe, Briefcase, Smile, Package } from 'lucide-react'

// Single source of truth for projects (used by Projects + Skills sections)
export const PROJECTS = [
  {
    period: '09 - 12 / 2026',
    name: 'iKiot',
    kind: 'web',
    preview: 'table',
    role: 'Fullstack Developer',
    desc: 'Multi-tenant retail sales & inventory platform: orders, store pickup, returns, shipments, revenue reports and audit logs. Team of four, 140+ commits across the Next.js app and NestJS API.',
    tech: ['Next.js', 'NestJS', 'PostgreSQL', 'TypeScript'],
    icon: Package,
    color: '#0ea5e9',
    links: [
      { label: 'Website', href: 'https://dev.ikiot.io.vn', icon: Globe },
      { label: 'GitHub', href: 'https://github.com/I-Kiot', icon: Github },
    ]
  },
  {
    period: '03 - 12 / 2026',
    name: 'TheDarkDuck Portfolio',
    kind: 'web',
    preview: 'chart',
    role: 'Developer',
    desc: 'This website: two complete themes (cyberpunk & manga) and a real-time 3D mascot with custom GLSL shaders, optimized from a 5.4 MB model to 159 KB and running at ~144 FPS.',
    tech: ['ReactJS', 'Three.js', 'GLSL', 'Framer Motion'],
    icon: Globe,
    color: '#e879f9',
    links: [
      { label: 'Website', href: 'https://portfolio2-0-5m6x.vercel.app/', icon: Globe },
      { label: 'GitHub', href: 'https://github.com/AnhDucNgo1245/Portfolio2.0', icon: Github },
    ]
  },
  {
    period: '02 - 06 / 2026',
    name: 'DearU',
    kind: 'mobile',
    preview: 'radar',
    role: 'Developer',
    desc: 'Bluetooth (BLE) app that keeps couples connected: couple mode, partner profiles and push notifications. Built the auth, profile and couple screens, plus the 3D landing page.',
    tech: ['React Native', 'TypeScript', 'Three.js', 'GSAP'],
    icon: Smile,
    color: '#f43f5e',
    links: [
      { label: 'Website', href: 'https://www.dearu.info.vn/', icon: Globe },
      { label: 'GitHub', href: 'https://github.com/beethaaa', icon: Github },
      { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61590784142581', icon: ExternalLink },
    ]
  },
  {
    period: '03 / 2026',
    name: 'GundamShop',
    kind: 'web',
    preview: 'shop',
    role: 'Fullstack Developer',
    desc: 'E-commerce site for Gundam models: catalogs, search & filters, cart, checkout and order tracking. Built most of the storefront UI plus backend models and order logic.',
    tech: ['ReactJS', 'TailwindCSS', 'NodeJS', 'MongoDB'],
    icon: Briefcase,
    color: '#f97316',
    links: [
      { label: 'Website', href: 'https://ocan.ducanh.haiduong.name.vn/', icon: Globe },
      { label: 'GitHub', href: 'https://github.com/AnhDucNgo1245/GundamShop', icon: Github },
    ]
  },
  {
    period: '2025',
    name: 'CinemaManagement',
    kind: 'web',
    preview: 'seats',
    role: 'Fullstack Developer',
    desc: 'Fullstack cinema management system – create screening rooms, book tickets, checkout.',
    tech: ['ReactJS', 'NodeJS', 'MongoDB'],
    icon: Briefcase,
    color: '#ec4899',
    links: []
  },
  {
    period: '2025',
    name: 'DatVietSteel WMS',
    kind: 'web',
    preview: 'table',
    role: 'Fullstack Developer',
    desc: 'Professional warehouse management system designed for industrial steel inventory and logistics.',
    tech: ['ReactJS', 'NodeJS', 'PostgreSQL', 'Supabase'],
    icon: Package,
    color: '#94a3b8',
    links: [
      { label: 'Frontend', href: 'https://github.com/AnhDucNgo1245/wms-fe', icon: Github },
      { label: 'Backend', href: 'https://github.com/AnhDucNgo1245/warehouse-be', icon: Github },
    ]
  },
  {
    period: '2025',
    name: 'EmotiQ',
    kind: 'web',
    preview: 'chart',
    role: 'Developer',
    desc: 'AI-assisted web platform for tracking and analyzing emotional patterns in real-time.',
    tech: ['ReactJS', 'AI Integration', 'TailwindCSS'],
    icon: Smile,
    color: '#fb7185',
    links: [
      { label: 'GitHub', href: 'https://github.com/AnhDucNgo1245/EmotiQ_DOLAH', icon: Github },
    ]
  },
  {
    period: '01 - 03 / 2025',
    name: 'BeCompany',
    kind: 'web',
    preview: 'shop',
    role: 'Fullstack Developer',
    desc: 'E-commerce website specializing in selling teddy bears.',
    tech: ['Java', 'SQL Server', 'TailwindCSS'],
    icon: Briefcase,
    color: '#f59e0b',
    links: [
      { label: 'GitHub', href: 'https://github.com/AnhDucNgo1245/becompany', icon: Github },
    ]
  },
  {
    period: '05 - 07 / 2024',
    name: '3Rs – Road, Rules, Racer',
    kind: 'game',
    preview: 'road',
    role: 'Leader',
    desc: 'Educational and entertaining game teaching players traffic safety rules.',
    tech: ['Unity', 'C#', 'Aseprite'],
    icon: Gamepad2,
    color: '#a78bfa',
    links: [
      { label: 'Facebook', href: 'https://www.facebook.com/people/3Rs-Road-RulesRacer/61560319565014/', icon: Globe },
      { label: 'Website', href: 'https://highteam.vercel.app/', icon: ExternalLink },
    ]
  },
  {
    period: '03 - 04 / 2025',
    name: 'ToDoList',
    kind: 'web',
    preview: 'todo',
    role: 'Developer',
    desc: 'Web application for managing to-do lists.',
    tech: ['ReactJS', 'TailwindCSS'],
    icon: Briefcase,
    color: '#10b981',
    links: [
      { label: 'GitHub', href: 'https://github.com/AnhDucNgo1245/ToDo_List.git', icon: Github },
    ]
  },
  {
    period: '04 - 05 / 2025',
    name: 'EventHub',
    kind: 'web',
    preview: 'calendar',
    role: 'Developer',
    desc: 'Web application for managing school events.',
    tech: ['ReactJS', 'TailwindCSS'],
    icon: Briefcase,
    color: '#06b6d4',
    links: [
      { label: 'GitHub', href: 'https://github.com/AnhDucNgo1245/EventHub.git', icon: Github },
    ]
  },
]

export const SELECT_PROJECT_EVENT = 'da-select-project'

/** Jump to the Projects section and open the given project. */
export function openProject(name) {
  window.dispatchEvent(new CustomEvent(SELECT_PROJECT_EVENT, { detail: name }))
  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
}

/* ---- Derived helpers ---- */
export const hasLive = (p) => p.links.some((l) => /website/i.test(l.label))
export const hasCode = (p) => p.links.some((l) => l.href.includes('github.com'))

export const PROJECT_FILTERS = [
  { id: 'all', label: 'ALL', test: () => true },
  { id: 'web', label: 'WEB', test: (p) => p.kind === 'web' },
  { id: 'mobile', label: 'MOBILE', test: (p) => p.kind === 'mobile' },
  { id: 'game', label: 'GAME', test: (p) => p.kind === 'game' },
  { id: 'live', label: 'LIVE DEMO', test: hasLive },
  { id: 'code', label: 'OPEN SOURCE', test: hasCode },
]
