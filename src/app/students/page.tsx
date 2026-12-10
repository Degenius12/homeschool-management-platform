'use client'

import Link from 'next/link'
import { ArrowLeft, Users, Edit, Plus, TrendingUp } from 'lucide-react'

export default function StudentsPage() {
  const students = [
    {
      id: 1,
      firstName: "Emma",
      lastName: "Johnson",
      grade: "3rd Grade",
      age: 8,
      level: "3",
      enrollmentDate: "August 2024",
      overallProgress: 85,
      currentStreak: 10,
      subjects: [
        { name: "Math", progress: 78, grade: "A-", trend: "up" },
        { name: "Reading", progress: 85, grade: "A", trend: "up" },
        { name: "Science", progress: 82, grade: "A-", trend: "stable" },
        { name: "Art", progress: 95, grade: "A+", trend: "up" }
      ],
      profileImage: "E"
    },
    {
      id: 2,
      firstName: "Jake", 
      lastName: "Johnson",
      grade: "6th Grade",
      age: 11,
      level: "6",
      enrollmentDate: "August 2024",
      overallProgress: 89,
      currentStreak: 7,
      subjects: [
        { name: "Math", progress: 91, grade: "A+", trend: "up" },
        { name: "Language Arts", progress: 88, grade: "A", trend: "up" },
        { name: "History", progress: 85, grade: "A-", trend: "stable" },
        { name: "Science", progress: 92, grade: "A+", trend: "up" }
      ],
      profileImage: "J"
    }
  ]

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
                <Users className="w-8 h-8 text-blue-500" />
                <span className="text-2xl font-bold text-gray-800 fredoka">Student Management</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-semibold flex items-center space-x-2 hover:bg-purple-200 transition-all">
                <Plus className="w-4 h-4" />
                <span>Add Student</span>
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
            Student Profiles 👥
          </h1>
          <p className="text-lg text-gray-600">
            Johnson Family • Managing {students.length} students
          </p>
        </div>

        {/* Family Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{students.length}</div>
                <div className="text-sm text-gray-600">Active Students</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {Math.round(students.reduce((sum, s) => sum + s.overallProgress, 0) / students.length)}%
                </div>
                <div className="text-sm text-gray-600">Average Progress</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">3-6</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">TGTB</div>
                <div className="text-sm text-gray-600">Grade Levels</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-red-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">🏆</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">A-</div>
                <div className="text-sm text-gray-600">Family Average</div>
              </div>
            </div>
          </div>
        </div>

        {/* Student Cards */}
        <div className="space-y-8">
          {students.map((student, index) => (
            <div key={student.id} className="bg-white rounded-3xl shadow-xl p-6">
              {/* Student Header */}
              <div className={`bg-gradient-to-r ${
                index === 0 
                  ? 'from-purple-400 to-pink-400' 
                  : 'from-blue-400 to-emerald-400'
              } rounded-2xl p-6 text-white mb-6`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                      <span className="text-3xl font-bold text-gray-800">
                        {student.profileImage}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-3xl font-bold fredoka">
                        {student.firstName} {student.lastName}
                      </h3>
                      <p className="opacity-90 text-lg">{student.grade} • Age {student.age} • TGTB Level {student.level}</p>
                      <p className="opacity-75 text-sm">Enrolled: {student.enrollmentDate}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-5xl font-bold">{student.overallProgress}%</div>
                    <div className="text-sm opacity-90">Overall Progress</div>
                    <div className="mt-2 bg-white/20 backdrop-blur rounded-lg px-3 py-1">
                      <span className="text-sm font-semibold">{student.currentStreak} day streak</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Student Details */}
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Academic Progress */}
                <div>
                  <h4 className="text-xl font-bold text-gray-800 fredoka mb-4">Academic Progress</h4>
                  <div className="space-y-4">
                    {student.subjects.map((subject, subjectIndex) => (
                      <div key={subjectIndex} className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-gray-800">{subject.name}</span>
                            <span className="text-lg">
                              {subject.trend === 'up' ? '📈' : subject.trend === 'down' ? '📉' : '➡️'}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">{subject.progress}%</span>
                            <span className={`px-2 py-1 rounded-lg text-xs font-bold text-white ${
                              subject.grade.startsWith('A') ? 'bg-green-500' :
                              subject.grade.startsWith('B') ? 'bg-blue-500' :
                              'bg-yellow-500'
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

                {/* Quick Actions */}
                <div>
                  <h4 className="text-xl font-bold text-gray-800 fredoka mb-4">Quick Actions</h4>
                  <div className="space-y-3">
                    <Link
                      href={`/progress?student=${student.firstName}`}
                      className="flex items-center space-x-3 p-4 bg-purple-50 rounded-xl border border-purple-200 hover:bg-purple-100 transition-all"
                    >
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-800">View Detailed Progress</div>
                        <div className="text-sm text-gray-600">Grades, achievements, and analytics</div>
                      </div>
                    </Link>

                    <Link
                      href={`/portfolio?student=${student.firstName}`}
                      className="flex items-center space-x-3 p-4 bg-orange-50 rounded-xl border border-orange-200 hover:bg-orange-100 transition-all"
                    >
                      <div className="w-6 h-6 text-orange-600 text-lg">📁</div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-800">Portfolio & Work Samples</div>
                        <div className="text-sm text-gray-600">View and add work samples</div>
                      </div>
                    </Link>

                    <button className="flex items-center space-x-3 p-4 bg-blue-50 rounded-xl border border-blue-200 hover:bg-blue-100 transition-all w-full">
                      <Edit className="w-6 h-6 text-blue-600" />
                      <div className="flex-1 text-left">
                        <div className="font-semibold text-gray-800">Edit Student Profile</div>
                        <div className="text-sm text-gray-600">Update information and settings</div>
                      </div>
                    </button>

                    <Link
                      href={`/attendance?student=${student.firstName}`}
                      className="flex items-center space-x-3 p-4 bg-green-50 rounded-xl border border-green-200 hover:bg-green-100 transition-all"
                    >
                      <div className="w-6 h-6 text-green-600 text-lg">✅</div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-800">Attendance History</div>
                        <div className="text-sm text-gray-600">View and edit attendance records</div>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}