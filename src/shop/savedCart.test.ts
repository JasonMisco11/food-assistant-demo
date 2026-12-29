import { expect, test } from 'vitest'
import type { Dish } from './menu'
import { readSavedCart } from './savedCart'

const MENU: Dish[] = [
  { id: 'rice', name: 'Rice', vendor: 'V', priceGhs: 20, spicy: false, diets: [], stock: 3 },
  { id: 'gone', name: 'Gone', vendor: 'V', priceGhs: 20, spicy: false, diets: [], stock: 0 },
]

test('reads back a saved cart', () => {
  const lines = [{ dishId: 'rice', quantity: 2 }]
  expect(readSavedCart(JSON.stringify(lines), MENU)).toEqual(lines)
})

test.each([null, '', 'not json', '{}', 'null', '[null, 4]'])('starts empty from %j', (saved) => {
  expect(readSavedCart(saved, MENU)).toEqual([])
})

test.each([
  { dishId: 'pizza', quantity: 1 },
  { dishId: 'gone', quantity: 1 },
  { dishId: 'rice', quantity: 4 },
  { dishId: 'rice', quantity: 0 },
  { dishId: 'rice', quantity: '2' },
])('drops a line the menu cannot serve: %j', (line) => {
  expect(readSavedCart(JSON.stringify([line, { dishId: 'rice', quantity: 1 }]), MENU)).toEqual([
    { dishId: 'rice', quantity: 1 },
  ])
})
