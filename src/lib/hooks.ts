import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { studentApi, lessonApi, attendanceApi, progressApi, portfolioApi, reportsApi } from './api'
import toast from 'react-hot-toast'

// Custom hook for students data
export function useStudents() {
  const { data: session } = useSession()
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStudents = async () => {
    if (!session) return
    
    try {
      setLoading(true)
      const data = await studentApi.getAll()
      setStudents(data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
      toast.error('Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  const createStudent = async (studentData: any) => {
    try {
      const newStudent = await studentApi.create(studentData)
      setStudents(prev => [newStudent, ...prev])
      toast.success('Student created successfully')
      return newStudent
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  const updateStudent = async (id: string, studentData: any) => {
    try {
      const updatedStudent = await studentApi.update(id, studentData)
      setStudents(prev => prev.map((s: any) => s.id === id ? updatedStudent : s))
      toast.success('Student updated successfully')
      return updatedStudent
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  const deleteStudent = async (id: string) => {
    try {
      await studentApi.delete(id)
      setStudents(prev => prev.filter((s: any) => s.id !== id))
      toast.success('Student deleted successfully')
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [session])

  return {
    students,
    loading,
    error,
    createStudent,
    updateStudent,
    deleteStudent,
    refetch: fetchStudents,
  }
}

// Custom hook for lessons data
export function useLessons(filters?: { studentId?: string; date?: string }) {
  const { data: session } = useSession()
  const [lessons, setLessons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLessons = async () => {
    if (!session) return
    
    try {
      setLoading(true)
      const data = await lessonApi.getAll(filters)
      setLessons(data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
      toast.error('Failed to load lessons')
    } finally {
      setLoading(false)
    }
  }

  const createLesson = async (lessonData: any) => {
    try {
      const newLesson = await lessonApi.create(lessonData)
      setLessons(prev => [newLesson, ...prev])
      toast.success('Lesson created successfully')
      return newLesson
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  const updateLesson = async (id: string, lessonData: any) => {
    try {
      const updatedLesson = await lessonApi.update(id, lessonData)
      setLessons(prev => prev.map((l: any) => l.id === id ? updatedLesson : l))
      toast.success('Lesson updated successfully')
      return updatedLesson
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  const deleteLesson = async (id: string) => {
    try {
      await lessonApi.delete(id)
      setLessons(prev => prev.filter((l: any) => l.id !== id))
      toast.success('Lesson deleted successfully')
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  useEffect(() => {
    fetchLessons()
  }, [session, filters?.studentId, filters?.date])

  return {
    lessons,
    loading,
    error,
    createLesson,
    updateLesson,
    deleteLesson,
    refetch: fetchLessons,
  }
}
// Custom hook for attendance data
export function useAttendance(filters?: { studentId?: string; month?: number; year?: number }) {
  const { data: session } = useSession()
  const [attendance, setAttendance] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAttendance = async () => {
    if (!session) return
    
    try {
      setLoading(true)
      const data = await attendanceApi.getAll(filters)
      setAttendance(data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
      toast.error('Failed to load attendance')
    } finally {
      setLoading(false)
    }
  }

  const recordAttendance = async (attendanceData: any) => {
    try {
      const newRecord = await attendanceApi.create(attendanceData)
      setAttendance(prev => {
        const existing = prev.findIndex((a: any) => 
          a.studentId === attendanceData.studentId && 
          new Date(a.date).toDateString() === new Date(attendanceData.date).toDateString()
        )
        if (existing >= 0) {
          return prev.map((a: any, i) => i === existing ? newRecord : a)
        }
        return [newRecord, ...prev]
      })
      toast.success('Attendance recorded successfully')
      return newRecord
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  const updateAttendance = async (id: string, attendanceData: any) => {
    try {
      const updatedRecord = await attendanceApi.update(id, attendanceData)
      setAttendance(prev => prev.map((a: any) => a.id === id ? updatedRecord : a))
      toast.success('Attendance updated successfully')
      return updatedRecord
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  useEffect(() => {
    fetchAttendance()
  }, [session, filters?.studentId, filters?.month, filters?.year])

  return {
    attendance,
    loading,
    error,
    recordAttendance,
    updateAttendance,
    refetch: fetchAttendance,
  }
}

// Custom hook for progress data
export function useProgress(studentId?: string) {
  const { data: session } = useSession()
  const [progress, setProgress] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProgress = async () => {
    if (!session) return
    
    try {
      setLoading(true)
      const data = await progressApi.getAll(studentId)
      setProgress(data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
      toast.error('Failed to load progress')
    } finally {
      setLoading(false)
    }
  }

  const updateProgress = async (progressData: any) => {
    try {
      const updatedProgress = await progressApi.create(progressData)
      setProgress(prev => {
        const existing = prev.findIndex((p: any) => 
          p.studentId === progressData.studentId && p.subject === progressData.subject
        )
        if (existing >= 0) {
          return prev.map((p: any, i) => i === existing ? updatedProgress : p)
        }
        return [updatedProgress, ...prev]
      })
      toast.success('Progress updated successfully')
      return updatedProgress
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  useEffect(() => {
    fetchProgress()
  }, [session, studentId])

  return {
    progress,
    loading,
    error,
    updateProgress,
    refetch: fetchProgress,
  }
}

// Custom hook for portfolio data
export function usePortfolio(studentId?: string) {
  const { data: session } = useSession()
  const [portfolio, setPortfolio] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPortfolio = async () => {
    if (!session) return
    
    try {
      setLoading(true)
      const data = await portfolioApi.getAll(studentId)
      setPortfolio(data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
      toast.error('Failed to load portfolio')
    } finally {
      setLoading(false)
    }
  }

  const createPortfolioItem = async (portfolioData: any) => {
    try {
      const newItem = await portfolioApi.create(portfolioData)
      setPortfolio(prev => [newItem, ...prev])
      toast.success('Portfolio item created successfully')
      return newItem
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  const updatePortfolioItem = async (id: string, portfolioData: any) => {
    try {
      const updatedItem = await portfolioApi.update(id, portfolioData)
      setPortfolio(prev => prev.map((p: any) => p.id === id ? updatedItem : p))
      toast.success('Portfolio item updated successfully')
      return updatedItem
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  const deletePortfolioItem = async (id: string) => {
    try {
      await portfolioApi.delete(id)
      setPortfolio(prev => prev.filter((p: any) => p.id !== id))
      toast.success('Portfolio item deleted successfully')
    } catch (err: any) {
      toast.error(err.message)
      throw err
    }
  }

  useEffect(() => {
    fetchPortfolio()
  }, [session, studentId])

  return {
    portfolio,
    loading,
    error,
    createPortfolioItem,
    updatePortfolioItem,
    deletePortfolioItem,
    refetch: fetchPortfolio,
  }
}

// Custom hook for compliance reports
export function useCompliance(filters?: { studentId?: string; year?: number }) {
  const { data: session } = useSession()
  const [compliance, setCompliance] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCompliance = async () => {
    if (!session) return
    
    try {
      setLoading(true)
      const data = await reportsApi.getCompliance(filters)
      setCompliance(data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
      toast.error('Failed to load compliance report')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompliance()
  }, [session, filters?.studentId, filters?.year])

  return {
    compliance,
    loading,
    error,
    refetch: fetchCompliance,
  }
}