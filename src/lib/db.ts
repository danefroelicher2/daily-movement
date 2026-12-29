import type { DayRecord } from './plan'

const NAME = 'daily-movement'

let opening: Promise<IDBDatabase> | undefined

function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('days', { keyPath: 'date' })
      request.result.createObjectStore('kv')
    }
    request.onsuccess = () => {
      // iOS can close the database while the app is in the background.
      request.result.onclose = () => (opening = undefined)
      resolve(request.result)
    }
    request.onerror = () => {
      opening = undefined
      reject(request.error)
    }
  })
  return opening
}

/** Resolves only once the data is committed, so a caller can trust it was saved. */
async function write(work: (days: IDBObjectStore, kv: IDBObjectStore) => void): Promise<void> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['days', 'kv'], 'readwrite')
    work(tx.objectStore('days'), tx.objectStore('kv'))
    tx.oncomplete = () => resolve()
    tx.onerror = tx.onabort = () => reject(tx.error)
  })
}

export async function loadAll(): Promise<{ days: DayRecord[]; kv: Record<string, unknown> }> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['days', 'kv'], 'readonly')
    const days = tx.objectStore('days').getAll()
    const keys = tx.objectStore('kv').getAllKeys()
    const values = tx.objectStore('kv').getAll()
    tx.oncomplete = () =>
      resolve({
        days: days.result,
        kv: Object.fromEntries(keys.result.map((k, i) => [String(k), values.result[i]])),
      })
    tx.onerror = tx.onabort = () => reject(tx.error)
  })
}

export const saveDay = (day: DayRecord) => write((days) => days.put(day))

export const saveValue = (key: string, value: unknown) =>
  write((_, kv) => (value === undefined ? kv.delete(key) : kv.put(value, key)))

/** Swaps the whole contents in one transaction: it all lands or nothing changes. */
export const replaceAll = (records: DayRecord[], values: Record<string, unknown>) =>
  write((days, kv) => {
    days.clear()
    kv.clear()
    for (const day of records) days.put(day)
    for (const [key, value] of Object.entries(values)) kv.put(value, key)
  })
