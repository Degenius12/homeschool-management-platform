'use client'

import { 
  Plus, 
  Calendar, 
  FileText, 
  Users, 
  BarChart3, 
  Settings 
} from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function QuickActions() {
  const [notifications, setNotifications] = useState<string[]>([])
  const router = useRouter()

  const showNotification = (message: string) => {
    setNotifications(prev => [...prev, message])
    // Remove notification after 3 seconds
    setTimeout(() => {
      setNotifications(prev => prev.slice(1))
    }, 3000)
  }

  const handleAction = (actionTitle: string) => {
    switch (actionTitle) {
      case 'Manage Students':
        router.push('/students')
        break
      case 'Mark Attendance':
        router.push('/attendance')
        break
      case 'Add Lesson':
        router.push('/curriculum')
        break
      case 'Generate Report':
        router.push('/reports')
        break
      case 'Settings':
        router.push('/settings')
        break
      default:
        showNotification(`${actionTitle} clicked! Feature coming soon...`)
    }
    console.log(`Action triggered: ${actionTitle}`)
  }

  const actions = [
    {
      title: "Mark Attendance",
      description: "Record today's school day",
      icon: Calendar,
      color: "bg-green-500 hover:bg-green-600",
      priority: "high"
    },
    {
      title: "Manage Students",
      description: "View & edit profiles",
      icon: Users,
      color: "bg-blue-500 hover:bg-blue-600",
      priority: "high"
    },
    {
      title: "Add Lesson",
      description: "Plan activities",
      icon: Plus,
      color: "bg-indigo-500 hover:bg-indigo-600",
      priority: "medium"
    },
    {
      title: "Generate Report",
      description: "Create transcript",
      icon: FileText,
      color: "bg-purple-500 hover:bg-purple-600",
      priority: "low"
    }
  ]

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm relative">
      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="absolute top-4 right-4 z-10 space-y-2">
          {notifications.map((notification, index) => (
            <div
              key={index}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg text-sm animate-in slide-in-from-top-2"
            >
              {notification}
            </div>
          ))}
        </div>
      )}

      <div className="p-8 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <h3 className="text-3xl font-bold text-gray-900">Daily Actions</h3>
        <p className="text-lg text-gray-600 mt-2">Quick access to your most common tasks</p>
      </div>
      <div className="p-8">
        <div className="grid grid-cols-2 gap-6">
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleAction(action.title)}
              className={`${action.color} text-white p-8 rounded-xl text-left transition-all duration-200 cursor-pointer transform hover:scale-105 hover:shadow-lg`}
            >
              <action.icon className="h-10 w-10 mb-4" />
              <h4 className="font-semibold text-xl mb-2">{action.title}</h4>
              <p className="text-lg opacity-90 leading-relaxed">{action.description}</p>
            </button>
          ))}
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-200">
          <button 
            onClick={() => handleAction('Settings')}
            className="w-full flex items-center justify-center space-x-3 py-3 text-gray-600 hover:text-gray-800 transition-colors cursor-pointer"
          >
            <Settings className="h-6 w-6" />
            <span className="text-lg">More Options</span>
          </button>
        </div>
      </div>
    </div>
  )
}