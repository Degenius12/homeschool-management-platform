import { useEffect, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import { KidShell } from '@/components/kid/kid-shell'
import { studentApi } from '@/lib/api'

const RINGS = ['#f59e0b', '#3b82f6', '#ec4899', '#22c55e', '#8b5cf6']

/** "Who's learning today?" Each child taps their own face. */
export default function KidPicker() {
  const router = useRouter()
  const { status } = useSession()
  const [students, setStudents] = useState<any[] | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/login')
    if (status === 'authenticated') studentApi.getAll().then(setStudents).catch(() => setStudents([]))
  }, [status, router])

  return (
    <KidShell>
      <Head>
        <title>Who's learning today? · HomeschoolHub</title>
      </Head>
      <h1 className="mt-8 text-center text-4xl font-black">Who's learning today?</h1>
      {students && students.length === 0 && (
        <p className="mt-6 text-center text-lg font-bold text-slate-500">
          No learners yet. A parent can add one from the Students page.
        </p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-6">
        {(students || []).map((student, index) => (
          <Link
            key={student.id}
            href={`/kid/${student.id}`}
            className="flex w-44 flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-[0_6px_0_#cbd5e1] transition-transform hover:-translate-y-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 active:translate-y-1 active:shadow-none"
          >
            <span
              className="grid h-24 w-24 place-items-center rounded-full border-4 bg-amber-100 text-6xl leading-none"
              style={{ borderColor: RINGS[index % RINGS.length] }}
            >
              {student.avatar || student.name.charAt(0)}
            </span>
            <span className="text-2xl font-black">{student.name}</span>
          </Link>
        ))}
      </div>
    </KidShell>
  )
}
