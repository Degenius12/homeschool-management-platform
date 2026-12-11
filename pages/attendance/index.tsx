import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { useAttendance, useStudents } from '@/src/lib/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AttendanceCalendar } from '@/components/attendance/attendance-calendar'
import {
  Calendar,
  Clock,
  TrendingUp,
  Award,
  Plus,
  Edit,
  BarChart3,
} from 'lucide-react'
import { formatDate, formatHours } from '@/src/lib/utils'

export default function AttendancePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { attendance, recordAttendance, updateAttendance, loading: attendanceLoading } = useAttendance()
  const { students, loading: studentsLoading } = useStudents()
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<any>(null)
  const [formData, setFormData] = useState({
    hours: '',
    notes: '',
  })

  useEffect(() => {
    // Auto-select first student if only one
    if (students.length === 1 && !selectedStudent) {
      setSelectedStudent(students[0].id)
    }
  }, [students, selectedStudent])

  if (status === 'unauthenticated') {
    router.push('/auth/login')
    return null
  }

  if (status === 'loading' || attendanceLoading || studentsLoading) {
    return <AttendanceSkeleton />
  }

  // Filter attendance by selected student
  const filteredAttendance = selectedStudent
    ? attendance.filter((record: any) => record.studentId === selectedStudent)
    : attendance

  // Calculate stats for selected student
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const monthRecords = filteredAttendance.filter((record: any) => {
    const date = new Date(record.date)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  })

  const totalDaysThisMonth = monthRecords.length
  const totalHoursThisMonth = monthRecords.reduce(
    (sum: number, r: any) => sum + r.hoursCompleted,
    0
  )
  const avgHoursPerDay = totalDaysThisMonth > 0 ? totalHoursThisMonth / totalDaysThisMonth : 0

  // Calculate year-to-date stats
  const yearRecords = filteredAttendance.filter((record: any) => {
    const date = new Date(record.date)
    return date.getFullYear() === currentYear
  })
  const totalDaysThisYear = yearRecords.length
  const totalHoursThisYear = yearRecords.reduce((sum: number, r: any) => sum + r.hoursCompleted, 0)

  // Calculate streak
  const calculateStreak = () => {
    if (filteredAttendance.length === 0) return 0

    const sortedRecords = [...filteredAttendance].sort(
      (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )

    let streak = 0
    let currentDate = new Date()
    currentDate.setHours(0, 0, 0, 0)

    for (const record of sortedRecords) {
      const recordDate = new Date(record.date)
      recordDate.setHours(0, 0, 0, 0)

      const diffDays = Math.floor(
        (currentDate.getTime() - recordDate.getTime()) / (1000 * 60 * 60 * 24)
      )

      if (diffDays === streak) {
        streak++
      } else if (diffDays > streak) {
        break
      }
    }

    return streak
  }

  const currentStreak = calculateStreak()

  const handleDateClick = (date: Date) => {
    if (!selectedStudent) {
      alert('Please select a student first')
      return
    }

    setSelectedDate(date)

    // Check if there's already a record for this date
    const existingRecord = filteredAttendance.find((record: any) => {
      const recordDate = new Date(record.date)
      return (
        recordDate.getDate() === date.getDate() &&
        recordDate.getMonth() === date.getMonth() &&
        recordDate.getFullYear() === date.getFullYear()
      )
    })

    if (existingRecord) {
      setEditingRecord(existingRecord)
      setFormData({
        hours: existingRecord.hoursCompleted.toString(),
        notes: existingRecord.notes || '',
      })
    } else {
      setEditingRecord(null)
      setFormData({ hours: '', notes: '' })
    }

    setIsDialogOpen(true)
  }

  const handleSaveAttendance = async () => {
    if (!selectedStudent || !selectedDate) return

    const hours = parseFloat(formData.hours)
    if (isNaN(hours) || hours < 0) {
      alert('Please enter valid hours')
      return
    }

    try {
      const data = {
        studentId: selectedStudent,
        date: selectedDate.toISOString(),
        hoursCompleted: hours,
        notes: formData.notes || undefined,
      }

      if (editingRecord) {
        await updateAttendance(editingRecord.id, data)
      } else {
        await recordAttendance(data)
      }

      setIsDialogOpen(false)
      setFormData({ hours: '', notes: '' })
      setSelectedDate(null)
      setEditingRecord(null)
    } catch (error) {
      console.error('Failed to save attendance:', error)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance Tracking</h1>
          <p className="text-muted-foreground mt-1">
            Log and monitor daily learning hours
          </p>
        </div>
      </div>

      {/* Student Selector */}
      {students.length > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">Select Student:</span>
              <Button
                variant={selectedStudent === null ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedStudent(null)}
              >
                All Students
              </Button>
              {students.map((student: any) => (
                <Button
                  key={student.id}
                  variant={selectedStudent === student.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedStudent(student.id)}
                >
                  {student.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      {selectedStudent && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Days This Month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalDaysThisMonth}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatHours(totalHoursThisMonth)} total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Avg Hours/Day
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {formatHours(avgHoursPerDay)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">This month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Year Total
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">
                {formatHours(totalHoursThisYear)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {totalDaysThisYear} days logged
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Award className="h-4 w-4" />
                Current Streak
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">{currentStreak}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {currentStreak === 1 ? 'day' : 'days'} in a row
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Calendar */}
      {!selectedStudent && students.length > 1 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Select a Student</h3>
            <p className="text-sm text-muted-foreground">
              Choose a student above to view and manage their attendance
            </p>
          </CardContent>
        </Card>
      ) : (
        <AttendanceCalendar
          records={filteredAttendance}
          onDateClick={handleDateClick}
          selectedStudent={selectedStudent ?? undefined}
        />
      )}

      {/* Attendance Entry Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingRecord ? 'Edit' : 'Log'} Attendance
            </DialogTitle>
            <DialogDescription>
              {selectedDate && formatDate(selectedDate, 'long')}
              {selectedStudent && (
                <>
                  {' · '}
                  {students.find((s: any) => s.id === selectedStudent)?.name}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="hours">Hours Completed</Label>
              <Input
                id="hours"
                type="number"
                step="0.5"
                min="0"
                max="24"
                placeholder="5.0"
                value={formData.hours}
                onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Enter the total hours of learning completed
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Input
                id="notes"
                placeholder="Add any notes about the day..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleSaveAttendance}>
                {editingRecord ? 'Update' : 'Save'} Attendance
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AttendanceSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-64 mt-2" />
      </div>

      <Skeleton className="h-20" />

      <div className="grid gap-4 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>

      <Skeleton className="h-[600px]" />
    </div>
  )
}
