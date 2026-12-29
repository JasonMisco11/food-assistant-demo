import type { ToolCall } from '@tensorpass/aiconnect'
import type { ChatTurn } from '@tensorpass/aiconnect-react'
import { MENU } from './shop/menu'

// What the Approve card shows. The AI sent only an id and a number, so the name and price come from our menu.
// Returning undefined keeps the SDK's own card, which lists the raw values.
export function approvalDetails(call: ToolCall) {
  const { dishId, quantity } = call.arguments
  const dish = MENU.find((candidate) => candidate.id === dishId)
  if (call.name !== 'add_to_cart' || !dish || typeof quantity !== 'number') return undefined
  return (
    <p>
      {quantity} × {dish.name}, GHS {dish.priceGhs * quantity}
    </p>
  )
}

// Under an answer, shows the dishes the AI named, if its search really found them.
// The price is ours, so it is right even if the AI misquotes it.
export function suggestedDishes(turn: ChatTurn) {
  const found = turn.tools
    .filter(({ call }) => call.name === 'search_menu')
    .map(({ result }) => result ?? '')
    .join()
  const dishes = MENU.filter((dish) => found.includes(`"${dish.id}"`) && turn.answer.includes(dish.name))
  if (dishes.length === 0) return null
  return (
    <ul className="suggestions" aria-label="Suggested dishes">
      {dishes.map((dish) => (
        <li key={dish.id}>
          <span>
            <strong>{dish.name}</strong>
            <br />
            {dish.vendor}
          </span>
          <strong>GHS {dish.priceGhs}</strong>
        </li>
      ))}
    </ul>
  )
}
