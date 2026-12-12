import { useCallback, useEffect, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'
import { KidShell } from '@/components/kid/kid-shell'
import { kidApi } from '@/lib/api'
import { kidSubjectColor, subjectStyle } from '@/lib/subjects'

interface KidLesson {
  id: string
  title: string
  subject: string
  duration: number
  completed: boolean
}

interface KidDay {
  student: { id: string; name: string }
  lessons: KidLesson[]
  ready: boolean
  avatar: string | null
  points: number
  level: number
  title: string
  xpInLevel: number
  xpPerLevel: number
  streak: number
  badges: Array<{ key: string; emoji: string; label: string; hint: string; earned: boolean }>
  rewards: Array<{ id: string; name: string; emoji: string; cost: number; pending: boolean }>
}

const panel = 'rounded-3xl bg-white shadow-[0_6px_0_#cbd5e1]'

async function celebrate() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const confetti = (await import('canvas-confetti')).default
  confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } })
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

/** A child's "My Day": quests to finish, points, level, badges and rewards. */
export default function KidDayPage() {
  const router = useRouter()
  const { status } = useSession()
  const studentId = typeof router.query.studentId === 'string' ? router.query.studentId : ''
  const [data, setData] = useState<KidDay | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(() => {
    if (!studentId) return
    kidApi
      .getDay(studentId)
      .then(setData)
      .catch((e: any) => setError(e.message || 'Could not load your day'))
  }, [studentId])

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/login')
    if (status === 'authenticated') load()
  }, [status, load, router])

  async function finish(lesson: KidLesson) {
    if (lesson.completed || busy) return
    setBusy(lesson.id)
    try {
      const state = await kidApi.complete(lesson.id)
      setData((d) =>
        d && { ...d, ...state, lessons: d.lessons.map((l) => (l.id === lesson.id ? { ...l, completed: true } : l)) }
      )
      celebrate()
    } catch (e: any) {
      toast.error(e.message || 'That did not save. Try again.')
    } finally {
      setBusy(null)
    }
  }

  async function ask(reward: KidDay['rewards'][number]) {
    if (!data) return
    try {
      const state = await kidApi.redeem(data.student.id, reward.id)
      setData((d) => d && { ...d, ...state })
      toast.success('Asked! A parent will say yes or no.')
    } catch (e: any) {
      toast.error(e.message || 'Could not ask for that')
    }
  }

  if (error) {
    return (
      <KidShell>
        <div className={`${panel} p-8 text-center`}>
          <p className="text-2xl font-black">Oops!</p>
          <p className="mt-1 font-bold text-slate-500">{error}</p>
          <Link href="/kid" className="mt-4 inline-block rounded-2xl bg-sky-500 px-5 py-3 text-lg font-black text-white shadow-[0_4px_0_rgba(0,0,0,.2)]">
            Pick a learner
          </Link>
        </div>
      </KidShell>
    )
  }

  if (!data) {
    return (
      <KidShell>
        <div className={`${panel} h-24 animate-pulse`} />
      </KidShell>
    )
  }

  const left = data.lessons.filter((l) => !l.completed).length
  const weekday = new Date().toLocaleDateString(undefined, { weekday: 'long' })
  const subline =
    data.lessons.length === 0
      ? 'No quests today'
      : left === 0
        ? 'All quests done. Amazing!'
        : `You've got ${left} ${left === 1 ? 'quest' : 'quests'} today`
  const xpPercent = Math.round((data.xpInLevel / data.xpPerLevel) * 100)

  return (
    <KidShell>
      <Head>
        <title>{`${data.student.name}'s day · HomeschoolHub`}</title>
      </Head>

      <header className={`${panel} flex flex-wrap items-center gap-3.5 px-5 py-3.5`}>
        <Link
          href="/kid"
          aria-label="Switch learner"
          title="Switch learner"
          className="grid h-16 w-16 flex-shrink-0 place-items-center rounded-full border-4 border-amber-500 bg-amber-200 text-[38px] leading-none focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          {data.avatar || data.student.name.charAt(0)}
        </Link>
        <div>
          <h1 className="text-[28px] font-black leading-tight">{greeting()}, {data.student.name}!</h1>
          <div className="font-bold text-slate-500">{weekday} · {subline}</div>
        </div>
        <div className="ml-auto flex flex-wrap gap-2.5">
          <span className="rounded-full bg-slate-100 px-3.5 py-2 text-lg font-black">🔥 {data.streak}-day streak</span>
          <span className="rounded-full bg-slate-100 px-3.5 py-2 text-lg font-black" aria-live="polite">⭐ {data.points} pts</span>
        </div>
      </header>

      <div className="mt-4 rounded-[20px] bg-white px-5 py-3.5 shadow-[0_6px_0_#cbd5e1]">
        <b className="font-black">Level {data.level} · {data.title}</b>{' '}
        <span className="font-bold text-slate-500">· {data.xpInLevel} / {data.xpPerLevel} XP to Level {data.level + 1}</span>
        <div
          role="progressbar"
          aria-label="Progress to the next level"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={xpPercent}
          className="mt-2 h-[22px] overflow-hidden rounded-full bg-slate-200"
        >
          <i
            className="block h-full rounded-full transition-[width] duration-500"
            style={{ width: `${xpPercent}%`, background: 'linear-gradient(90deg,#22c55e,#84cc16)' }}
          />
        </div>
      </div>

      <h2 className="mx-1 mb-2.5 mt-6 text-2xl font-black">🗺️ My Day</h2>
      {data.lessons.length === 0 ? (
        <div className={`${panel} p-8 text-center`}>
          <div className="text-5xl">🌤️</div>
          <p className="mt-2 text-2xl font-black">No quests today</p>
          <p className="font-bold text-slate-500">Enjoy your day, or ask a parent to add one.</p>
        </div>
      ) : (
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))' }}>
          {data.lessons.map((lesson) => {
            const style = { ...subjectStyle(lesson.subject), color: kidSubjectColor(lesson.subject) }
            return (
              <div
                key={lesson.id}
                className={`flex min-h-[190px] flex-col gap-2 rounded-3xl p-[18px] text-white shadow-[0_7px_0_rgba(0,0,0,.18)] transition-transform duration-150 ${
                  lesson.completed ? 'opacity-75 saturate-[.4]' : 'hover:-translate-y-[3px]'
                }`}
                style={{ background: style.color }}
              >
                <span className="text-[42px] leading-none" aria-hidden="true">{style.emoji}</span>
                <b className="text-[22px] font-black leading-tight">{lesson.subject}</b>
                <small className="text-sm font-bold opacity-90">{lesson.title} · {lesson.duration} min</small>
                <button
                  type="button"
                  disabled={lesson.completed || busy === lesson.id}
                  onClick={() => finish(lesson)}
                  className={`mt-auto rounded-2xl p-3 text-xl font-black shadow-[0_4px_0_rgba(0,0,0,.2)] focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80 ${
                    lesson.completed ? 'bg-green-100 text-green-800' : 'bg-white active:translate-y-1 active:shadow-none'
                  }`}
                  style={lesson.completed ? undefined : { color: style.color }}
                >
                  {lesson.completed ? 'Great job! 🎉' : 'Done! ✓'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <section className={`${panel} px-5 py-4`}>
          <h2 className="mb-2.5 text-2xl font-black">🏅 My Badges</h2>
          <div className="flex flex-wrap gap-2.5">
            {data.badges.map((badge) => (
              <div
                key={badge.key}
                role="img"
                aria-label={badge.earned ? `${badge.label} badge, earned` : `${badge.label} badge, locked. ${badge.hint}`}
                title={badge.earned ? badge.label : `${badge.label}: ${badge.hint}`}
                className={`grid h-[62px] w-[62px] place-items-center rounded-full text-3xl ${
                  badge.earned ? 'bg-amber-100' : 'bg-slate-100 opacity-50 grayscale'
                }`}
              >
                {badge.emoji}
              </div>
            ))}
          </div>
        </section>

        <section className={`${panel} px-5 py-4`}>
          <h2 className="mb-2.5 text-2xl font-black">🎁 Rewards (set by parents)</h2>
          {data.rewards.length === 0 ? (
            <p className="font-bold text-slate-500">No rewards yet. Ask a parent to add some!</p>
          ) : (
            data.rewards.map((reward) => {
              const canAsk = !reward.pending && data.points >= reward.cost
              return (
                <div key={reward.id} className="flex items-center justify-between gap-3 border-b-2 border-dashed border-slate-200 py-2.5 font-extrabold last:border-b-0">
                  <span>{reward.emoji} {reward.name}</span>
                  <button
                    type="button"
                    disabled={!canAsk}
                    onClick={() => ask(reward)}
                    title={reward.pending ? 'Waiting for a parent' : canAsk ? 'Ask for this reward' : `You need ${reward.cost - data.points} more points`}
                    className={`flex-shrink-0 rounded-xl px-3 py-2 text-[15px] font-black focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
                      reward.pending ? 'bg-green-100 text-green-800' : canAsk ? 'bg-yellow-400 shadow-[0_3px_0_rgba(0,0,0,.2)] active:translate-y-0.5 active:shadow-none' : 'bg-yellow-400/50 text-slate-600'
                    }`}
                  >
                    {reward.pending ? 'Asked ✓' : `${reward.cost} pts`}
                  </button>
                </div>
              )
            })
          )}
        </section>
      </div>
    </KidShell>
  )
}
