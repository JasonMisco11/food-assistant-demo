import { runConversation, type ChatResponse, type ProviderSession } from '@tensorpass/aiconnect'
import { expect, test } from 'vitest'
import { APPROVAL } from './approval'
import { MENU } from './menu'
import { createShopTools, type CartLine } from './tools'

// These tests run the SDK's real loop with our real tools and approval rule.
// Only the AI is replaced: it reads its lines from a script, so the tests are fast, free and repeatable.
function scriptedAi(...script: ChatResponse[]) {
  const toolResults: string[] = []
  const session: ProviderSession = {
    providerId: 'scripted',
    model: 'scripted',
    async chat({ messages }) {
      const last = messages.at(-1)
      if (last?.role === 'tool') toolResults.push(String(last.content))
      return script.shift()!
    },
  }
  return { session, toolResults }
}

function asksFor(name: string, args: Record<string, unknown>): ChatResponse {
  return {
    message: { role: 'assistant', content: '', toolCalls: [{ id: 'call-1', name, arguments: args }] },
    finishReason: 'toolCalls',
    model: 'scripted',
  }
}

const SAYS_DONE: ChatResponse = {
  message: { role: 'assistant', content: 'Done.' },
  finishReason: 'stop',
  model: 'scripted',
}

async function run(aiAsksFor: ChatResponse, visitorAnswers: 'approve' | 'decline') {
  const lines: CartLine[] = []
  const cardsShown: string[] = []
  const { session, toolResults } = scriptedAi(aiAsksFor, SAYS_DONE)
  await runConversation({
    session,
    messages: [{ role: 'user', content: 'Please do it' }],
    tools: createShopTools(MENU, {
      lines: () => lines,
      add: (dishId, quantity) => {
        lines.push({ dishId, quantity })
      },
    }),
    approval: {
      policy: APPROVAL,
      ask: async ({ call }) => {
        cardsShown.push(call.name)
        expect(lines).toEqual([]) // nothing may change while the card waits
        return visitorAnswers
      },
    },
  })
  return { lines, cardsShown, toolResults }
}

const ADD_ONE = asksFor('add_to_cart', { dishId: 'red-red', quantity: 1 })

test('Approve adds the dish once', async () => {
  const { lines, cardsShown } = await run(ADD_ONE, 'approve')
  expect(cardsShown).toEqual(['add_to_cart'])
  expect(lines).toEqual([{ dishId: 'red-red', quantity: 1 }])
})

test('Decline adds nothing, and the AI is told', async () => {
  const { lines, cardsShown, toolResults } = await run(ADD_ONE, 'decline')
  expect(cardsShown).toEqual(['add_to_cart'])
  expect(lines).toEqual([])
  expect(toolResults[0]).toContain('declined')
})

test('searching the menu shows no card', async () => {
  const { cardsShown, toolResults } = await run(asksFor('search_menu', { spicy: true }), 'decline')
  expect(cardsShown).toEqual([])
  expect(toolResults[0]).toContain('red-red')
})

test('approving too many still fails, because the tool checks stock itself', async () => {
  const { lines, toolResults } = await run(asksFor('add_to_cart', { dishId: 'red-red', quantity: 10 }), 'approve')
  expect(lines).toEqual([])
  expect(toolResults[0]).toContain('Only 4 more')
})
