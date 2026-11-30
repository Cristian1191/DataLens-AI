export function demo(seed = 2027) {
  function next(limit) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return Math.floor(seed / 4294967296 * limit)
  }
  return Array.from({length:720}, (_, i) => {
    const product = next(3)
    const qty = 1 + next(12)
    return {month:'2026-' + String(1 + Math.floor(i/60)).padStart(2,'0'),
      product:['Monitor','Teclado','Cámara'][product], region:['Centro','Sur','Norte'][next(3)],
      revenue:qty * [65000,12000,22000][product], cost:qty * [48000,6500,13200][product]}
  })
}
export function summarize(rows, plan) {
  const groups = new Map()
  for (const row of rows) {
    const key = row[plan.group]
    const amount = plan.metric === 'profit' ? row.revenue-row.cost : row.revenue
    groups.set(key, (groups.get(key) || 0) + amount)
  }
  return [...groups].map(([label,cents]) => ({label,cents})).sort((a,b)=>b.cents-a.cents)
}
