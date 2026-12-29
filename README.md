# Three Kiosks

A small food-ordering demo built with [AI Connect](https://github.com/tensorpass/aiconnect). You say what you feel like eating, the chat searches the menu, and nothing enters your cart until you press Approve.

**[Open the demo](https://jasonmisco11.github.io/food-assistant-demo/)** and ask: "I have GHS 40 and want something spicy without meat".

![The chat suggests red red with fried plantain for GHS 32](docs/screenshot.png)

You need no account for the first 3 answers in 24 hours. For more, add the [AI Wallet extension](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge) and connect an AI account in it. The kitchens, dishes and prices are invented, and nothing can be paid for.

## What happens when you ask

1. The page sends your question to the AI with a list of three tools: `search_menu`, `check_stock` and `add_to_cart`.
2. The AI replies with a tool call, such as `search_menu` with `{ spicy: true, diet: "vegetarian", maxPriceGhs: 40 }`.
3. The page runs that function on its own menu and sends the result back.
4. The AI answers from the result, or calls another tool.

The AI never touches the menu or the cart itself. It can only ask the page to run one of these functions.

## What keeps the cart safe

The instructions to the AI are requests, and a model can ignore them. Two things in the code hold whatever it does:

- **The approval rule.** Every `add_to_cart` call waits for the visitor. The name and price on the card come from the menu, not from the AI.
- **The checks in each tool.** AI Connect passes on the arguments that the model wrote without comparing them with the tool's schema. So each tool checks the dish, the quantity and the stock before it does anything. When a check fails, the AI reads the reason and can correct its call.

The tests run AI Connect's real tool loop with a scripted model in place of the AI, so they need no account. One approves an order for 10 portions when only 4 are left, and checks that the cart stays empty.

## What a real shop would need

The menu, stock and cart live in the browser here, where a visitor can change them. A real shop would keep them on a server, check the price and stock again there when the order is placed, and take payment outside the chat.

## Run it

You need Node.js 22.13 or later and pnpm 11.

```bash
pnpm install
pnpm dev     # open the page
pnpm test    # run the tests
```

The free answers work only on the published page, because the site key belongs to its address. On your own computer, use the AI Wallet extension.

## Where things are

- `src/shop/menu.ts`: the dishes
- `src/shop/tools.ts`: the three tools and their checks
- `src/shop/approval.ts`: the approval rule
- `src/shop/*.test.ts`: the tests
- `src/shop/useCart.ts`: the cart
- `src/shop/savedCart.ts`: checks a cart saved before a reload
- `src/chatCards.tsx`: the Approve card and the suggested dishes
- `src/App.tsx`: the page and the chat
