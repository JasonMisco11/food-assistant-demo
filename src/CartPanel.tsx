import { MENU } from './shop/menu'
import type { CartLine } from './shop/tools'

interface CartPanelProps {
  lines: CartLine[]
  onRemove: (dishId: string) => void
}

export function CartPanel({ lines, onRemove }: CartPanelProps) {
  const items = lines.flatMap(({ dishId, quantity }) => {
    const dish = MENU.find((candidate) => candidate.id === dishId)
    return dish ? [{ dish, quantity, cost: dish.priceGhs * quantity }] : []
  })
  const total = items.reduce((sum, item) => sum + item.cost, 0)

  return (
    <section className="cart" aria-labelledby="cart-title" aria-live="polite">
      <h2 id="cart-title">Your cart</h2>
      {items.length === 0 ? (
        <p>Nothing here yet. Tell the order helper what you feel like eating.</p>
      ) : (
        <>
          <ul>
            {items.map(({ dish, quantity, cost }) => (
              <li key={dish.id}>
                <span>
                  {quantity} × {dish.name}
                </span>
                <span className="cart-cost">GHS {cost}</span>
                <button type="button" onClick={() => onRemove(dish.id)} aria-label={`Remove ${dish.name}`}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <p className="cart-total">Total: GHS {total}</p>
        </>
      )}
    </section>
  )
}
