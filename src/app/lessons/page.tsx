'use client'

import Link from 'next/link'
import { ArrowLeft, BookOpen, Clock, Users, CheckCircle } from 'lucide-react'

export default function LessonsPage() {
  const todaysLessons = [
    {
      id: 1,
      subject: "Mathematics",
      time: "9:30 AM",
      duration: "60 min",
      students: ["Emma", "Jake"],
      description: "Emma: Addition with regrouping, Jake: Fraction operations",
      status: "upcoming",
      materials: ["TGTB Math Level 3", "TGTB Math Level 6", "Manipulatives"]
    },
    {
      id: 2,
      subject: "Language Arts",
      time: "10:45 AM", 
      duration: "45 min",
      students: ["Emma", "Jake"],
      description: "Reading comprehension and creative writing",
      status: "upcoming",
      materials: ["TGTB Language Arts", "Writing journals"]
    },
    {
      id: 3,
      subject: "Morning Basket",
      time: "9:00 AM",
      duration: "30 min", 
      students: ["Emma", "Jake"],
      description: "Scripture, poetry, and character trait discussion",
      status: "completed",
      materials: ["TGTB Morning Basket", "Poetry book"]
    },
    {
      id: 4,
      subject: "Nature Study",
      time: "2:00 PM",
      duration: "30 min",
      students: ["Emma", "Jake"], 
      description: "Outdoor exploration and nature journaling",
      status: "upcoming",
      materials: ["Nature journals", "Magnifying glasses"]
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'from-green-400 to-emerald-500'
      case 'in-progress': return 'from-yellow-400 to-orange-500'
      case 'upcoming': return 'from-blue-400 to-purple-500'
      default: return 'from-gray-400 to-gray-500'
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
                <BookOpen className="w-8 h-8 text-purple-500" />
                <span className="text-2xl font-bold text-gray-800 fredoka">Today's Lessons</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm bg-purple-100 px-3 py-1 rounded-full font-medium">
                March 15, 2025
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 fredoka mb-4">
            Today's Learning Schedule 📚
          </h1>
          <p className="text-lg text-gray-600">
            Johnson Family • {todaysLessons.length} lessons planned
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {todaysLessons.filter(l => l.status === 'completed').length}
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {todaysLessons.filter(l => l.status === 'upcoming').length}
                </div>
                <div className="text-sm text-gray-600">Remaining</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">2</div>
                <div className="text-sm text-gray-600">Students</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-red-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">4h</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {todaysLessons.reduce((total, lesson) => total + parseInt(lesson.duration), 0)}
                </div>
                <div className="text-sm text-gray-600">Total Minutes</div>
              </div>
            </div>
          </div>
        </div>

        {/* Lessons List */}
        <div className="space-y-6">
          {todaysLessons.sort((a, b) => a.time.localeCompare(b.time)).map((lesson) => (
            <div key={lesson.id} className="bg-white rounded-3xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className={`w-16 h-16 bg-gradient-to-r ${getStatusColor(lesson.status)} rounded-2xl flex items-center justify-center text-2xl`}>
                    {getStatusIcon(lesson.status)}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 fredoka">{lesson.subject}</h3>
                    <p className="text-gray-600">{lesson.time} • {lesson.duration}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-2 mb-2">
                    {lesson.students.map((student, index) => (
                      <span key={index} className="inline-block w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold">
                        {student[0]}
                      </span>
                    ))}
                  </div>
                  <button 
                    className={`px-6 py-2 rounded-lg font-bold text-white transition-all ${
                      lesson.status === 'completed' 
                        ? 'bg-green-500' 
                        : lesson.status === 'in-progress'
                        ? 'bg-yellow-500'
                        : 'bg-blue-500 hover:bg-blue-600'
                    }`}
                  >
                    {lesson.status === 'completed' ? 'Completed ✓' : 
                     lesson.status === 'in-progress' ? 'Continue' : 'Start Lesson'}
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Lesson Description</h4>
                  <p className="text-gray-600">{lesson.description}</p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Materials Needed</h4>
                  <div className="flex flex-wrap gap-2">
                    {lesson.materials.map((material, index) => (
                      <span key={index} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-lg text-sm font-medium">
                        {material}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-3xl p-6 shadow-xl">
          <h3 className="text-xl font-bold text-gray-800 fredoka mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="bg-gradient-to-r from-purple-400 to-pink-400 text-white rounded-xl p-4 text-center hover:shadow-lg transition-all">
              <div className="text-2xl mb-2">📝</div>
              <div className="font-bold">Add Lesson</div>
            </button>
            <button className="bg-gradient-to-r from-blue-400 to-emerald-400 text-white rounded-xl p-4 text-center hover:shadow-lg transition-all">
              <div className="text-2xl mb-2">📅</div>
              <div className="font-bold">View Schedule</div>
            </button>
            <Link href="/attendance" className="bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-xl p-4 text-center hover:shadow-lg transition-all">
              <div className="text-2xl mb-2">✅</div>
              <div className="font-bold">Mark Attendance</div>
            </Link>
            <Link href="/progress" className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl p-4 text-center hover:shadow-lg transition-all">
              <div className="text-2xl mb-2">📊</div>
              <div className="font-bold">View Progress</div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}