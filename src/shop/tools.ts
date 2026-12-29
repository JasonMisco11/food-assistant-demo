import type { ToolDefinition, ToolSource } from '@tensorpass/aiconnect'
import type { Dish } from './menu'

export interface CartLine {
  dishId: string
  quantity: number
}

export interface Cart {
  lines(): CartLine[]
  add(dishId: string, quantity: number): void
}

const MAX_QUANTITY = 10

// 1. What the model reads. It picks a tool from these names and descriptions.
//    readOnlyHint marks a tool that changes nothing, so it can run without an Approve card.
const DEFINITIONS: ToolDefinition[] = [
  {
    name: 'search_menu',
    description: 'Find dishes that are in stock. All filters are optional and combine. Prices are in Ghana cedis (GHS).',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        maxPriceGhs: { type: 'number', description: 'Highest price of one portion' },
        spicy: { type: 'boolean', description: 'true for spicy dishes, false for mild ones' },
        diet: {
          type: 'string',
          enum: ['vegetarian', 'vegan'],
          description: 'Use vegetarian when the person wants no meat, vegan when they want no animal products',
        },
      },
    },
  },
  {
    name: 'check_stock',
    description: 'Read how many portions of one dish are left. Use a dishId that search_menu returned.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: { dishId: { type: 'string' } },
      required: ['dishId'],
    },
  },
  {
    name: 'add_to_cart',
    description: 'Add portions of one dish to the cart. Use a dishId that search_menu returned.',
    inputSchema: {
      type: 'object',
      properties: {
        dishId: { type: 'string' },
        quantity: { type: 'integer', minimum: 1, maximum: MAX_QUANTITY },
      },
      required: ['dishId', 'quantity'],
    },
  },
]

// 2. What runs. The model wrote the arguments, so they arrive as `unknown` and each function
//    checks them first. A thrown message goes back to the model, so it says how to fix the call.
type Args = Record<string, unknown>

function searchMenu(menu: Dish[], { maxPriceGhs, spicy, diet }: Args) {
  if (maxPriceGhs !== undefined && (typeof maxPriceGhs !== 'number' || !(maxPriceGhs > 0))) {
    throw new Error('maxPriceGhs must be a number above 0')
  }
  if (spicy !== undefined && typeof spicy !== 'boolean') {
    throw new Error('spicy must be true or false')
  }
  if (diet !== undefined && diet !== 'vegetarian' && diet !== 'vegan') {
    throw new Error('diet must be vegetarian or vegan')
  }
  return menu.filter(
    (dish) =>
      dish.stock > 0 &&
      (maxPriceGhs === undefined || dish.priceGhs <= maxPriceGhs) &&
      (spicy === undefined || dish.spicy === spicy) &&
      (diet === undefined || dish.diets.includes(diet)),
  )
}

function findDish(menu: Dish[], dishId: unknown): Dish {
  const dish = menu.find((candidate) => candidate.id === dishId)
  if (!dish) {
    throw new Error('No dish has that dishId. Call search_menu to get a valid one.')
  }
  return dish
}

function checkStock(menu: Dish[], { dishId }: Args) {
  const dish = findDish(menu, dishId)
  return { dishId: dish.id, name: dish.name, stock: dish.stock }
}

function addToCart(menu: Dish[], cart: Cart, { dishId, quantity }: Args) {
  const dish = findDish(menu, dishId)
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    throw new Error(`quantity must be a whole number from 1 to ${MAX_QUANTITY}`)
  }
  const inCart = cart
    .lines()
    .filter((line) => line.dishId === dish.id)
    .reduce((total, line) => total + line.quantity, 0)
  const left = dish.stock - inCart
  if (quantity > left) {
    throw new Error(`Only ${left} more of ${dish.name} can be added`)
  }
  cart.add(dish.id, quantity)
  return { added: dish.name, quantity }
}

// 3. The object the chat uses. The SDK asks for the list, then calls tools by name.
export function createShopTools(menu: Dish[], cart: Cart): ToolSource {
  return {
    async listTools() {
      return DEFINITIONS
    },
    async callTool(name, args) {
      switch (name) {
        case 'search_menu':
          return JSON.stringify(searchMenu(menu, args))
        case 'check_stock':
          return JSON.stringify(checkStock(menu, args))
        case 'add_to_cart':
          return JSON.stringify(addToCart(menu, cart, args))
        default:
          throw new Error(`There is no tool named ${name}`)
      }
    },
  }
}
