import { ReactNode, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { HelpGuide } from '@/components/help/help-guide'
import { KID_LOCK_KEY } from '@/components/kid/kid-shell'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { status } = useSession()
  const router = useRouter()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // On phones the menu starts as a narrow rail so the page has room
  useEffect(() => {
    if (window.innerWidth < 768) setSidebarCollapsed(true)
  }, [])

  // While a PIN-protected kid view is open, parent pages send you back to it
  const isKidPage = router.pathname.startsWith('/kid')
  useEffect(() => {
    if (status !== 'authenticated' || isKidPage || router.pathname.startsWith('/auth')) return
    if (localStorage.getItem(KID_LOCK_KEY)) router.replace('/kid')
  }, [status, isKidPage, router])

  // Don't show layout on auth pages
  const isAuthPage = router.pathname.startsWith('/auth')

  if (isAuthPage || status === 'loading') {
    return <>{children}</>
  }

  if (status === 'unauthenticated') {
    return <>{children}</>
  }

  // The first-run wizard and the kid view are full screen, without the menu
  if (router.pathname.startsWith('/onboarding') || isKidPage) {
    return <>{children}</>
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        collapsed={sidebarCollapsed}
        onCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 pb-24 md:p-6 md:pb-24">
          {children}
        </main>
      </div>
      <HelpGuide audience="parent" />
    </div>
  )
}

export default Layout
