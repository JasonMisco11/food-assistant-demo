# Three Kiosks

A small food-ordering demo for [AI Connect](https://github.com/tensorpass/aiconnect). The kitchens, dishes and prices are invented.

The chat can call three tools in the page: `search_menu`, `check_stock` and `add_to_cart`. Nothing enters the cart until the visitor presses Approve.

Visitors get 3 free answers in 24 hours. For more, add the [AI Wallet extension](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge) and connect an AI account in it.

## Run it

You need Node.js 22.13 or later and pnpm 11.

```bash
pnpm install
pnpm dev     # open the page
pnpm test    # run the tests
```

## Where things are

- `src/shop/menu.ts`: the dishes
- `src/shop/tools.ts`: the three tools and their input checks
- `src/shop/approval.ts`: the rule that makes the cart wait for the visitor
- `src/shop/*.test.ts`: the tests, which need no AI account
- `src/shop/useCart.ts`: the cart
- `src/shop/savedCart.ts`: checks a cart saved before a reload
- `src/chatCards.tsx`: what the Approve card and the suggested dishes show
- `src/App.tsx`: the page and the chat
