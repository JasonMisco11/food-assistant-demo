import { useMemo } from 'react'
import { AiConnect } from '@tensorpass/aiconnect'
import { AiChatPopup, AiConnectProvider } from '@tensorpass/aiconnect-react'
import '@tensorpass/aiconnect-react/styles.css'
import { CartPanel } from './CartPanel'
import { approvalDetails, suggestedDishes } from './chatCards'
import { APPROVAL } from './shop/approval'
import { MENU, type Dish } from './shop/menu'
import { createShopTools } from './shop/tools'
import { useCart } from './shop/useCart'

// The connection to the visitor's own AI account. It lives outside App so React never makes a second one.
const client = new AiConnect({ siteKey: import.meta.env.VITE_TENSORPASS_SITE_KEY })

// What the AI reads before the first question. These are requests, not protection:
// the checks in tools.ts and the approval rule below are what actually hold.
const SYSTEM = `You help people order from this demo food shop.
Always call search_menu before you suggest a dish. Suggest at most three dishes, and only ones the tool returned, with their price in GHS.
If nothing fits, say so and offer the closest option.
Only say a dish is in the cart after add_to_cart succeeds. Nothing can be paid for here.`

const VENDORS = [...new Set(MENU.map((dish) => dish.vendor))]

function dishNotes(dish: Dish): string {
  const diet = dish.diets.includes('vegan') ? 'Vegan' : dish.diets.includes('vegetarian') ? 'Vegetarian' : ''
  if (!dish.spicy) return diet
  return diet ? `Spicy, ${diet.toLowerCase()}` : 'Spicy'
}

function DishRow({ dish }: { dish: Dish }) {
  const soldOut = dish.stock === 0
  return (
    <li className={soldOut ? 'dish dish-sold-out' : 'dish'}>
      <span className="dish-name">{dish.name}</span>
      <span className="dish-price">GHS {dish.priceGhs}</span>
      <span className="dish-notes">{dishNotes(dish)}</span>
      <span className="dish-stock">{soldOut ? 'Sold out' : `${dish.stock} left`}</span>
    </li>
  )
}

export default function App() {
  const { lines, cart, remove } = useCart()
  const tools = useMemo(() => createShopTools(MENU, cart), [cart])

  return (
    <AiConnectProvider client={client} locale="en">
      <header className="masthead">
        <h1>Three Kiosks</h1>
        <p>Lunch from three small kitchens, all on one menu.</p>
      </header>
      <CartPanel lines={lines} onRemove={remove} />
      <main className="street">
        {VENDORS.map((vendor) => (
          <section className="kiosk" key={vendor}>
            <h2>{vendor}</h2>
            <ul>
              {MENU.filter((dish) => dish.vendor === vendor).map((dish) => (
                <DishRow dish={dish} key={dish.id} />
              ))}
            </ul>
          </section>
        ))}
      </main>
      <footer>This is a demo. The kitchens and prices are invented, and nothing here can be ordered or paid for.</footer>
      <AiChatPopup
        title="Order helper"
        system={SYSTEM}
        tools={tools}
        approval={APPROVAL}
        approvalDetails={approvalDetails}
        renderToolResults={suggestedDishes}
        toolLabels={{ search_menu: 'Search the menu', check_stock: 'Check stock', add_to_cart: 'Add to cart' }}
        footer="Please don't type personal details. Free answers may be used to train AI models."
        suggestions={['I have GHS 40 and want something spicy without meat']}
      />
    </AiConnectProvider>
  )
}
