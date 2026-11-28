# payonce-check-payee-action

[![self-test](https://github.com/mohamedwael201193/payonce-check-payee-action/actions/workflows/self-test.yml/badge.svg)](https://github.com/mohamedwael201193/payonce-check-payee-action/actions/workflows/self-test.yml)

A GitHub Action that stops an agent (or a deploy, or a payment job) from paying the **wrong account**. It answers one question before money moves:
*does this Concordium account belong to the name I was told to pay?* The result is `MATCH`, `CLOSE_MATCH`, `NO_MATCH` or `UNVERIFIED`
(Verification of Payee, the EU instant-payments rule, on Concordium). Nothing is paid, no wallet and no secrets are needed.

```yaml
- id: vop
  uses: mohamedwael201193/payonce-check-payee-action@v1
  with:
    url: https://seller.example/api/paid-endpoint   # an x402 seller: its 402 is read WITHOUT paying, its payTo is checked
    name: Acme ApS                                  # who you meant to pay
    fail-on: no_match,close_match,not_possible      # default: only an exact match passes
- run: echo "${{ steps.vop.outputs.outcome }} -> ${{ steps.vop.outputs.pay-to }} (${{ steps.vop.outputs.price-ccd }} CCD)"
```

Or check an account you already have: `payee: <Concordium account>` instead of `url`.

| Input | Meaning |
|---|---|
| `url` or `payee` | exactly one: an x402 seller URL, or a Concordium account address |
| `name` | who you meant to pay (required) |
| `fail-on` | outcomes that fail the step: `no_match`, `close_match`, `not_possible` (default all three; `match` never fails) |
| `method`, `body` | for POST sellers |
| `network` | `testnet` (default, full check) or `mainnet` (read-only identity check, never a match) |
| `api` | PayOnce API base URL (default the public one) |

| Output | Meaning |
|---|---|
| `verdict` | `MATCH`, `CLOSE_MATCH`, `NO_MATCH`, `UNVERIFIED` |
| `outcome` | `match`, `close_match`, `no_match`, `not_possible` |
| `action` | what an agent may do: `pay`, `ask_human`, `refuse` |
| `pay-to` | the account the seller asked to be paid (`url` mode) or the payee you named |
| `price-ccd` | the price in CCD (`url` mode) |

## What is real and what is not
- The verdict comes from the PayOnce payee book on Concordium testnet (`<13172,0>`, contract v3 `8641046e…`) and the account's own identity credential. Read it yourself with `npx payonce-check-payee` or the keyless verifiers in the main repo.
- On testnet the name proof is a **labelled stand-in**: a name declared by the account owner, not a business identity issued by a Global FinReg-style provider. Responses say `standin: true`. A personal-identity account with no name proof is `UNVERIFIED` ("not possible"), never a `MATCH`.
- Mainnet is identity-only: it names the identity provider and never returns a match.
- Inputs reach the script through environment variables, never through shell text.

Self-test: [`.github/workflows/self-test.yml`](.github/workflows/self-test.yml) runs this action against the live API on every push and daily, and asserts both the passing and the **failing** paths (a gate that never fails is not a gate).

Source of the check: <https://github.com/mohamedwael201193/payonce> (Apache-2.0). The client in `lib/` is the `payonce-check-payee` npm package, vendored.
