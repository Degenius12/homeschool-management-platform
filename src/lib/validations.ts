import { z } from 'zod'

// Student validation schema
export const studentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  grade: z.string().min(1, 'Grade is required'),
  dateOfBirth: z.string().transform((str) => new Date(str)),
  enrollmentDate: z.string().transform((str) => new Date(str)).optional(),
})

// Lesson validation schema
export const lessonSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subject: z.string().min(1, 'Subject is required'),
  description: z.string().optional(),
  date: z.string().transform((str) => new Date(str)),
  duration: z.number().min(1, 'Duration must be at least 1 minute'),
  completed: z.boolean().default(false),
  studentId: z.string().min(1, 'Student ID is required'),
})

// Attendance validation schema
export const attendanceSchema = z.object({
  date: z.string().transform((str) => new Date(str)),
  hoursCompleted: z.number().min(0).max(24, 'Hours cannot exceed 24'),
  notes: z.string().optional(),
  studentId: z.string().min(1, 'Student ID is required'),
})

// Progress validation schema
export const progressSchema = z.object({
  subject: z.string().min(1, 'Subject is required'),
  currentLevel: z.string().min(1, 'Current level is required'),
  achievements: z.array(z.string()).default([]),
  percentage: z.number().min(0).max(100, 'Percentage must be between 0 and 100'),
  studentId: z.string().min(1, 'Student ID is required'),
})
// Portfolio validation schema
export const portfolioSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  fileUrl: z.string().url().optional(),
  fileName: z.string().optional(),
  fileType: z.string().optional(),
  fileSize: z.number().optional(),
  studentId: z.string().min(1, 'Student ID is required'),
})

// Schedule validation schema
export const scheduleSchema = z.object({
  dayOfWeek: z.number().min(0).max(6, 'Day of week must be 0-6'),
  timeSlot: z.string().min(1, 'Time slot is required'),
  subject: z.string().min(1, 'Subject is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  lessonId: z.string().optional(),
})

// User validation schema
export const userSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Name is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

// Auth validation schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Name is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})