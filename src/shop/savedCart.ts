import type { Dish } from './menu'
import type { CartLine } from './tools'

// Anyone can edit what the browser saved, and the menu may have changed since,
// so a saved cart is checked like any other input. Lines that no longer fit are dropped.
export function readSavedCart(saved: string | null, menu: Dish[]): CartLine[] {
  let data: unknown
  try {
    data = JSON.parse(saved ?? '')
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []

  return data.flatMap((line: Partial<Record<keyof CartLine, unknown>> | null) => {
    const dish = menu.find((candidate) => candidate.id === line?.dishId)
    const quantity = line?.quantity
    if (!dish || typeof quantity !== 'number' || !Number.isInteger(quantity)) return []
    return quantity >= 1 && quantity <= dish.stock ? [{ dishId: dish.id, quantity }] : []
  })
}
