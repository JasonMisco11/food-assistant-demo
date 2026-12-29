import { beforeEach, describe, expect, test } from 'vitest'
import { MENU, type Dish } from './menu'
import { createShopTools, type Cart, type CartLine } from './tools'

// The tests use their own small menu, so changing a price on the page never breaks them.
const TEST_MENU: Dish[] = [
  { id: 'fits', name: 'Fits', vendor: 'V', priceGhs: 40, spicy: true, diets: ['vegetarian', 'vegan'], stock: 4 },
  { id: 'too-dear', name: 'Too dear', vendor: 'V', priceGhs: 41, spicy: true, diets: ['vegetarian', 'vegan'], stock: 5 },
  { id: 'sold-out', name: 'Sold out', vendor: 'V', priceGhs: 20, spicy: true, diets: ['vegetarian', 'vegan'], stock: 0 },
  { id: 'mild', name: 'Mild', vendor: 'V', priceGhs: 20, spicy: false, diets: ['vegetarian'], stock: 5 },
  { id: 'meat', name: 'Meat', vendor: 'V', priceGhs: 30, spicy: true, diets: [], stock: 5 },
]

// A pretend cart: it only remembers what the tools put in it.
let lines: CartLine[]
let tools: ReturnType<typeof createShopTools>

beforeEach(() => {
  lines = []
  const cart: Cart = {
    lines: () => lines,
    add: (dishId, quantity) => {
      lines.push({ dishId, quantity })
    },
  }
  tools = createShopTools(TEST_MENU, cart)
})

async function search(args: Record<string, unknown>, source = tools) {
  const dishes: Dish[] = JSON.parse(String(await source.callTool('search_menu', args)))
  return dishes.map((dish) => dish.id)
}

describe('search_menu', () => {
  test('finds only the dish that fits budget, spice and diet, and is in stock', async () => {
    expect(await search({ maxPriceGhs: 40, spicy: true, diet: 'vegetarian' })).toEqual(['fits'])
  })

  test('with no filters, returns everything except sold-out dishes', async () => {
    expect(await search({})).toEqual(['fits', 'too-dear', 'mild', 'meat'])
  })

  test('spicy: false finds mild dishes', async () => {
    expect(await search({ spicy: false })).toEqual(['mild'])
  })

  test('vegan leaves out a dish that is only vegetarian', async () => {
    expect(await search({ diet: 'vegan' })).toEqual(['fits', 'too-dear'])
  })

  test('returns an empty list when nothing fits', async () => {
    expect(await search({ maxPriceGhs: 5 })).toEqual([])
  })

  test.each([
    [{ maxPriceGhs: '40' }, 'maxPriceGhs'],
    [{ maxPriceGhs: 0 }, 'maxPriceGhs'],
    [{ maxPriceGhs: -4 }, 'maxPriceGhs'],
    [{ spicy: 'yes' }, 'spicy'],
    [{ diet: 'keto' }, 'diet'],
  ])('refuses %j', async (args, message) => {
    await expect(tools.callTool('search_menu', args)).rejects.toThrow(message)
  })
})

describe('check_stock', () => {
  test('says how many portions are left', async () => {
    expect(JSON.parse(String(await tools.callTool('check_stock', { dishId: 'fits' })))).toEqual({
      dishId: 'fits',
      name: 'Fits',
      stock: 4,
    })
  })

  test.each([{ dishId: 'pizza' }, { dishId: 7 }, {}])('refuses %j', async (args) => {
    await expect(tools.callTool('check_stock', args)).rejects.toThrow('search_menu')
  })
})

describe('add_to_cart', () => {
  test('adds the dish and says what it added', async () => {
    const result = JSON.parse(String(await tools.callTool('add_to_cart', { dishId: 'fits', quantity: 2 })))
    expect(result).toEqual({ added: 'Fits', quantity: 2 })
    expect(lines).toEqual([{ dishId: 'fits', quantity: 2 }])
  })

  test.each([0, -1, 1.5, 11, '2', undefined])('refuses quantity %j and leaves the cart alone', async (quantity) => {
    await expect(tools.callTool('add_to_cart', { dishId: 'mild', quantity })).rejects.toThrow('quantity')
    expect(lines).toEqual([])
  })

  test('refuses an unknown dish and leaves the cart alone', async () => {
    await expect(tools.callTool('add_to_cart', { dishId: 'pizza', quantity: 1 })).rejects.toThrow('search_menu')
    expect(lines).toEqual([])
  })

  test('counts what is already in the cart against the stock', async () => {
    await tools.callTool('add_to_cart', { dishId: 'fits', quantity: 1 })
    await tools.callTool('add_to_cart', { dishId: 'fits', quantity: 2 })
    // 4 in stock and 3 in the cart, so 2 more is too many but 1 more is fine.
    await expect(tools.callTool('add_to_cart', { dishId: 'fits', quantity: 2 })).rejects.toThrow('Only 1 more')
    await tools.callTool('add_to_cart', { dishId: 'fits', quantity: 1 })
    expect(lines).toHaveLength(3)
  })
})

describe('the tool list', () => {
  test('offers the three tools, and only the two that read are marked read-only', async () => {
    const offered = await tools.listTools()
    expect(offered.map((tool) => [tool.name, tool.annotations?.readOnlyHint ?? false])).toEqual([
      ['search_menu', true],
      ['check_stock', true],
      ['add_to_cart', false],
    ])
  })

  test('refuses a tool that does not exist', async () => {
    await expect(tools.callTool('give_refund', {})).rejects.toThrow('give_refund')
  })
})

describe('the real menu', () => {
  test('answers the demo question: GHS 40, spicy, no meat', async () => {
    const shop = createShopTools(MENU, { lines: () => [], add: () => {} })
    expect(await search({ maxPriceGhs: 40, spicy: true, diet: 'vegetarian' }, shop)).toEqual(['red-red'])
  })

  test('has unique ids, and every vegan dish is also vegetarian', () => {
    expect(new Set(MENU.map((dish) => dish.id)).size).toBe(MENU.length)
    for (const dish of MENU.filter((d) => d.diets.includes('vegan'))) {
      expect(dish.diets, dish.name).toContain('vegetarian')
    }
  })
})
