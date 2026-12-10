'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Calendar, TrendingUp, AlertTriangle } from 'lucide-react'

// Mock data - replace with actual data fetching
const mockAttendanceData = [
  { week: 'Week 1', planned: 5, completed: 5, hours: 20, target: 5 },
  { week: 'Week 2', planned: 5, completed: 4, hours: 16, target: 5 },
  { week: 'Week 3', planned: 5, completed: 5, hours: 20, target: 5 },
  { week: 'Week 4', planned: 5, completed: 3, hours: 12, target: 5 },
  { week: 'Week 5', planned: 5, completed: 5, hours: 20, target: 5 },
  { week: 'Week 6', planned: 5, completed: 4, hours: 16, target: 5 },
  { week: 'Week 7', planned: 5, completed: 5, hours: 20, target: 5 },
  { week: 'Week 8', planned: 5, completed: 5, hours: 20, target: 5 },
  { week: 'Week 9', planned: 5, completed: 2, hours: 8, target: 5 },
  { week: 'Week 10', planned: 5, completed: 4, hours: 16, target: 5 }
]

interface CustomTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-medium text-gray-900">{label}</p>
        <div className="space-y-1 mt-2">
          <p className="text-sm">
            <span className="text-blue-600">●</span> Planned: {data.planned} days
          </p>
          <p className="text-sm">
            <span className="text-green-600">●</span> Completed: {data.completed} days
          </p>
          <p className="text-sm">
            <span className="text-purple-600">●</span> Hours: {data.hours}
          </p>
        </div>
      </div>
    )
  }
  return null
}

export function AttendanceChart() {
  const totalPlanned = mockAttendanceData.reduce((sum, week) => sum + week.planned, 0)
  const totalCompleted = mockAttendanceData.reduce((sum, week) => sum + week.completed, 0)
  const totalHours = mockAttendanceData.reduce((sum, week) => sum + week.hours, 0)
  const attendanceRate = Math.round((totalCompleted / totalPlanned) * 100)
  
  // Tennessee compliance calculations
  const daysRemaining = 180 - totalCompleted
  const weeksLeftInYear = 36 - mockAttendanceData.length
  const averageNeeded = weeksLeftInYear > 0 ? Math.ceil(daysRemaining / weeksLeftInYear * 5) : 0
  
  // Compliance status
  const isOnTrack = attendanceRate >= 85
  const needsAttention = attendanceRate < 85 && attendanceRate >= 75
  const atRisk = attendanceRate < 75

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="p-8 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-semibold text-gray-900">Attendance Overview</h3>
            <p className="text-lg text-gray-600 mt-2">Tennessee 180-day compliance tracking</p>
          </div>
          <div className="flex items-center space-x-3">
            {atRisk && <AlertTriangle className="h-8 w-8 text-red-500" />}
            <Calendar className="h-8 w-8 text-gray-400" />
          </div>
        </div>
      </div>
      
      <div className="p-8">
        {/* Compliance Alert */}
        {atRisk && (
          <div className="mb-8 p-6 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-red-500 mr-3" />
              <p className="text-lg font-medium text-red-800">
                Attendance Below Target - Need {averageNeeded} days/week to stay compliant
              </p>
            </div>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <p className="text-4xl font-bold text-blue-600">{totalCompleted}</p>
            <p className="text-base text-blue-700 font-medium">Days Completed</p>
            <p className="text-sm text-gray-500">{daysRemaining} remaining</p>
          </div>
          <div className={`text-center p-6 rounded-lg ${
            isOnTrack ? 'bg-green-50' : needsAttention ? 'bg-yellow-50' : 'bg-red-50'
          }`}>
            <p className={`text-4xl font-bold ${
              isOnTrack ? 'text-green-600' : needsAttention ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {attendanceRate}%
            </p>
            <p className={`text-base font-medium ${
              isOnTrack ? 'text-green-700' : needsAttention ? 'text-yellow-700' : 'text-red-700'
            }`}>
              Attendance Rate
            </p>
            <p className="text-sm text-gray-500">
              {isOnTrack ? 'On Track' : needsAttention ? 'Needs Attention' : 'At Risk'}
            </p>
          </div>
          <div className="text-center p-6 bg-purple-50 rounded-lg">
            <p className="text-4xl font-bold text-purple-600">{totalHours}</p>
            <p className="text-base text-purple-700 font-medium">Total Hours</p>
            <p className="text-sm text-gray-500">{Math.round(totalHours/totalCompleted * 10)/10} avg/day</p>
          </div>
          <div className="text-center p-6 bg-gray-50 rounded-lg">
            <p className="text-4xl font-bold text-gray-600">{averageNeeded}</p>
            <p className="text-base text-gray-700 font-medium">Days/Week Needed</p>
            <p className="text-sm text-gray-500">To stay compliant</p>
          </div>
        </div>

        {/* Chart */}
        <div className="h-64 mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={mockAttendanceData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="week" 
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[0, 6]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="planned" 
                fill="#e5e7eb" 
                name="Planned"
                radius={[2, 2, 0, 0]}
              />
              <Bar 
                dataKey="completed" 
                fill="#3b82f6" 
                name="Completed"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center space-x-8 text-lg">
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-gray-300 rounded"></div>
            <span className="text-gray-600">Planned Days</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-gray-600">Completed Days</span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="flex flex-wrap gap-4">
            <button className="px-6 py-3 bg-blue-100 text-blue-700 rounded-lg text-lg hover:bg-blue-200 transition-colors">
              Mark Today Present
            </button>
            <button className="px-6 py-3 bg-green-100 text-green-700 rounded-lg text-lg hover:bg-green-200 transition-colors">
              Add Hours
            </button>
            <button className="px-6 py-3 bg-purple-100 text-purple-700 rounded-lg text-lg hover:bg-purple-200 transition-colors">
              View Full Calendar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}