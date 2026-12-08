import { ExternalLink, Github, Gamepad2, Globe, Briefcase, Smile, Package } from 'lucide-react'

// Single source of truth for projects (used by Projects + Skills sections)
export const PROJECTS = [
  {
    period: '2025',
    name: 'LoveAlarm',
    kind: 'mobile',
    preview: 'radar',
    role: 'Developer',
    desc: 'Dating mobile app – scan for partners within a 10m radius via Bluetooth Low Energy.',
    tech: ['React Native', 'BLE', 'MongoDB'],
    icon: Briefcase,
    color: '#f43f5e',
    links: []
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
    name: 'GundamShop',
    kind: 'web',
    preview: 'shop',
    role: 'Fullstack Developer',
    desc: 'E-commerce web app specializing in selling Gundam models, supporting cart and ordering features.',
    tech: ['ReactJS', 'TailwindCSS', 'Redux', 'MongoDB'],
    icon: Briefcase,
    color: '#f97316',
    links: [
      { label: 'Website', href: 'https://ocan.ducanh.haiduong.name.vn/', icon: Globe },
      { label: 'GitHub', href: 'https://github.com/AnhDucNgo1245/GundamShop', icon: Github },
    ]
  },
  {
    period: '2025',
    name: 'DatVietSteel WMS',
    kind: 'web',
    preview: 'table',
    role: 'Fullstack Developer',
    desc: 'Professional warehouse management system designed for industrial steel inventory and logistics.',
    tech: ['ReactJS', 'NodeJS', 'Postgres', 'Supabase'],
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
