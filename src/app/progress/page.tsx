'use client'

import Link from 'next/link'
import { ArrowLeft, TrendingUp, BarChart3, Award, Calendar } from 'lucide-react'

export default function ProgressPage() {
  const studentProgress = [
    {
      name: "Emma",
      grade: "3rd Grade",
      age: 8,
      overall: 85,
      subjects: [
        { name: "Math", progress: 78, grade: "A-", recent: "Addition with regrouping mastered", trend: "up" },
        { name: "Reading", progress: 85, grade: "A", recent: "Reading level advanced to 3.5", trend: "up" },
        { name: "Science", progress: 82, grade: "A-", recent: "Plant life cycle completed", trend: "stable" },
        { name: "Art", progress: 95, grade: "A+", recent: "Watercolor techniques mastered", trend: "up" }
      ],
      recentAchievements: [
        { title: "Reading Streak", description: "10 days consecutive reading", date: "Today" },
        { title: "Math Milestone", description: "Addition facts mastery", date: "March 10" }
      ]
    },
    {
      name: "Jake", 
      grade: "6th Grade",
      age: 11,
      overall: 89,
      subjects: [
        { name: "Math", progress: 91, grade: "A+", recent: "Fraction operations completed", trend: "up" },
        { name: "Language Arts", progress: 88, grade: "A", recent: "Essay writing skills improved", trend: "up" },
        { name: "History", progress: 85, grade: "A-", recent: "Civil War unit finished", trend: "stable" },
        { name: "Science", progress: 92, grade: "A+", recent: "Chemistry basics mastered", trend: "up" }
      ],
      recentAchievements: [
        { title: "Math Master", description: "Multiplication tables completed", date: "Yesterday" },
        { title: "History Scholar", description: "Research project excellence", date: "March 8" }
      ]
    }
  ]

  const familyStats = {
    totalLessonsCompleted: 1247,
    averageGrade: "A-",
    daysCompleted: 128,
    hoursLogged: 640,
    complianceScore: 96
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '📈'
      case 'down': return '📉'
      default: return '➡️'
    }
  }

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'from-green-400 to-emerald-500'
    if (grade.startsWith('B')) return 'from-blue-400 to-blue-500'
    if (grade.startsWith('C')) return 'from-yellow-400 to-yellow-500'
    return 'from-gray-400 to-gray-500'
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
                <TrendingUp className="w-8 h-8 text-green-500" />
                <span className="text-2xl font-bold text-gray-800 fredoka">Student Progress</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm bg-green-100 px-3 py-1 rounded-full font-medium">
                2024-2025 School Year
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
            Academic Progress Report 📊
          </h1>
          <p className="text-lg text-gray-600">
            Johnson Family • Tracking growth and achievements
          </p>
        </div>

        {/* Family Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{familyStats.totalLessonsCompleted}</div>
                <div className="text-sm text-gray-600">Lessons Completed</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{familyStats.averageGrade}</div>
                <div className="text-sm text-gray-600">Average Grade</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{familyStats.daysCompleted}</div>
                <div className="text-sm text-gray-600">School Days</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">H</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{familyStats.hoursLogged}</div>
                <div className="text-sm text-gray-600">Hours Logged</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-red-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">TN</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{familyStats.complianceScore}%</div>
                <div className="text-sm text-gray-600">Compliance</div>
              </div>
            </div>
          </div>
        </div>

        {/* Student Progress Cards */}
        <div className="space-y-8">
          {studentProgress.map((student, index) => (
            <div key={student.name} className="bg-white rounded-3xl shadow-xl p-6">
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
                        {student.name[0]}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold fredoka">
                        {student.name} ({student.grade})
                      </h3>
                      <p className="opacity-90">Age {student.age} • TGTB Level {student.grade[0]}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold">{student.overall}%</div>
                    <div className="text-sm opacity-90">Overall Progress</div>
                  </div>
                </div>
              </div>

              {/* Subject Progress */}
              <div className="mb-6">
                <h4 className="text-xl font-bold text-gray-800 fredoka mb-4">Subject Progress</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {student.subjects.map((subject, subjectIndex) => (
                    <div key={subjectIndex} className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-gray-800">{subject.name}</span>
                          <span className="text-xl">{getTrendIcon(subject.trend)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600">{subject.progress}%</span>
                          <span className={`px-2 py-1 rounded-lg text-xs font-bold text-white bg-gradient-to-r ${getGradeColor(subject.grade)}`}>
                            {subject.grade}
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                        <div 
                          className="h-3 rounded-full bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-500"
                          style={{ width: `${subject.progress}%` }}
                        ></div>
                      </div>
                      <p className="text-sm text-gray-600">{subject.recent}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Achievements */}
              <div>
                <h4 className="text-xl font-bold text-gray-800 fredoka mb-4">Recent Achievements</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {student.recentAchievements.map((achievement, achIndex) => (
                    <div key={achIndex} className="flex items-center space-x-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                      <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                        <span className="text-2xl">🏆</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-gray-800">{achievement.title}</h5>
                          <span className="text-xs text-gray-500">{achievement.date}</span>
                        </div>
                        <p className="text-sm text-gray-600">{achievement.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-8 bg-white rounded-3xl p-6 shadow-xl">
          <h3 className="text-xl font-bold text-gray-800 fredoka mb-4">Progress Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="bg-gradient-to-r from-purple-400 to-pink-400 text-white rounded-xl p-4 text-center hover:shadow-lg transition-all">
              <div className="text-2xl mb-2">📈</div>
              <div className="font-bold">Grade Reports</div>
            </button>
            <button className="bg-gradient-to-r from-blue-400 to-emerald-400 text-white rounded-xl p-4 text-center hover:shadow-lg transition-all">
              <div className="text-2xl mb-2">🎯</div>
              <div className="font-bold">Set Goals</div>
            </button>
            <Link href="/portfolio" className="bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-xl p-4 text-center hover:shadow-lg transition-all">
              <div className="text-2xl mb-2">📁</div>
              <div className="font-bold">View Portfolio</div>
            </Link>
            <button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl p-4 text-center hover:shadow-lg transition-all">
              <div className="text-2xl mb-2">📊</div>
              <div className="font-bold">Analytics</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}