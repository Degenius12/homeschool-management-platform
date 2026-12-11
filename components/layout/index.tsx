import { ReactNode, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { CometHelp } from '@/components/help/comet'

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

  // Don't show layout on auth pages
  const isAuthPage = router.pathname.startsWith('/auth')

  if (isAuthPage || status === 'loading') {
    return <>{children}</>
  }

  if (status === 'unauthenticated') {
    return <>{children}</>
  }

  // Kid mode is full screen: no menu, no settings
  if (router.pathname.startsWith('/kid')) {
    return (
      <>
        {children}
        <CometHelp audience="kid" />
      </>
    )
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
      <CometHelp audience="parent" />
    </div>
  )
}

export default Layout
