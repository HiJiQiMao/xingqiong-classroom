// Ignore malformed entries from earlier sessions without clearing unrelated lessons.
const object = value => value && typeof value === 'object' && !Array.isArray(value)
const count = value => Number.isSafeInteger(value) && value >= 0
const choice = value => [0, 1, 2].includes(value)

export function progressMap(read) {
  const log = read('v12-progress', {})
  return object(log) ? log : {}
}

export function restoreRecord(saved) {
  const record = { ...(object(saved) ? saved : {}), date: Date.now() }
  const list = value => Array.isArray(value) ? value : []
  function cleanTime(item){
    if (item.time !== undefined && (!Number.isFinite(item.time) || item.time < 0)) {
      const copy = {...item}
      delete copy.time
      return copy
    }
    return item
  }
  if (!Number.isFinite(record.time) || record.time < 0) delete record.time
  record.samples = list(record.samples).filter(sample =>
    Number.isFinite(sample?.value) && typeof sample.reading === 'string'
  ).slice(-6).map(cleanTime)
  record.readings = list(record.readings)
  if (typeof record.note !== 'string') record.note = ''
  if (!count(record.attempts)) record.attempts = 0
  if (!choice(record.chosen)) delete record.chosen
  else record.correct = record.chosen === 0
  const order = list(record.order)
  if (order.length !== 3 || !order.every(choice) || new Set(order).size !== 3) delete record.order
  if (record.pictures) {
    record.pictures = Object.fromEntries(Object.entries(record.pictures)
      .filter(([part]) => ['0', '1', '2'].includes(part))
      .map(([part, indices]) => [part, list(indices).filter(count)]))
  }
  if (record.measurement && (!count(record.measurement.total) || !count(record.measurement.first)))
    delete record.measurement
  return record
}
