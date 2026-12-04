import { useEffect, useRef, useState } from 'react'
import { TODAY, addDays, fmtDate, freqDays, type Data } from './data'
import { useStore } from './store'

export const upcomingReminders = (d: Data) =>
  d.reminders
    .filter((r) => r.enabled && d.kit.some((k) => k.id === r.itemId))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

export const itemName = (d: Data, id: string) => d.kit.find((k) => k.id === id)?.name ?? 'Removed item'

/** Shared restock / snooze actions so Home, My Kit, Reminders and Settings stay in sync. */
export function useKitActions() {
  const { d, set, toast, log } = useStore()
  const restock = (itemId: string) => {
    const item = d.kit.find((k) => k.id === itemId)
    const rem = d.reminders.find((r) => r.itemId === itemId)
    if (!item) return
    const next = rem ? addDays(TODAY, freqDays(rem)) : null
    log('kit:restocked')
    set((c) => ({
      ...c,
      kit: c.kit.map((k) => (k.id === itemId ? { ...k, status: 'available', restockedOn: 'Today' } : k)),
      reminders: c.reminders.map((r) => (r.itemId === itemId && next ? { ...r, date: next } : r)),
    }))
    toast(rem && rem.enabled && next ? `${item.name} restocked · next reminder ${fmtDate(next)}` : `${item.name} marked as restocked`)
  }
  const snooze = (reminderId: string, days = 1) => {
    const rem = d.reminders.find((r) => r.id === reminderId)
    if (!rem) return
    const base = rem.date < TODAY ? TODAY : rem.date
    const next = addDays(base, days)
    log('reminder:snoozed')
    set((c) => ({ ...c, reminders: c.reminders.map((r) => (r.id === reminderId ? { ...r, date: next } : r)) }))
    toast(`Snoozed · ${itemName(d, rem.itemId)} reminder moved to ${fmtDate(next)}`)
  }
  return { restock, snooze }
}


/** Brief, self-clearing acknowledgment (e.g. "Restocked") for one card at a time. */
export function useAck(ms = 2400) {
  const [id, setId] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const trigger = (key: string) => {
    setId(key)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setId(null), ms)
  }
  return [id, trigger] as const
}
