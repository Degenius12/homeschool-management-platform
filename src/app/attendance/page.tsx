'use client'

import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, Users, CheckCircle } from 'lucide-react'
import { useState } from 'react'

export default function AttendancePage() {
  const [attendanceData, setAttendanceData] = useState({
    Emma: { present: true, hours: 4.5, subjects: ['Math', 'Reading', 'Science', 'Art'] },
    Jake: { present: true, hours: 5.2, subjects: ['Math', 'Language Arts', 'History', 'Science'] }
  })

  const [selectedDate, setSelectedDate] = useState('2025-03-15')

  const toggleAttendance = (student: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [student]: {
        ...prev[student],
        present: !prev[student].present,
        hours: !prev[student].present ? prev[student].hours : 0
      }
    }))
  }

  const updateHours = (student: string, hours: number) => {
    setAttendanceData(prev => ({
      ...prev,
      [student]: {
        ...prev[student],
        hours: hours
      }
    }))
  }

  const totalHours = Object.values(attendanceData).reduce((total, student) => total + student.hours, 0)
  const attendingCount = Object.values(attendanceData).filter(student => student.present).length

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
                <CheckCircle className="w-8 h-8 text-green-500" />
                <span className="text-2xl font-bold text-gray-800 fredoka">Mark Attendance</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-purple-100 px-3 py-1 rounded-full font-medium text-sm"
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 fredoka mb-4">
            Daily Attendance Log ✅
          </h1>
          <p className="text-lg text-gray-600">
            Johnson Family • {new Date(selectedDate).toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{attendingCount}</div>
                <div className="text-sm text-gray-600">Present Today</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{totalHours.toFixed(1)}h</div>
                <div className="text-sm text-gray-600">Total Hours</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">128</div>
                <div className="text-sm text-gray-600">School Days</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-red-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">TN</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">96%</div>
                <div className="text-sm text-gray-600">Compliant</div>
              </div>
            </div>
          </div>
        </div>

        {/* Student Attendance Cards */}
        <div className="space-y-6">
          {Object.entries(attendanceData).map(([studentName, data], index) => (
            <div key={studentName} className="bg-white rounded-3xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className={`w-16 h-16 ${
                    index === 0 
                      ? 'bg-gradient-to-r from-purple-400 to-pink-400' 
                      : 'bg-gradient-to-r from-blue-400 to-emerald-400'
                  } rounded-2xl flex items-center justify-center text-white text-2xl font-bold`}>
                    {studentName[0]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 fredoka">
                      {studentName} {index === 0 ? '(3rd Grade)' : '(6th Grade)'}
                    </h3>
                    <p className="text-gray-600">Age {index === 0 ? '8' : '11'} • TGTB Level {index === 0 ? '3' : '6'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <button
                    onClick={() => toggleAttendance(studentName)}
                    className={`px-6 py-3 rounded-lg font-bold text-white transition-all ${
                      data.present 
                        ? 'bg-green-500 hover:bg-green-600' 
                        : 'bg-gray-400 hover:bg-gray-500'
                    }`}
                  >
                    {data.present ? '✓ Present' : 'Mark Present'}
                  </button>
                </div>
              </div>

              {data.present && (
                <div className="grid md:grid-cols-2 gap-6 bg-gray-50 rounded-2xl p-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      School Hours Today
                    </label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="range"
                        min="0"
                        max="8"
                        step="0.5"
                        value={data.hours}
                        onChange={(e) => updateHours(studentName, parseFloat(e.target.value))}
                        className="flex-1"
                      />
                      <div className="bg-white px-4 py-2 rounded-lg font-bold text-lg min-w-[80px] text-center">
                        {data.hours}h
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0h</span>
                      <span>4h (Minimum)</span>
                      <span>8h</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Subjects Covered
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {data.subjects.map((subject, subjectIndex) => (
                        <span 
                          key={subjectIndex}
                          className="bg-purple-100 text-purple-800 px-3 py-1 rounded-lg text-sm font-medium"
                        >
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Tennessee Compliance Info */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl p-6 border border-blue-200">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">TN</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 fredoka">Tennessee Requirements</h3>
              <p className="text-gray-600">Keep your family compliant with state law</p>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4">
              <div className="text-lg font-bold text-gray-800">180 Days</div>
              <div className="text-sm text-gray-600">Minimum school days required</div>
              <div className="text-xs text-green-600 mt-1">✓ Currently at 128 days</div>
            </div>
            <div className="bg-white rounded-xl p-4">
              <div className="text-lg font-bold text-gray-800">4 Hours/Day</div>
              <div className="text-sm text-gray-600">Minimum daily instruction</div>
              <div className="text-xs text-green-600 mt-1">✓ Today: {totalHours.toFixed(1)} hours</div>
            </div>
            <div className="bg-white rounded-xl p-4">
              <div className="text-lg font-bold text-gray-800">Attendance Records</div>
              <div className="text-sm text-gray-600">Keep detailed logs</div>
              <div className="text-xs text-green-600 mt-1">✓ Auto-tracked daily</div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8 text-center">
          <button className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-lg transition-all">
            💾 Save Attendance for {new Date(selectedDate).toLocaleDateString()}
          </button>
        </div>
      </div>
    </div>
  )
}