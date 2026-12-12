import { ReactNode, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { kidApi } from '@/lib/api'

/** Set while a PIN-protected kid view is open, so parent pages stay closed. */
export const KID_LOCK_KEY = 'hh-kid-lock'

/** The playful full-screen frame for kid pages: sky-to-yellow background and the parent pill. */
export function KidShell({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [hasPin, setHasPin] = useState(false)
  const [asking, setAsking] = useState(false)
  const [pin, setPin] = useState('')
  const [wrong, setWrong] = useState(false)

  useEffect(() => {
    kidApi
      .hasPin()
      .then((r: any) => {
        setHasPin(r.hasPin)
        if (r.hasPin) localStorage.setItem(KID_LOCK_KEY, '1')
        else localStorage.removeItem(KID_LOCK_KEY)
      })
      .catch(() => {})
  }, [])

  function leave() {
    localStorage.removeItem(KID_LOCK_KEY)
    router.push('/dashboard')
  }

  async function press(digit: string) {
    const next = (pin + digit).slice(0, 4)
    setPin(next)
    setWrong(false)
    if (next.length === 4) {
      try {
        await kidApi.checkPin(next)
        leave()
      } catch {
        setWrong(true)
        setPin('')
      }
    }
  }

  return (
    <div
      className="min-h-screen font-display text-slate-800"
      style={{ background: 'linear-gradient(180deg,#e0f2fe,#fef9c3)' }}
    >
      <button
        type="button"
        onClick={() => (hasPin ? setAsking(true) : leave())}
        className="fixed right-3 top-3 z-20 rounded-full bg-slate-700 px-3 py-1.5 text-[13px] font-extrabold text-white shadow-md hover:bg-slate-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
      >
        {hasPin ? '🔒 Parent (PIN)' : '👋 Parent view'}
      </button>

      <div className="mx-auto max-w-[960px] px-4 pb-10 pt-14 sm:px-5 sm:pt-5">{children}</div>

      {asking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Parent PIN"
          className="fixed inset-0 z-30 grid place-items-center bg-slate-900/50 p-4"
          onClick={() => { setAsking(false); setPin('') }}
        >
          <div className="w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-[0_6px_0_#cbd5e1]" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-black">Parents only</h2>
            <p className="mt-1 font-bold text-slate-500">{wrong ? 'That PIN is not right. Try again.' : 'Type the 4-digit PIN'}</p>
            <div className="my-4 flex justify-center gap-3" aria-live="polite" aria-label={`${pin.length} of 4 digits entered`}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-4 w-4 rounded-full ${i < pin.length ? 'bg-slate-700' : 'bg-slate-200'}`} />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <PinKey key={d} label={d} onClick={() => press(d)} />
              ))}
              <PinKey label="Back" small onClick={() => { setAsking(false); setPin('') }} />
              <PinKey label="0" onClick={() => press('0')} />
              <PinKey label="⌫" ariaLabel="Delete" onClick={() => setPin(pin.slice(0, -1))} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function PinKey({ label, onClick, small, ariaLabel }: { label: string; onClick: () => void; small?: boolean; ariaLabel?: string }) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      className={`h-14 rounded-2xl bg-slate-100 font-black text-slate-800 shadow-[0_4px_0_#cbd5e1] active:translate-y-1 active:shadow-none focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${small ? 'text-base' : 'text-2xl'}`}
    >
      {label}
    </button>
  )
}
