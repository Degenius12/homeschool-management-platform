'use client'

import { Home, GraduationCap, Calendar, BookOpen } from 'lucide-react'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'

// Family Overview Component (extracted from the first DashboardPage)
function FamilyOverview() {
  // This would typically fetch data from your database
  const familyData = {
    familyName: "Johnson Family",
    schoolYear: "2024-2025",
    daysCompleted: 127,
    daysRequired: 180,
    students: [
      {
        id: 1,
        firstName: "Emma",
        lastName: "Johnson",
        grade: "3rd Grade",
        age: 8,
        todayHours: 4.5,
        present: true,
        subjects: [
          { name: "Math", progress: 78, grade: "A-" },
          { name: "Reading", progress: 85, grade: "A" },
          { name: "Science", progress: 82, grade: "A-" },
          { name: "Art", progress: 95, grade: "A+" }
        ]
      },
      {
        id: 2,
        firstName: "Jake",
        lastName: "Johnson",
        grade: "6th Grade", 
        age: 11,
        todayHours: 5.2,
        present: true,
        subjects: [
          { name: "Math", progress: 91, grade: "A+" },
          { name: "Language Arts", progress: 88, grade: "A" },
          { name: "History", progress: 85, grade: "A-" },
          { name: "Science", progress: 92, grade: "A+" }
        ]
      }
    ]
  }

  const compliancePercentage = Math.round((familyData.daysCompleted / familyData.daysRequired) * 100)

  return (
    <div className="space-y-8">
      {/* Compact Welcome Section - Matches Student Card Size */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 rounded-3xl shadow-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold fredoka mb-1">
              Good morning, {familyData.familyName}! ☀️
            </h1>
            <p className="text-base opacity-90">
              Ready for another day of learning and discovery? 
            </p>
          </div>
          <div className="flex space-x-4">
            <div className="bg-white/20 backdrop-blur rounded-xl p-4 text-center">
              <div className="text-xl font-bold fredoka">{familyData.daysCompleted}</div>
              <div className="text-sm opacity-90">Days</div>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-xl p-4 text-center">
              <div className="text-xl font-bold fredoka">
                {familyData.students.reduce((total, student) => total + student.todayHours, 0)}h
              </div>
              <div className="text-sm opacity-90">Today</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link href="/lessons" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 group">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
            <span className="text-2xl">📚</span>
          </div>
          <h3 className="font-bold text-gray-800 fredoka">Today's Lessons</h3>
          <p className="text-sm text-gray-600">Start learning</p>
        </Link>

        <Link href="/attendance" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 group">
          <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
            <span className="text-2xl">✅</span>
          </div>
          <h3 className="font-bold text-gray-800 fredoka">Mark Attendance</h3>
          <p className="text-sm text-gray-600">Log hours</p>
        </Link>

        <Link href="/progress" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 group">
          <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
            <span className="text-2xl">📊</span>
          </div>
          <h3 className="font-bold text-gray-800 fredoka">View Progress</h3>
          <p className="text-sm text-gray-600">Check grades</p>
        </Link>

        <Link href="/portfolio" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 group">
          <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-red-500 rounded-full flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
            <span className="text-2xl">📁</span>
          </div>
          <h3 className="font-bold text-gray-800 fredoka">Portfolio</h3>
          <p className="text-sm text-gray-600">Add work</p>
        </Link>
      </div>

      {/* Students Dashboard */}
      <div className="grid lg:grid-cols-2 gap-8">
        {familyData.students.map((student, index) => (
          <div key={student.id} className="bg-white rounded-3xl shadow-xl p-6">
            {/* Student Header */}
            <div className={`bg-gradient-to-r ${
              index === 0 
                ? 'from-purple-400 to-pink-400' 
                : 'from-blue-400 to-emerald-400'
            } rounded-2xl p-6 text-white mb-6`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-2xl font-bold text-gray-800">
                      {student.firstName[0]}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold fredoka">
                      {student.firstName} ({student.grade})
                    </h3>
                    <p className="opacity-90">Age {student.age} • TGTB Level {student.grade[0]}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">Today: {student.todayHours} hours</p>
                  <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold ${
                    student.present 
                      ? 'bg-green-400 text-white' 
                      : 'bg-gray-300 text-gray-600'
                  }`}>
                    {student.present ? 'Present ✓' : 'Not Marked'}
                  </span>
                </div>
              </div>
            </div>

            {/* Subject Progress */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-gray-800 fredoka mb-4">
                Subject Progress
              </h4>
              {student.subjects.map((subject, subjectIndex) => (
                <div key={subjectIndex} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-800">{subject.name}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">{subject.progress}%</span>
                      <span className={`px-2 py-1 rounded-lg text-xs font-bold text-white ${
                        subject.grade.startsWith('A') ? 'bg-green-500' :
                        subject.grade.startsWith('B') ? 'bg-blue-500' :
                        subject.grade.startsWith('C') ? 'bg-yellow-500' :
                        'bg-gray-500'
                      }`}>
                        {subject.grade}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="h-3 rounded-full bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-500"
                      style={{ width: `${subject.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Tennessee Compliance Widget
function TNComplianceWidget() {
  const complianceData = {
    noticeOfIntentFiled: true,
    daysCompleted: 127,
    daysRequired: 180,
    testingRequired: true,
    testingCompleted: false,
    nextTestingDate: "April 2025",
    portfolioItems: 189,
    complianceScore: 95
  }

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-800 fredoka">
          Tennessee Compliance 🏛️
        </h3>
        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
          <span className="text-white font-bold">TN</span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl border border-green-200">
          <span className="font-medium text-gray-800">Notice of Intent</span>
          <span className="bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-bold">
            ✓ Filed
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-blue-50 rounded-xl border border-blue-200">
          <span className="font-medium text-gray-800">School Days</span>
          <span className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm font-bold">
            {complianceData.daysCompleted}/{complianceData.daysRequired}
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-xl border border-yellow-200">
          <span className="font-medium text-gray-800">Required Testing</span>
          <span className="bg-yellow-500 text-white px-3 py-1 rounded-lg text-sm font-bold">
            Due {complianceData.nextTestingDate}
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-purple-50 rounded-xl border border-purple-200">
          <span className="font-medium text-gray-800">Portfolio Items</span>
          <span className="bg-purple-500 text-white px-3 py-1 rounded-lg text-sm font-bold">
            {complianceData.portfolioItems} items
          </span>
        </div>
      </div>

      <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl">
        <div className="text-center">
          <div className="text-3xl font-bold text-green-600 fredoka mb-2">
            {complianceData.complianceScore}%
          </div>
          <div className="text-sm text-gray-600">Compliance Score</div>
          <div className="w-full bg-gray-200 rounded-full h-3 mt-3">
            <div 
              className="bg-gradient-to-r from-green-400 to-blue-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${complianceData.complianceScore}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Today's Schedule Widget
function TodaysSchedule() {
  const schedule = [
    {
      time: "9:00 AM",
      duration: "30 min",
      activity: "Morning Basket Time",
      description: "Scripture, Poetry, Character trait",
      students: "All students",
      completed: true,
      color: "from-yellow-400 to-orange-400"
    },
    {
      time: "9:30 AM", 
      duration: "60 min",
      activity: "Mathematics",
      description: "Emma: Addition, Jake: Fractions",
      students: "Individual levels",
      completed: false,
      color: "from-blue-400 to-purple-500"
    },
    {
      time: "10:45 AM",
      duration: "45 min", 
      activity: "Language Arts",
      description: "Reading comprehension and writing",
      students: "All levels",
      completed: false,
      color: "from-green-400 to-emerald-500"
    },
    {
      time: "2:00 PM",
      duration: "30 min",
      activity: "Nature Study",
      description: "Outdoor exploration and observation",
      students: "All students", 
      completed: false,
      color: "from-pink-400 to-rose-500"
    }
  ]

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-800 fredoka">
          Today's Schedule 📅
        </h3>
        <span className="text-sm bg-gray-100 px-3 py-1 rounded-full font-medium">
          March 15, 2025
        </span>
      </div>

      <div className="space-y-4">
        {schedule.map((item, index) => (
          <div key={index} className={`rounded-xl p-4 border-l-4 ${
            item.completed 
              ? 'bg-green-50 border-green-400' 
              : 'bg-gray-50 border-gray-300'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-sm font-semibold text-gray-600">{item.time}</div>
                  <div className="text-xs text-gray-500">{item.duration}</div>
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 fredoka">{item.activity}</h4>
                  <p className="text-sm text-gray-600">{item.description}</p>
                  <p className="text-xs text-gray-500">{item.students}</p>
                </div>
              </div>
              <button className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                item.completed
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}>
                {item.completed ? 'Complete ✓' : 'Start'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Recent Achievements Widget
function RecentAchievements() {
  const achievements = [
    {
      student: "Emma",
      achievement: "Reading Streak",
      description: "10 days in a row!",
      icon: "📖",
      color: "from-purple-400 to-pink-400",
      date: "Today"
    },
    {
      student: "Jake", 
      achievement: "Math Master",
      description: "Multiplication tables completed",
      icon: "🧮",
      color: "from-blue-400 to-emerald-400",
      date: "Yesterday"
    },
    {
      student: "Family",
      achievement: "Attendance Champion",
      description: "Perfect week!",
      icon: "🏆",
      color: "from-yellow-400 to-orange-400",
      date: "This week"
    }
  ]

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl">
      <h3 className="text-2xl font-bold text-gray-800 fredoka mb-6">
        Recent Achievements 🌟
      </h3>
      
      <div className="space-y-4">
        {achievements.map((achievement, index) => (
          <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl">
            <div className={`w-12 h-12 bg-gradient-to-r ${achievement.color} rounded-full flex items-center justify-center`}>
              <span className="text-2xl">{achievement.icon}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-800">{achievement.achievement}</h4>
                <span className="text-xs text-gray-500">{achievement.date}</span>
              </div>
              <p className="text-sm text-gray-600">{achievement.student} • {achievement.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Main Dashboard Page Component - SINGLE EXPORT DEFAULT
export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-yellow-50">
      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-sm shadow-lg border-b-4 border-yellow-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full flex items-center justify-center animate-pulse">
                  <span className="text-white font-bold text-lg">🎓</span>
                </div>
                <span className="text-2xl font-bold text-gray-800 fredoka">
                  Tennessee Homeschool
                </span>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <Link href="/dashboard" className="text-purple-600 font-semibold border-b-2 border-purple-600">
                Dashboard
              </Link>
              <Link href="/students" className="text-gray-700 hover:text-purple-600 transition font-semibold">
                Students
              </Link>
              <Link href="/schedule" className="text-gray-700 hover:text-purple-600 transition font-semibold">
                Schedule
              </Link>
              <Link href="/reports" className="text-gray-700 hover:text-purple-600 transition font-semibold">
                Reports
              </Link>
              <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">MJ</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2">
            <Suspense fallback={<div className="loading-shimmer h-64 rounded-3xl"></div>}>
              <FamilyOverview />
            </Suspense>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <Suspense fallback={<div className="loading-shimmer h-64 rounded-3xl"></div>}>
              <TNComplianceWidget />
            </Suspense>
            
            <Suspense fallback={<div className="loading-shimmer h-64 rounded-3xl"></div>}>
              <TodaysSchedule />
            </Suspense>
            
            <Suspense fallback={<div className="loading-shimmer h-64 rounded-3xl"></div>}>
              <RecentAchievements />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}
