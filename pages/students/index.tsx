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
import { AddStudentDialog } from '@/components/forms/add-student-dialog'
import { gradeLabel } from '@/components/forms/fields'
import { getInitials } from '@/src/lib/utils'

export default function StudentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { students, loading, deleteStudent, refetch } = useStudents()
  const [adding, setAdding] = useState(false)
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
      <div className="panel flex flex-wrap items-center gap-3.5 px-5 py-3.5">
        <span className="avatar-ring h-16 w-16 text-[34px]" aria-hidden="true">🧒</span>
        <div className="mr-auto">
          <h1 className="text-[28px] leading-tight">Students</h1>
          <p className="font-bold text-slate-500">
            Manage your homeschool students
          </p>
        </div>
        <Button size="lg" onClick={() => setAdding(true)}>
          <Plus className="mr-2 h-5 w-5" />
          Add Student
        </Button>
        <AddStudentDialog open={adding} onOpenChange={setAdding} onCreated={() => refetch()} />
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
                  {gradeLabel(grade as string)}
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
            emoji="🎒"
            title="No students yet"
            description="Get started by adding your first student to begin tracking their homeschool journey"
            action={{
              label: 'Add Your First Student',
              onClick: () => setAdding(true),
            }}
          />
        ) : (
          <EmptyState
            emoji="🔍"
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

  const weekProgress = student.weekProgress || 0
  const streak = student.streak || 0

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 cursor-pointer">
      <CardHeader className="relative">
        <div className="flex items-start justify-between">
          <div
            className="flex items-center gap-4 flex-1"
            onClick={() => router.push(`/students/${student.id}`)}
          >
            {/* Avatar */}
            <div className="avatar-ring h-16 w-16 text-xl font-black" aria-hidden="true">
              {student.avatar ? <span className="text-4xl">{student.avatar}</span> : getInitials(student.name)}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <CardTitle className="text-xl truncate">{student.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <Badge variant="outline">{gradeLabel(student.grade)}</Badge>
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
              aria-label={`Actions for ${student.name}`}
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
        {/* This week's progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">This week</span>
            <span className="font-semibold">
              {student.weekTotal > 0
                ? `${student.weekDone} of ${student.weekTotal} lessons · ${weekProgress}%`
                : 'No lessons planned'}
            </span>
          </div>
          <Progress value={weekProgress} variant="success" />
        </div>

        {/* Streak */}
        <div className="flex items-center gap-3 border-t pt-3">
          <span className="text-2xl" aria-hidden="true">{streak > 0 ? '🔥' : '🌱'}</span>
          <p className="text-sm">
            {streak > 0 ? (
              <>
                <span className="font-bold">{streak}-day streak</span>
                <span className="text-muted-foreground"> · school days in a row with a finished lesson</span>
              </>
            ) : (
              <span className="text-muted-foreground">Finish a lesson today to start a streak</span>
            )}
          </p>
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
