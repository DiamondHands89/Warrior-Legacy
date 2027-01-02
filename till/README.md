# Opening the shop

The shop in the game is finished, but it cannot take money until two accounts exist. Both have to be yours, because the money, the contract and the responsibility are yours. Until then the public game shows everything and lets people try it on, and every price says "Not for sale yet".

**To try every button today, with no money involved,** just open the shop. As long as no till is connected it takes pretend money. `?shop=off` behind the address closes it, and `?shop=practice` opens it again. Practice ends for good on the day a real till is connected.

## How it works

1. The player picks something. The game writes down an order number (`WL-…`) and asks the **till** in this folder for a payment page.
2. The till looks up the price in `goods.js` and has **Stripe** open its own payment page. The game never sees a card, and a price sent by the game is ignored.
3. Stripe sends the player back. The game asks the till what became of the order, and hands everything over once it is paid. If the page was closed in between, it asks again the next time a legacy is opened.

Stripe is the only record of orders. The till keeps nothing.

## Setting it up

Do it once with Stripe's **test** key first. Nothing can be charged with it, and the shop says "Test payments".

1. **Stripe.** Open an account at stripe.com. In the dashboard, under API keys, make a *restricted key* with write access to **Checkout Sessions** and **PaymentIntents**, and read access to **Charges**. Leave the page open. If a payment page will not open later, Stripe's log says which permission is missing.
2. **Cloudflare.** Open an account at cloudflare.com. Under Workers, create one by importing this repository, and set the **root directory** to `till`. Everything else can stay as it is.
3. **The key.** In the new Worker, under Settings, *Variables and Secrets*, add a **secret** called `STRIPE_KEY` and paste the key there. Do not send it to anybody, and do not write it in a file or a chat. Nobody who works on the game needs it.
4. **The address.** The Worker has an address ending in `workers.dev`. It is not a secret. Put it in `src/data/shop.ts` as `TILL`, and the shop is connected.
5. **Try it** with one of the test cards from Stripe's documentation. Buy an outfit and a crate, refund one of them in Stripe, and press "Check again" under Purchases.
6. **Go live** by replacing the secret with a live key. Nothing else changes.

If the game moves to another address, change `SITES` in `wrangler.toml`.

## Worth deciding before going live

- **Prices** are suggestions. They are all in `goods.js`, in US cents, and both the game and the till read them from there.
- **Sales tax and VAT** are the seller's business. Stripe offers *Managed Payments*, where Stripe becomes the seller and deals with tax, for an extra fee. Apply for it in Stripe, then set `MANAGED = "on"` in `wrangler.toml`. If Stripe asks for a tax code, add it as `TAX_CODE`.
- **Refunds.** A full refund in Stripe takes the outfit, set, aura or Seal away again within a day. Supplies that were handed over stay. Say somewhere what your refund policy is, and give an address people can write to.
- **Young players.** The page before paying tells anybody under 18, or using somebody else's card, to ask first. Rules about selling to minors differ between countries, so this is worth a look by somebody who knows them.
- **The App Store** has its own rules about payments. This shop is for the web version.

## What it does not do

There are no accounts. Lasting purchases belong to a device, and move to another one with the order number or with a save code. Anybody who has an order number can use it, so it works like a receipt: keep it. The game runs on the player's own device, so somebody who knows how can give themselves things in their own single-player game, with or without a shop. Balanced arena fights ignore gear for that reason too.

## Checking it

`node tests/till.mjs` runs the till against a stand-in for Stripe. `npm test` also plays the whole way from buying to refund in a browser. Neither of them has ever spoken to the real Stripe; step 5 does.
