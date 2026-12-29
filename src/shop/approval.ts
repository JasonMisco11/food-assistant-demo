import type { ApprovalPolicy } from '@tensorpass/aiconnect/approval'

// Every add_to_cart waits for the visitor. The page and the tests both use this one rule.
export const APPROVAL: ApprovalPolicy = {
  mode: 'ask',
  rules: [{ tool: 'add_to_cart', effect: 'ask' }],
}
