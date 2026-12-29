import { useMemo, useRef, useState } from 'react'
import { MENU } from './menu'
import { readSavedCart } from './savedCart'
import type { Cart, CartLine } from './tools'

// The chat keeps its conversation in this tab after a reload, so the cart does too.
// Otherwise the AI would remember dishes that are no longer in the cart.
const STORAGE_KEY = 'three-kiosks:cart'

// The page draws the cart from React state, but the AI's tools must not read it from there.
// The AI can ask for two adds in one answer, and React may not have rendered the first one yet,
// so the second would see an old cart. `latest` is updated at once, so it is always current.
export function useCart() {
  const [lines, setLines] = useState<CartLine[]>(() => readSavedCart(sessionStorage.getItem(STORAGE_KEY), MENU))
  const latest = useRef(lines)

  const actions = useMemo(() => {
    function update(next: CartLine[]) {
      latest.current = next
      setLines(next)
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    }

    const cart: Cart = {
      lines: () => latest.current,
      add(dishId, quantity) {
        const inCart = latest.current.some((line) => line.dishId === dishId)
        update(
          inCart
            ? latest.current.map((line) =>
                line.dishId === dishId ? { dishId, quantity: line.quantity + quantity } : line,
              )
            : [...latest.current, { dishId, quantity }],
        )
      },
    }

    function remove(dishId: string) {
      update(latest.current.filter((line) => line.dishId !== dishId))
    }

    return { cart, remove }
  }, [])

  return { lines, ...actions }
}
