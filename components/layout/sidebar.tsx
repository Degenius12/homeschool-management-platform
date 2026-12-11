import Link from 'next/link'
import { useRouter } from 'next/router'
import { cn } from '@/lib/utils'
import { ChevronLeft, Rocket as RocketIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PlanetLogo } from '@/components/space/art'

interface SidebarProps {
  collapsed?: boolean
  onCollapse?: () => void
}

const navigation = [
  { name: 'Mission Control', plain: 'Dashboard', href: '/dashboard', dot: '#4DE2F0' },
  { name: 'Crew', plain: 'Students', href: '/students', dot: '#FFD23F' },
  { name: 'Flight Plan', plain: 'Planner', href: '/planner', dot: '#FF7A66' },
  { name: 'Star Library', plain: 'Curriculum', href: '/curriculum', dot: '#5BE49B' },
  { name: "Ship's Log", plain: 'Reports', href: '/reports', dot: '#A78BFA' },
  { name: 'Settings', plain: '', href: '/settings', dot: '#8A93C9' },
]

export function Sidebar({ collapsed = false, onCollapse }: SidebarProps) {
  const router = useRouter()

  return (
    <div
      className={cn(
        'flex h-screen flex-col border-r bg-muted transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <PlanetLogo size={30} />
            <span className="font-display text-lg font-bold">HomeschoolHub</span>
          </div>
        )}
        {collapsed && (
          <span className="mx-auto">
            <PlanetLogo size={26} />
          </span>
        )}
        {onCollapse && !collapsed && (
          <Button variant="ghost" size="icon" onClick={onCollapse} aria-label="Collapse menu">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>
      {onCollapse && collapsed && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onCollapse}
          aria-label="Expand menu"
          className="mx-auto mt-2"
        >
          <ChevronLeft className="h-4 w-4 rotate-180" />
        </Button>
      )}

      {/* Navigation */}
      <nav aria-label="Main" className="flex-1 space-y-1 p-2 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = router.pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.plain || item.name}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                collapsed && 'justify-center'
              )}
            >
              <span
                className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                style={{ background: isActive ? '#0B1026' : item.dot }}
              />
              {!collapsed && (
                <span>
                  {item.name}
                  {item.plain && (
                    <span className={cn('ml-1 font-normal', isActive ? 'opacity-80' : 'opacity-70')}>
                      ({item.plain})
                    </span>
                  )}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Kid mode */}
      <div className="p-3">
        {collapsed ? (
          <Link
            href="/kid"
            aria-label="Launch kid mode"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning text-warning-foreground"
          >
            <RocketIcon className="h-5 w-5" />
          </Link>
        ) : (
          <div className="rounded-2xl border bg-card p-4 space-y-2">
            <p className="font-semibold">Hand the tablet over</p>
            <p className="text-xs text-muted-foreground">
              Kid mode shows only today&apos;s missions, with big buttons and no settings.
            </p>
            <Link
              href="/kid"
              className="block rounded-xl bg-warning py-2.5 text-center text-sm font-semibold text-warning-foreground hover:bg-warning/90"
            >
              Launch kid mode
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
