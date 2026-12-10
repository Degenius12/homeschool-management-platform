'use client'

import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, Plus, Filter } from 'lucide-react'
import { useState } from 'react'

export default function SchedulePage() {
  const [selectedView, setSelectedView] = useState('week')
  const [selectedDate, setSelectedDate] = useState('2025-03-15')

  const weeklySchedule = [
    {
      day: "Monday",
      date: "March 10",
      lessons: [
        { time: "9:00 AM", subject: "Morning Basket", duration: "30 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "9:30 AM", subject: "Mathematics", duration: "60 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "10:45 AM", subject: "Language Arts", duration: "45 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "2:00 PM", subject: "Science Lab", duration: "45 min", students: ["Emma", "Jake"], status: "completed" }
      ]
    },
    {
      day: "Tuesday", 
      date: "March 11",
      lessons: [
        { time: "9:00 AM", subject: "Morning Basket", duration: "30 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "9:30 AM", subject: "Mathematics", duration: "60 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "10:45 AM", subject: "Reading Time", duration: "45 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "1:30 PM", subject: "History", duration: "60 min", students: ["Jake"], status: "completed" },
        { time: "2:30 PM", subject: "Art Class", duration: "45 min", students: ["Emma"], status: "completed" }
      ]
    },
    {
      day: "Wednesday",
      date: "March 12", 
      lessons: [
        { time: "9:00 AM", subject: "Morning Basket", duration: "30 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "9:30 AM", subject: "Mathematics", duration: "60 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "10:45 AM", subject: "Language Arts", duration: "45 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "2:00 PM", subject: "Nature Study", duration: "60 min", students: ["Emma", "Jake"], status: "completed" }
      ]
    },
    {
      day: "Thursday",
      date: "March 13",
      lessons: [
        { time: "9:00 AM", subject: "Morning Basket", duration: "30 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "9:30 AM", subject: "Mathematics", duration: "60 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "10:45 AM", subject: "Writing Workshop", duration: "45 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "1:30 PM", subject: "History", duration: "60 min", students: ["Jake"], status: "completed" },
        { time: "2:30 PM", subject: "Music Appreciation", duration: "30 min", students: ["Emma", "Jake"], status: "completed" }
      ]
    },
    {
      day: "Friday",
      date: "March 14",
      lessons: [
        { time: "9:00 AM", subject: "Morning Basket", duration: "30 min", students: ["Emma", "Jake"], status: "completed" },
        { time: "9:30 AM", subject: "Mathematics", duration: "60 min", students: ["Emma", "Jake"], status: "upcoming" },
        { time: "10:45 AM", subject: "Language Arts", duration: "45 min", students: ["Emma", "Jake"], status: "upcoming" },
        { time: "2:00 PM", subject: "Science Experiment", duration: "60 min", students: ["Emma", "Jake"], status: "upcoming" }
      ]
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 border-green-300 text-green-800'
      case 'in-progress': return 'bg-yellow-100 border-yellow-300 text-yellow-800'
      case 'upcoming': return 'bg-blue-100 border-blue-300 text-blue-800'
      default: return 'bg-gray-100 border-gray-300 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return '✅'
      case 'in-progress': return '⏳'
      case 'upcoming': return '📚'
      default: return '📖'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-yellow-50">
      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-sm shadow-lg border-b-4 border-yellow-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/dashboard" className="flex items-center space-x-2 mr-8">
                <ArrowLeft className="w-6 h-6 text-gray-600" />
                <span className="text-gray-600 hover:text-purple-600">Back to Dashboard</span>
              </Link>
              <div className="flex items-center space-x-2">
                <Calendar className="w-8 h-8 text-blue-500" />
                <span className="text-2xl font-bold text-gray-800 fredoka">Weekly Schedule</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select 
                value={selectedView}
                onChange={(e) => setSelectedView(e.target.value)}
                className="bg-blue-100 px-3 py-1 rounded-full font-medium text-sm"
              >
                <option value="week">Week View</option>
                <option value="month">Month View</option>
                <option value="day">Day View</option>
              </select>
              <button className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-semibold flex items-center space-x-2 hover:bg-purple-200 transition-all">
                <Plus className="w-4 h-4" />
                <span>Add Lesson</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 fredoka mb-4">
            Learning Schedule 📅
          </h1>
          <p className="text-lg text-gray-600">
            Johnson Family • Week of March 10-14, 2025
          </p>
        </div>

        {/* Week Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">✓</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">19</div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">4</div>
                <div className="text-sm text-gray-600">Remaining</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">17h</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">17</div>
                <div className="text-sm text-gray-600">Total Hours</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-red-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">2</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">2</div>
                <div className="text-sm text-gray-600">Students</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">5</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">5</div>
                <div className="text-sm text-gray-600">School Days</div>
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Schedule Grid */}
        <div className="bg-white rounded-3xl shadow-xl p-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {weeklySchedule.map((day, dayIndex) => (
              <div key={dayIndex} className="space-y-4">
                {/* Day Header */}
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-800 fredoka">{day.day}</h3>
                  <p className="text-sm text-gray-600">{day.date}</p>
                </div>

                {/* Day's Lessons */}
                <div className="space-y-3">
                  {day.lessons.map((lesson, lessonIndex) => (
                    <div 
                      key={lessonIndex} 
                      className={`p-3 rounded-xl border-2 transition-all hover:shadow-md cursor-pointer ${getStatusColor(lesson.status)}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg">{getStatusIcon(lesson.status)}</span>
                        <span className="text-xs font-medium">{lesson.duration}</span>
                      </div>
                      <h4 className="font-bold text-sm mb-1">{lesson.subject}</h4>
                      <p className="text-xs opacity-75">{lesson.time}</p>
                      <div className="flex items-center space-x-1 mt-2">
                        {lesson.students.map((student, studentIndex) => (
                          <span 
                            key={studentIndex}
                            className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-xs font-bold"
                          >
                            {student[0]}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Lesson Button */}
                <button className="w-full p-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-purple-400 hover:text-purple-600 transition-all">
                  <Plus className="w-4 h-4 mx-auto mb-1" />
                  <span className="text-xs">Add Lesson</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Schedule Templates */}
        <div className="mt-8 bg-white rounded-3xl p-6 shadow-xl">
          <h3 className="text-xl font-bold text-gray-800 fredoka mb-4">Schedule Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="p-4 bg-purple-50 rounded-xl border border-purple-200 hover:bg-purple-100 transition-all">
              <div className="text-2xl mb-2">📚</div>
              <div className="font-bold text-gray-800">TGTB Standard</div>
              <div className="text-sm text-gray-600">Morning Basket + Core Subjects</div>
            </button>
            <button className="p-4 bg-blue-50 rounded-xl border border-blue-200 hover:bg-blue-100 transition-all">
              <div className="text-2xl mb-2">🔬</div>
              <div className="font-bold text-gray-800">Science Focus</div>
              <div className="text-sm text-gray-600">Extra Science Labs & Experiments</div>
            </button>
            <button className="p-4 bg-green-50 rounded-xl border border-green-200 hover:bg-green-100 transition-all">
              <div className="text-2xl mb-2">🎨</div>
              <div className="font-bold text-gray-800">Arts Integration</div>
              <div className="text-sm text-gray-600">Creative Arts + Core Learning</div>
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-3xl p-6 border border-purple-200">
          <h3 className="text-xl font-bold text-gray-800 fredoka mb-4">Schedule Management</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/lessons" className="bg-white text-gray-800 rounded-xl p-4 text-center hover:shadow-lg transition-all border border-purple-200">
              <div className="text-2xl mb-2">📖</div>
              <div className="font-bold">Today's Lessons</div>
            </Link>
            <button className="bg-white text-gray-800 rounded-xl p-4 text-center hover:shadow-lg transition-all border border-purple-200">
              <div className="text-2xl mb-2">📅</div>
              <div className="font-bold">Bulk Edit</div>
            </button>
            <button className="bg-white text-gray-800 rounded-xl p-4 text-center hover:shadow-lg transition-all border border-purple-200">
              <div className="text-2xl mb-2">📋</div>
              <div className="font-bold">Copy Week</div>
            </button>
            <button className="bg-white text-gray-800 rounded-xl p-4 text-center hover:shadow-lg transition-all border border-purple-200">
              <div className="text-2xl mb-2">📤</div>
              <div className="font-bold">Export Schedule</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}