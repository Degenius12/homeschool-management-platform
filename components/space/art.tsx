// Small drawings shared by the Mission Control theme.

export function PlanetLogo({ size = 34 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 34 34">
      <circle cx="17" cy="17" r="16" fill="#151B3D" stroke="#4DE2F0" strokeWidth="2" />
      <ellipse cx="17" cy="17" rx="15" ry="5" fill="none" stroke="#FFD23F" strokeWidth="2" transform="rotate(-25 17 17)" />
      <circle cx="17" cy="17" r="5" fill="#FF7A66" />
    </svg>
  )
}

export function Rocket({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" width="56" height="40" viewBox="0 0 56 40" className={className}>
      <path d="M4 20 L16 12 L16 28 Z" fill="#FF7A66" />
      <path d="M14 10 H36 C46 10 52 16 54 20 C52 24 46 30 36 30 H14 Z" fill="#F2F4FF" />
      <circle cx="38" cy="20" r="5" fill="#0B1026" stroke="#4DE2F0" strokeWidth="2" />
      <path d="M18 10 L12 2 H24 L30 10 Z M18 30 L12 38 H24 L30 30 Z" fill="#FFD23F" />
    </svg>
  )
}

const CREW_COLORS = ['#4DE2F0', '#FFD23F', '#FF7A66', '#5BE49B', '#A78BFA']

export function crewColor(index: number) {
  return CREW_COLORS[index % CREW_COLORS.length]
}

export function CrewAvatar({ color, size = 52 }: { color: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 52 52" className="flex-shrink-0">
      <circle cx="26" cy="26" r="25" fill={color} />
      <circle cx="26" cy="24" r="13" fill="#0B1026" />
      <circle cx="21" cy="23" r="2.5" fill="#F2F4FF" />
      <circle cx="31" cy="23" r="2.5" fill="#F2F4FF" />
      <path d="M21 29 Q26 33 31 29" stroke="#F2F4FF" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

const SUBJECT_COLORS: Record<string, string> = {
  'language arts': '#5BE49B',
  math: '#4DE2F0',
  'book studies': '#FFD23F',
  reading: '#FFD23F',
  science: '#FF7A66',
  history: '#A78BFA',
  handwriting: '#A78BFA',
}

export function subjectColor(subject: string) {
  return SUBJECT_COLORS[subject?.toLowerCase()] || '#4DE2F0'
}

export function subjectCode(subject: string) {
  const words = (subject || 'Lesson').trim().split(/\s+/)
  const code = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)
  return code.toUpperCase()
}
