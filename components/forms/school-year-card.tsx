import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { familyApi } from '@/lib/api'
import { fieldClass, labelClass } from './fields'

/** Settings card for the school year dates and the day target. */
export function SchoolYearCard() {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [targetDays, setTargetDays] = useState(180)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    familyApi
      .get()
      .then((settings: any) => {
        setStart(settings.schoolYearStart.slice(0, 10))
        setEnd(settings.schoolYearEnd.slice(0, 10))
        setTargetDays(settings.targetDays)
      })
      .catch(() => {})
  }, [])

  async function save() {
    if (end <= start) {
      toast.error('The last day must come after the first day')
      return
    }
    setSaving(true)
    try {
      await familyApi.update({
        schoolYearStart: new Date(`${start}T00:00:00.000Z`).toISOString(),
        schoolYearEnd: new Date(`${end}T00:00:00.000Z`).toISOString(),
        targetDays,
      })
      toast.success('School year saved')
    } catch (error: any) {
      toast.error(error.message || 'Could not save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold mb-1">School year</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Tennessee asks for 180 days of at least 4 hours. These dates decide whether the Today page says you are on track.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="settings-year-start" className={labelClass}>First day</label>
          <input id="settings-year-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="settings-year-end" className={labelClass}>Last day</label>
          <input id="settings-year-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="settings-target" className={labelClass}>School days to reach</label>
          <input
            id="settings-target"
            type="number"
            min={1}
            max={366}
            value={targetDays}
            onChange={(e) => setTargetDays(parseInt(e.target.value, 10) || 180)}
            className={fieldClass}
          />
        </div>
      </div>
      <Button className="mt-4 h-11" onClick={save} disabled={saving || !start || !end}>
        {saving ? 'Saving…' : 'Save school year'}
      </Button>
    </Card>
  )
}
