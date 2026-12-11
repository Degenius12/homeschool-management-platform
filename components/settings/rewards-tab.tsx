import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { kidApi, rewardApi } from '@/lib/api'
import { fieldClass, labelClass } from '@/components/forms/fields'

const EMOJI = ['🎁', '🍦', '🎮', '🎬', '🍕', '🛝', '📚', '🧁', '⚽', '🎨']

/** Settings → Rewards: what kids can earn, their requests, and the parent PIN. */
export function RewardsTab() {
  const [items, setItems] = useState<any[]>([])
  const [requests, setRequests] = useState<any[]>([])
  const [ready, setReady] = useState(true)
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🎁')
  const [cost, setCost] = useState(100)
  const [hasPin, setHasPin] = useState(false)
  const [pin, setPin] = useState('')

  const load = useCallback(() => {
    rewardApi
      .getAll()
      .then((r: any) => {
        setItems(r.items)
        setRequests(r.requests)
        setReady(r.ready)
      })
      .catch(() => {})
    kidApi.hasPin().then((r: any) => setHasPin(r.hasPin)).catch(() => {})
  }, [])

  useEffect(load, [load])

  async function add(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    try {
      await rewardApi.create({ name: name.trim(), emoji, cost })
      setName('')
      toast.success('Reward added')
      load()
    } catch (error: any) {
      toast.error(error.message || 'Could not add the reward')
    }
  }

  async function remove(id: string) {
    try {
      await rewardApi.remove(id)
      load()
    } catch (error: any) {
      toast.error(error.message || 'Could not remove it')
    }
  }

  async function resolve(id: string, action: 'approve' | 'deny') {
    try {
      await rewardApi.resolve(id, action)
      toast.success(action === 'approve' ? 'Approved. Points were taken off.' : 'Declined. No points were taken.')
      load()
    } catch (error: any) {
      toast.error(error.message || 'Could not update the request')
    }
  }

  async function savePin(value: string | null) {
    try {
      const r: any = await kidApi.setPin(value)
      setHasPin(r.hasPin)
      setPin('')
      toast.success(r.hasPin ? 'PIN saved' : 'PIN removed')
    } catch (error: any) {
      toast.error(error.message || 'Could not save the PIN')
    }
  }

  const pending = requests.filter((r) => r.status === 'pending')
  const past = requests.filter((r) => r.status !== 'pending').slice(0, 8)

  return (
    <div className="space-y-6">
      {!ready && (
        <div className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm">
          Rewards are not switched on yet. The database needs the redesign tables first (docs/redesign-tables.sql).
        </div>
      )}

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-1">Waiting for you</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Kids earn 10 points for each lesson they finish. When they ask for a reward, you decide here.
        </p>
        {pending.length === 0 ? (
          <p className="text-sm text-muted-foreground">No requests right now.</p>
        ) : (
          <ul className="divide-y">
            {pending.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="font-semibold">{r.student.reward?.avatar} {r.student.name}</span> asked for{' '}
                  <span className="font-semibold">{r.rewardItem.emoji} {r.rewardItem.name}</span>
                  <span className="text-sm text-muted-foreground"> · {r.cost} pts (has {r.student.reward?.points || 0})</span>
                </span>
                <span className="flex gap-2">
                  <Button size="sm" onClick={() => resolve(r.id, 'approve')}>Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => resolve(r.id, 'deny')}>Decline</Button>
                </span>
              </li>
            ))}
          </ul>
        )}
        {past.length > 0 && (
          <details className="mt-4 text-sm text-muted-foreground">
            <summary className="cursor-pointer font-medium">Earlier requests</summary>
            <ul className="mt-2 space-y-1">
              {past.map((r) => (
                <li key={r.id}>
                  {r.student.name}: {r.rewardItem.emoji} {r.rewardItem.name}, {r.status === 'approved' ? 'approved' : 'declined'}
                </li>
              ))}
            </ul>
          </details>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Rewards your kids can earn</h2>
        {items.length === 0 ? (
          <p className="mb-4 text-sm text-muted-foreground">No rewards yet. Add the first one below.</p>
        ) : (
          <ul className="mb-6 divide-y">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <span className="font-medium">{item.emoji} {item.name}</span>
                <span className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-muted-foreground">{item.cost} pts</span>
                  <Button size="sm" variant="outline" onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`}>Remove</Button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={add} className="grid gap-4 sm:grid-cols-[auto_1fr_8rem_auto] sm:items-end">
          <div>
            <label htmlFor="reward-emoji" className={labelClass}>Icon</label>
            <select id="reward-emoji" value={emoji} onChange={(e) => setEmoji(e.target.value)} className={fieldClass}>
              {EMOJI.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="reward-name" className={labelClass}>Reward</label>
            <input id="reward-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ice cream trip" maxLength={60} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="reward-cost" className={labelClass}>Points</label>
            <input id="reward-cost" type="number" min={10} step={10} value={cost} onChange={(e) => setCost(Number(e.target.value) || 0)} className={fieldClass} />
          </div>
          <Button type="submit">Add reward</Button>
        </form>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-1">Parent PIN</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          {hasPin
            ? 'A PIN is on. Kids need it to leave the kid view and reach the parent pages.'
            : 'Optional. With a 4-digit PIN, kids cannot leave the kid view and reach the parent pages.'}
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="kid-pin" className={labelClass}>{hasPin ? 'New PIN' : 'PIN'}</label>
            <input
              id="kid-pin"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="4 digits"
              className={`${fieldClass} w-32`}
            />
          </div>
          <Button onClick={() => savePin(pin)} disabled={pin.length !== 4}>{hasPin ? 'Change PIN' : 'Turn on PIN'}</Button>
          {hasPin && <Button variant="outline" onClick={() => savePin(null)}>Remove PIN</Button>}
        </div>
      </Card>
    </div>
  )
}
