// API utility functions for frontend data integration

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const url = `/api${endpoint}`
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new ApiError(errorData.error || 'Request failed', response.status)
  }

  return response.json()
}

// Student API functions
export const studentApi = {
  getAll: () => fetchApi('/students'),

  getById: (id: string) => fetchApi(`/students/${id}`),

  create: (data: {
    name: string
    grade: string
    dateOfBirth: string
    enrollmentDate?: string
    avatar?: string
  }) => fetchApi('/students', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  update: (id: string, data: Partial<{
    name: string
    grade: string
    dateOfBirth: string
  }>) => fetchApi('/students', {
    method: 'PUT',
    body: JSON.stringify({ id, ...data }),
  }),
  
  delete: (id: string) => fetchApi('/students', {
    method: 'DELETE',
    body: JSON.stringify({ id }),
  }),
}

// Lesson API functions
export const lessonApi = {
  getAll: (params?: { studentId?: string; date?: string }) => {
    const query = new URLSearchParams()
    if (params?.studentId) query.append('studentId', params.studentId)
    if (params?.date) query.append('date', params.date)
    
    return fetchApi(`/lessons${query.toString() ? `?${query}` : ''}`)
  },
  
  create: (data: {
    title: string
    subject: string
    description?: string
    date: string
    duration: number
    studentId: string
    completed?: boolean
  }) => fetchApi('/lessons', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  update: (id: string, data: Partial<{
    title: string
    subject: string
    description: string
    date: string
    duration: number
    completed: boolean
  }>) => fetchApi('/lessons', {
    method: 'PUT',
    body: JSON.stringify({ id, ...data }),
  }),
  
  delete: (id: string) => fetchApi('/lessons', {
    method: 'DELETE',
    body: JSON.stringify({ id }),
  }),

  /** Checks a lesson off and logs the day's attendance from completed lessons. */
  setCompleted: (id: string, completed: boolean, day: Date = new Date()) => {
    const start = new Date(day.getFullYear(), day.getMonth(), day.getDate())
    const end = new Date(start)
    end.setDate(end.getDate() + 1)
    return fetchApi('/lessons/complete', {
      method: 'POST',
      body: JSON.stringify({
        id,
        completed,
        day: localDayKey(start),
        dayStart: start.toISOString(),
        dayEnd: end.toISOString(),
      }),
    })
  },
}

/** YYYY-MM-DD for a date in the browser's own time zone. */
export function localDayKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Family settings: school year, 180-day target, subjects
export const familyApi = {
  get: () => fetchApi('/family'),
  update: (data: Partial<{
    schoolYearStart: string
    schoolYearEnd: string
    targetDays: number
    subjects: string[]
  }>) => fetchApi('/family', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
}
// Attendance API functions
export const attendanceApi = {
  getAll: (params?: { 
    studentId?: string
    month?: number
    year?: number 
  }) => {
    const query = new URLSearchParams()
    if (params?.studentId) query.append('studentId', params.studentId)
    if (params?.month) query.append('month', params.month.toString())
    if (params?.year) query.append('year', params.year.toString())
    
    return fetchApi(`/attendance${query.toString() ? `?${query}` : ''}`)
  },
  
  create: (data: {
    date: string
    hoursCompleted: number
    notes?: string
    studentId: string
  }) => fetchApi('/attendance', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  update: (id: string, data: Partial<{
    hoursCompleted: number
    notes: string
  }>) => fetchApi('/attendance', {
    method: 'PUT',
    body: JSON.stringify({ id, ...data }),
  }),
}

// Progress API functions
export const progressApi = {
  getAll: (studentId?: string) => {
    const query = studentId ? `?studentId=${studentId}` : ''
    return fetchApi(`/progress${query}`)
  },
  
  create: (data: {
    subject: string
    currentLevel: string
    achievements: string[]
    percentage: number
    studentId: string
  }) => fetchApi('/progress', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  update: (id: string, data: Partial<{
    currentLevel: string
    achievements: string[]
    percentage: number
  }>) => fetchApi('/progress', {
    method: 'PUT',
    body: JSON.stringify({ id, ...data }),
  }),
}

// Portfolio API functions
export const portfolioApi = {
  getAll: (studentId?: string) => {
    const query = studentId ? `?studentId=${studentId}` : ''
    return fetchApi(`/portfolio${query}`)
  },
  
  create: (data: {
    title: string
    description?: string
    category: string
    studentId: string
    fileUrl?: string
    fileName?: string
    fileType?: string
    fileSize?: number
  }) => fetchApi('/portfolio', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  update: (id: string, data: Partial<{
    title: string
    description: string
    category: string
  }>) => fetchApi('/portfolio', {
    method: 'PUT',
    body: JSON.stringify({ id, ...data }),
  }),
  
  delete: (id: string) => fetchApi('/portfolio', {
    method: 'DELETE',
    body: JSON.stringify({ id }),
  }),
}

// File Upload API function
export const uploadApi = {
  uploadFile: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Upload failed' }))
      throw new ApiError(errorData.error || 'Upload failed', response.status)
    }
    
    return response.json()
  },
}

// Compliance Reports API functions
export const reportsApi = {
  getCompliance: (params?: {
    studentId?: string
    year?: number
  }) => {
    const query = new URLSearchParams()
    if (params?.studentId) query.append('studentId', params.studentId)
    if (params?.year) query.append('year', params.year.toString())
    
    return fetchApi(`/reports/compliance${query.toString() ? `?${query}` : ''}`)
  },
}

export { ApiError }
function dayRange(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return { day: localDayKey(start), dayStart: start.toISOString(), dayEnd: end.toISOString() }
}

// Kid view: one child's day, points, badges and rewards
export const kidApi = {
  getDay: (studentId: string) => {
    const { dayStart, dayEnd } = dayRange()
    return fetchApi(`/kid/${studentId}?dayStart=${encodeURIComponent(dayStart)}&dayEnd=${encodeURIComponent(dayEnd)}`)
  },
  complete: (id: string) =>
    fetchApi('/kid/complete', { method: 'POST', body: JSON.stringify({ id, ...dayRange() }) }),
  redeem: (studentId: string, rewardItemId: string) =>
    fetchApi('/kid/redeem', { method: 'POST', body: JSON.stringify({ studentId, rewardItemId }) }),
  hasPin: () => fetchApi('/kid/pin'),
  setPin: (pin: string | null) => fetchApi('/kid/pin', { method: 'PUT', body: JSON.stringify({ pin }) }),
  checkPin: (pin: string) => fetchApi('/kid/pin', { method: 'POST', body: JSON.stringify({ pin }) }),
}

// Rewards a parent offers and the kids' requests
export const rewardApi = {
  getAll: () => fetchApi('/rewards'),
  create: (data: { name: string; emoji: string; cost: number }) =>
    fetchApi('/rewards', { method: 'POST', body: JSON.stringify(data) }),
  remove: (id: string) => fetchApi(`/rewards?id=${id}`, { method: 'DELETE' }),
  resolve: (id: string, action: 'approve' | 'deny') =>
    fetchApi('/rewards/requests', { method: 'PUT', body: JSON.stringify({ id, action }) }),
}
