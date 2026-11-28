import type { ReactNode } from 'react'

type Name = 'grid'|'book'|'flask'|'layers'|'cards'|'chart'|'star'|'note'|'search'|'sun'|'moon'|'menu'|'chevron'|'check'|'clock'|'close'|'arrow'|'play'|'bookmark'|'print'|'reset'|'target'|'plus'|'minus'|'shuffle'|'filter'|'spark'|'home'|'list'|'trophy'
const shapes: Record<Name, ReactNode> = {
  grid:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  book:<><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20M8 7h8"/></>,
  flask:<><path d="M9 3h6M10 3v6.5l-5.5 9A2.3 2.3 0 0 0 6.5 22h11a2.3 2.3 0 0 0 2-3.5l-5.5-9V3"/><path d="M8 15h8"/></>,
  layers:<><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
  cards:<><rect x="3" y="5" width="15" height="16" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12M7 10h7M7 14h7"/></>,
  chart:<><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/></>,
  star:<><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/></>,
  note:<><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h8"/></>,
  search:<><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
  sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
  moon:<path d="M20.8 14.2A8.8 8.8 0 0 1 9.8 3.2 9 9 0 1 0 20.8 14.2Z"/>,
  menu:<><path d="M4 6h16M4 12h16M4 18h16"/></>,
  chevron:<path d="m9 18 6-6-6-6"/>,
  check:<path d="m5 12 4 4L19 6"/>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  close:<><path d="m6 6 12 12M18 6 6 18"/></>,
  arrow:<><path d="M5 12h14M13 6l6 6-6 6"/></>,
  play:<><path d="m8 5 12 7-12 7z"/></>,
  bookmark:<><path d="M6 4h12v17l-6-4-6 4z"/></>,
  print:<><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></>,
  reset:<><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  plus:<><path d="M12 5v14M5 12h14"/></>,
  minus:<path d="M5 12h14"/>,
  shuffle:<><path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h2a5 5 0 0 0 4-2l8-10a5 5 0 0 1 4-2h2M2 6h2a5 5 0 0 1 4 2l1 1M13 15l3 3a5 5 0 0 0 4 2h2"/></>,
  filter:<><path d="M4 6h16M7 12h10m-7 6h4"/><circle cx="8" cy="6" r="1"/><circle cx="15" cy="12" r="1"/></>,
  spark:<><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/></>,
  home:<><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z"/></>,
  list:<><path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/></>,
  trophy:<><path d="M8 21h8m-4-4v4M7 4h10v6a5 5 0 0 1-10 0zM7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4"/></>,
}

export function Icon({name,size=18,className}:{name:Name;size?:number;className?:string}) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>
}

export type IconName = Name
