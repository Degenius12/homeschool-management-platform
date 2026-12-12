import { useSession, signOut } from 'next-auth/react'
import { Bell, Search, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import { Input } from '@/components/ui/input'

export function Header() {
  const { data: session } = useSession()
  return (
    <header className="no-print z-40 mx-3 mt-3 rounded-3xl bg-card shadow-[0_6px_0_#cbd5e1] md:mx-6">
      <div className="flex h-16 items-center gap-2 px-3 md:gap-4 md:px-6">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <label htmlFor="global-search" className="sr-only">Search students, lessons and reports</label>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="global-search"
              type="search"
              placeholder="Search students, lessons, reports..."
              className="rounded-full border-0 bg-slate-100 pl-10"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Notifications */}
          <Button
            variant="ghost"
            className="relative h-11 gap-2 px-3"
            aria-label="Alerts"
            title="Alerts: reminders about attendance and testing"
          >
            <Bell className="h-5 w-5" />
            <span className="hidden lg:inline">Alerts</span>
          </Button>

          {/* User Menu */}
          <div className="flex items-center gap-3 ml-2">
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium">
                {session?.user?.name || 'User'}
              </p>
              <p className="text-xs text-muted-foreground">
                {session?.user?.email}
              </p>
            </div>
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(session?.user?.name || 'User')}
              </AvatarFallback>
            </Avatar>
            <Button
              variant="ghost"
              className="h-11 gap-2 px-3"
              aria-label="Sign out"
              title="Sign out"
              onClick={() => signOut({ callbackUrl: '/auth/login' })}
            >
              <LogOut className="h-5 w-5" />
              <span className="hidden lg:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
