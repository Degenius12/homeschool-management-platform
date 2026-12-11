import { useState } from 'react'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { useStudents } from '@/src/lib/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import {
  Plus,
  Search,
  GraduationCap,
  Users,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Eye
} from 'lucide-react'
import Link from 'next/link'
import { getInitials } from '@/src/lib/utils'

export default function StudentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { students, loading, deleteStudent } = useStudents()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterGrade, setFilterGrade] = useState<string | null>(null)

  // Redirect if not authenticated
  if (status === 'unauthenticated') {
    router.push('/auth/login')
    return null
  }

  if (status === 'loading' || loading) {
    return <StudentsPageSkeleton />
  }

  // Filter students
  const filteredStudents = students.filter((student: any) => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesGrade = filterGrade ? student.grade === filterGrade : true
    return matchesSearch && matchesGrade
  })

  // Get unique grades for filter
  const grades = [...new Set(students.map((s: any) => s.grade))].sort()

  const handleDeleteStudent = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      try {
        await deleteStudent(id)
      } catch (error) {
        console.error('Failed to delete student:', error)
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground mt-1">
            Manage your homeschool students
          </p>
        </div>
        <Link href="/students/new">
          <Button size="lg">
            <Plus className="mr-2 h-5 w-5" />
            Add Student
          </Button>
        </Link>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search students by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterGrade === null ? 'default' : 'outline'}
                onClick={() => setFilterGrade(null)}
              >
                All Grades
              </Button>
              {grades.map((grade) => (
                <Button
                  key={grade}
                  variant={filterGrade === grade ? 'default' : 'outline'}
                  onClick={() => setFilterGrade(grade)}
                >
                  Grade {grade}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Students Grid */}
      {filteredStudents.length === 0 ? (
        students.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students yet"
            description="Get started by adding your first student to begin tracking their homeschool journey"
            action={{
              label: 'Add Your First Student',
              onClick: () => router.push('/students/new'),
            }}
          />
        ) : (
          <EmptyState
            icon={Search}
            title="No students found"
            description={`No students match your search criteria "${searchQuery}"`}
          />
        )
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredStudents.length} of {students.length} students
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredStudents.map((student: any) => (
              <StudentCard
                key={student.id}
                student={student}
                onDelete={() => handleDeleteStudent(student.id, student.name)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

interface StudentCardProps {
  student: any
  onDelete: () => void
}

function StudentCard({ student, onDelete }: StudentCardProps) {
  const router = useRouter()
  const [showMenu, setShowMenu] = useState(false)

  // Mock progress data (replace with real data from API)
  const progressPercentage = 85
  const completedLessons = 124
  const totalLessons = 146
  const currentStreak = 7

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 cursor-pointer">
      <CardHeader className="relative">
        <div className="flex items-start justify-between">
          <div
            className="flex items-center gap-4 flex-1"
            onClick={() => router.push(`/students/${student.id}`)}
          >
            {/* Avatar */}
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white text-xl font-bold shadow-md">
              {getInitials(student.name)}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <CardTitle className="text-xl truncate">{student.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <Badge variant="outline">Grade {student.grade}</Badge>
                {student.dateOfBirth && (
                  <span className="text-xs">
                    Age {calculateAge(student.dateOfBirth)}
                  </span>
                )}
              </CardDescription>
            </div>
          </div>

          {/* Actions Menu */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation()
                setShowMenu(!showMenu)
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-full mt-1 w-48 rounded-md border bg-popover p-1 shadow-md z-20">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(`/students/${student.id}`)
                      setShowMenu(false)
                    }}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start"
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(`/students/${student.id}/edit`)
                      setShowMenu(false)
                    }}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDelete()
                      setShowMenu(false)
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent
        className="space-y-4"
        onClick={() => router.push(`/students/${student.id}`)}
      >
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-semibold">{progressPercentage}%</span>
          </div>
          <Progress value={progressPercentage} variant="success" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4 pt-2 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{completedLessons}</div>
            <div className="text-xs text-muted-foreground">Lessons Done</div>
          </div>
          <div className="text-center border-l">
            <div className="text-2xl font-bold text-secondary">{currentStreak}</div>
            <div className="text-xs text-muted-foreground">Day Streak</div>
          </div>
          <div className="text-center border-l">
            <div className="text-2xl font-bold text-accent">{totalLessons - completedLessons}</div>
            <div className="text-xs text-muted-foreground">Remaining</div>
          </div>
        </div>

        {/* Subjects */}
        {student.subjects && student.subjects.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {student.subjects.slice(0, 4).map((subject: string) => (
              <Badge key={subject} variant="secondary" className="text-xs">
                {subject}
              </Badge>
            ))}
            {student.subjects.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{student.subjects.length - 4} more
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function calculateAge(dateOfBirth: string | Date): number {
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }

  return age
}

function StudentsPageSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      {/* Search */}
      <Skeleton className="h-20" />

      {/* Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    </div>
  )
}
