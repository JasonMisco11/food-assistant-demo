export type Diet = 'vegetarian' | 'vegan'

export interface Dish {
  id: string
  name: string
  vendor: string
  priceGhs: number
  spicy: boolean
  diets: Diet[] // a vegan dish lists both, so a search for "vegetarian" finds it too
  stock: number // portions left; 0 means sold out
}

// Every kitchen, price and stock count here is invented for the demo.
export const MENU: Dish[] = [
  { id: 'red-red', name: 'Red red with fried plantain', vendor: 'Blue Kettle', priceGhs: 32, spicy: true, diets: ['vegetarian', 'vegan'], stock: 4 },
  { id: 'waakye-egg', name: 'Waakye with gari and boiled egg', vendor: 'Blue Kettle', priceGhs: 28, spicy: false, diets: ['vegetarian'], stock: 9 },
  { id: 'yam-kontomire', name: 'Boiled yam with kontomire stew', vendor: 'Blue Kettle', priceGhs: 35, spicy: false, diets: ['vegetarian', 'vegan'], stock: 5 },
  { id: 'waakye-beef', name: 'Waakye with beef stew', vendor: 'Blue Kettle', priceGhs: 42, spicy: true, diets: [], stock: 7 },

  { id: 'jollof-chicken', name: 'Jollof rice with grilled chicken', vendor: 'Coal and Ladle', priceGhs: 45, spicy: true, diets: [], stock: 8 },
  { id: 'jollof-vegetable', name: 'Jollof rice with roasted vegetables', vendor: 'Coal and Ladle', priceGhs: 48, spicy: true, diets: ['vegetarian', 'vegan'], stock: 3 },
  { id: 'banku-tilapia', name: 'Banku with grilled tilapia', vendor: 'Coal and Ladle', priceGhs: 70, spicy: true, diets: [], stock: 2 },
  { id: 'kenkey-fish', name: 'Kenkey with fried fish', vendor: 'Coal and Ladle', priceGhs: 38, spicy: true, diets: [], stock: 6 },

  { id: 'kelewele', name: 'Kelewele with roasted groundnuts', vendor: 'Second Helping', priceGhs: 18, spicy: true, diets: ['vegetarian', 'vegan'], stock: 0 },
  { id: 'fried-rice-egg', name: 'Fried rice with egg', vendor: 'Second Helping', priceGhs: 30, spicy: false, diets: ['vegetarian'], stock: 10 },
  { id: 'bofrot', name: 'Bofrot, three pieces', vendor: 'Second Helping', priceGhs: 10, spicy: false, diets: ['vegetarian'], stock: 12 },
  { id: 'sobolo', name: 'Sobolo, 500 ml', vendor: 'Second Helping', priceGhs: 12, spicy: false, diets: ['vegetarian', 'vegan'], stock: 15 },
]
