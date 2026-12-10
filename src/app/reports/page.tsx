'use client'

import Link from 'next/link'
import { ArrowLeft, FileText, Download, Calendar, Users, TrendingUp } from 'lucide-react'
import { useState } from 'react'

export default function ReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('current-quarter')
  const [selectedStudent, setSelectedStudent] = useState('all')

  const availableReports = [
    {
      id: 1,
      title: "Tennessee Compliance Report",
      description: "Complete compliance documentation for state requirements",
      type: "compliance",
      icon: "🏛️",
      color: "from-blue-400 to-blue-500",
      includes: ["Attendance records", "180-day tracking", "Hour calculations", "Testing schedules"],
      lastGenerated: "March 15, 2025"
    },
    {
      id: 2,
      title: "Student Progress Report",
      description: "Detailed academic progress and achievement tracking",
      type: "progress",
      icon: "📊",
      color: "from-green-400 to-green-500", 
      includes: ["Grade summaries", "Subject progress", "Achievement tracking", "Growth analysis"],
      lastGenerated: "March 14, 2025"
    },
    {
      id: 3,
      title: "Portfolio Collection",
      description: "Organized work samples and learning documentation",
      type: "portfolio",
      icon: "📁",
      color: "from-purple-400 to-purple-500",
      includes: ["Work samples", "Project documentation", "Learning artifacts", "Photo collections"],
      lastGenerated: "March 13, 2025"
    },
    {
      id: 4,
      title: "Attendance Summary",
      description: "Comprehensive attendance and hour tracking report",
      type: "attendance",
      icon: "✅",
      color: "from-yellow-400 to-yellow-500",
      includes: ["Daily attendance", "Hour totals", "Absence tracking", "Compliance status"],
      lastGenerated: "March 15, 2025"
    },
    {
      id: 5,
      title: "Curriculum Overview",
      description: "TGTB curriculum completion and lesson tracking",
      type: "curriculum",
      icon: "📚",
      color: "from-pink-400 to-pink-500",
      includes: ["Lesson completion", "Curriculum mapping", "Subject coverage", "Material usage"],
      lastGenerated: "March 12, 2025"
    },
    {
      id: 6,
      title: "Year-End Transcript",
      description: "Official academic transcript for high school students",
      type: "transcript",
      icon: "🎓",
      color: "from-orange-400 to-orange-500",
      includes: ["Course credits", "Final grades", "GPA calculation", "Official formatting"],
      lastGenerated: "Not applicable"
    }
  ]

  const recentReports = [
    { name: "Q2 Progress Report - Emma", date: "March 10, 2025", type: "PDF", size: "2.4 MB" },
    { name: "Q2 Progress Report - Jake", date: "March 10, 2025", type: "PDF", size: "2.6 MB" },
    { name: "TN Compliance - February", date: "March 1, 2025", type: "PDF", size: "1.8 MB" },
    { name: "Portfolio Collection - Q2", date: "February 28, 2025", type: "ZIP", size: "45.2 MB" }
  ]

  const complianceStats = {
    daysCompleted: 128,
    daysRequired: 180,
    hoursLogged: 640,
    minimumHours: 720,
    complianceScore: 96,
    nextTestingDate: "April 2025"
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
                <FileText className="w-8 h-8 text-green-500" />
                <span className="text-2xl font-bold text-gray-800 fredoka">Reports & Documentation</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select 
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="bg-green-100 px-3 py-1 rounded-full font-medium text-sm"
              >
                <option value="current-quarter">Current Quarter</option>
                <option value="semester">Semester</option>
                <option value="year-to-date">Year to Date</option>
                <option value="custom">Custom Range</option>
              </select>
              <select 
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="bg-green-100 px-3 py-1 rounded-full font-medium text-sm"
              >
                <option value="all">All Students</option>
                <option value="emma">Emma</option>
                <option value="jake">Jake</option>
              </select>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 fredoka mb-4">
            Academic Reports & Documentation 📋
          </h1>
          <p className="text-lg text-gray-600">
            Johnson Family • Generate and manage educational reports
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{availableReports.length}</div>
                <div className="text-sm text-gray-600">Report Types</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">TN</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{complianceStats.complianceScore}%</div>
                <div className="text-sm text-gray-600">Compliant</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{complianceStats.daysCompleted}</div>
                <div className="text-sm text-gray-600">School Days</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-red-500 rounded-full flex items-center justify-center">
                <Download className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{recentReports.length}</div>
                <div className="text-sm text-gray-600">Recent Reports</div>
              </div>
            </div>
          </div>
        </div>

        {/* Available Reports */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 fredoka mb-6">Generate Reports</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableReports.map((report) => (
              <div key={report.id} className="bg-white rounded-3xl shadow-xl p-6">
                <div className={`w-16 h-16 bg-gradient-to-r ${report.color} rounded-2xl flex items-center justify-center text-2xl mb-4`}>
                  {report.icon}
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 fredoka mb-2">{report.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{report.description}</p>
                
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-800 text-sm mb-2">Includes:</h4>
                  <ul className="space-y-1">
                    {report.includes.map((item, index) => (
                      <li key={index} className="text-xs text-gray-600 flex items-center space-x-2">
                        <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    Last: {report.lastGenerated}
                  </span>
                  <button className={`px-4 py-2 bg-gradient-to-r ${report.color} text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-all`}>
                    Generate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Reports */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 fredoka">Recent Reports</h2>
            <button className="text-purple-600 hover:text-purple-800 font-semibold">View All</button>
          </div>
          
          <div className="space-y-4">
            {recentReports.map((report, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{report.name}</h4>
                    <p className="text-sm text-gray-600">{report.date} • {report.type} • {report.size}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-all">
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-all">
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tennessee Compliance Dashboard */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl p-6 border border-blue-200">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">TN</span>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800 fredoka">Tennessee Compliance Dashboard</h3>
              <p className="text-gray-600">Real-time compliance monitoring and reporting</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{complianceStats.daysCompleted}/{complianceStats.daysRequired}</div>
                <div className="text-sm text-gray-600">School Days Completed</div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(complianceStats.daysCompleted / complianceStats.daysRequired) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{complianceStats.hoursLogged}h</div>
                <div className="text-sm text-gray-600">Total Hours Logged</div>
                <div className="text-xs text-gray-500 mt-1">
                  {complianceStats.minimumHours - complianceStats.hoursLogged}h remaining for minimum
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600">{complianceStats.nextTestingDate}</div>
                <div className="text-sm text-gray-600">Next Testing Window</div>
                <div className="text-xs text-gray-500 mt-1">Grades 5, 7, 9 required</div>
              </div>
            </div>
          </div>

          <div className="mt-6 text-center">
            <button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-2xl font-bold hover:shadow-lg transition-all">
              📋 Generate Full Compliance Report
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}