import Link from 'next/link'
import { useRouter } from 'next/router'
import { cn } from '@/lib/utils'
import {
  Sun,
  Users,
  Calendar,
  BookOpen,
  BarChart3,
  Settings,
  ChevronLeft,
  GraduationCap,
  Smile,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  collapsed?: boolean
  onCollapse?: () => void
}

const navigation = [
  { name: 'Today', href: '/dashboard', icon: Sun },
  { name: 'Students', href: '/students', icon: Users },
  { name: 'Planner', href: '/planner', icon: Calendar },
  { name: 'Kid view', href: '/kid', icon: Smile },
  { name: 'Curriculum', href: '/curriculum', icon: BookOpen },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar({ collapsed = false, onCollapse }: SidebarProps) {
  const router = useRouter()

  return (
    <div
      className={cn(
        'no-print m-3 mr-0 flex flex-col rounded-3xl bg-card shadow-[0_6px_0_#cbd5e1] transition-all duration-300',
        collapsed ? 'w-16' : 'w-56'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-black">HomeschoolHub</span>
          </div>
        )}
        {onCollapse && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onCollapse}
            aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
            title={collapsed ? 'Expand menu' : 'Collapse menu'}
            className={cn(collapsed && 'mx-auto')}
          >
            <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Main" className="flex-1 space-y-1 p-2 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = router.pathname.startsWith(item.href)
          return (
            <Link
              key={item.name}
              href={item.href}
              title={item.name}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex min-h-[46px] items-center gap-3 rounded-2xl px-3 py-2 text-[15px] font-extrabold transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-[0_4px_0_rgba(0,0,0,.2)]'
                  : 'text-slate-600 hover:bg-accent hover:text-accent-foreground',
                collapsed && 'justify-center'
              )}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
