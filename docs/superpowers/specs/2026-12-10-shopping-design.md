# Shopping and ownership: design

Status: draft for the owner's review. Branch `shopping`, cut from `main` at bd478b0.

## Intent

Today's marketplace has 17 fixed stores with fixed item lists. Every home in the real estate agency is identical, and so is every car, and a bought thing is just a name, a value and an upkeep cost that drifts each year. The owner wants shopping to feel like a real market and ownership to feel alive:

- Stores have names, and carry a limited, changing stock.
- Homes and vehicles are specific places and machines: an address, a size, an age, a condition.
- What you own has "a life of its own" (the owner's words). It wears out, breaks, can be repaired or renovated, can be rented out, and sells for what a buyer will pay.

This comes before crime, which needs cars to exist so they can be stolen.

## Goals

1. **Named stores with limited stock.** Every store has a generated name and its type's emoji. Each store carries about 10 items drawn at random from that store's pool, so it might have 3 mansions, 2 cottages, 4 trailers and 1 castle. The stock is redrawn at every age-up and whenever the player moves. (Owner.)
2. **Listings for homes and vehicles.** A home listing shows its address, type, bedrooms, bathrooms, square footage, year built and age, condition, price, down payment, monthly mortgage and monthly upkeep. A vehicle listing shows its make and model, model year, mileage, condition, price and yearly running cost. (Owner, from the reference screenshots. The layout is borrowed, and all names and wording are Everpath's own.)
3. **Ownership with a life of its own.** Homes and vehicles have a condition from 0 to 100 that wears down every year. Low condition brings problems. The player can repair, renovate or service them, live in one home and rent out the others, and sell for an offer that depends on condition and the economy. (Owner chose "a life of its own".)
4. **Owned things on their own pages.** The Assets tab gets a "Your assets" heading with up to four buttons: Items, Valuables, Properties and Vehicles. Each leads to its own page listing what the player owns of that type. A button stays hidden until the player owns something of its type. (Owner.)
5. **Fix everything at once.** On the Properties and Vehicles pages, when the player owns 3 or more, a full-width blue square button below the list repairs, renovates or services all of them at once. (Owner.)

## Non-goals

- **Renting a place to live.** Without an owned home the player keeps paying rent invisibly, as today. (Owner: "renting should be hidden for now.")
- **The job board and new careers.** The job board will use the same draw-and-store idea (20 to 25 openings sorted by pay), but that's the careers project, designed next. This project only leaves the drawing helper reusable.
- **Crime.** That includes stealing cars, which comes later.
- **Condition for everyday items.** Toys, gadgets, jewelry, art and investments keep today's simple value, which changes each year with no condition. (My call: the owner's examples of wear were all homes and vehicles.)

## Anti-goals

- No real brand names, real company names or text from the reference game. Street names come from Everpath's own word lists. Car makes and models, and chain-store names where they fit, use **satirical names**: a playful twist on a real brand, so players recognise its tier at a glance without learning a made-up catalog. Examples: "Johnda" for a sensible everyday make, or "Coquette" for a sports car. (Owner.) A satirical name must never be the real name or a one-letter respelling of it. Its price tier must match the brand it riffs on: an economy make is cheap, a luxury make is dear.
- Ownership must not be a pure money sink. A well-kept home should hold its value and pay off, and a rented home should usually earn more than it costs.
- No clutter. Owned things move off the Assets page into their four pages, and today's long "Your holdings" list of sell rows goes away.
- Opening a page never changes the save (as everywhere in the game). Stock is drawn only at age-up, on a move, and on load for saves that have none.

## Approaches considered

- **A. Stock stored in the save** (owner's pick). Each store's 10 listings are drawn at age-up and on a move and kept in the save with their full details. Buying removes a listing, and the bought home or vehicle becomes a holding with the same details. It's simple to get right, since what you see is what's stored. The cost is about 150 small entries in the save.
- **B. Stock worked out from a seed.** This keeps saves smaller, but bought listings reappear unless sales are also stored, and any change to the generator reshuffles stock mid-year.
- **C. Stock drawn on first visit.** Opening a page would have to change the save, which nothing in the game does.

## Design

### Store pools and stock (data: `src/data/stores.ts`, rules: new `src/sim/market.ts`)

- **Pools.** Each store keeps its id, type name ("Candy shop"), emoji, minimum age, license and pet rules, and gains a **pool** of item templates. Each template has a weight: common things are likely and rare things (a castle, a private island, a supercar) are unlikely.
  - **Everyday stores:** the pool lists plain items as today, with a price. Their stock is up to 10 *different* items, so each everyday pool needs at least 12 entries. Several stores need new items to reach that. (My call: ten identical lollipops is clutter.)
  - **Home and vehicle stores:** the pool lists *types* with a price range and the ranges for their details (bedrooms, size, age; or model year and mileage). Their 10 listings may repeat a type, but each listing is a unique place or machine.
- **Store names.** Each store gets a name made from its type's patterns and Everpath word pools, for example "{surname} Sweets", "{bright} Motors" or "{street} Realty". The name is drawn with the stock and kept in the save, so it changes only on a move.
- **The draw.** `drawMarket(l)` redraws every store, even those not yet open to the player, since that costs little and a store that just opened isn't empty. It runs:
  - in `advance()` after the year's finances;
  - when the player moves abroad (in `moveChoices`, `src/sim/actions/activities.ts`);
  - in the save upgrade.

  It sets `l.market = {city, age, stores: {[storeId]: {name, listings}}}`.
- **Listings.** A listing has an id, its template id, a display name, a price and optional details:
  - **Home details:** street address, home type, bedrooms, bathrooms, square feet, year built and condition. Addresses come from street-name pools, are unique within the stock, and use the region's style where simple: a house number plus a street, and for flats a unit.
  - **Vehicle details:** make, model, model year, mileage and condition. Makes and models are satirical names, as set out in the anti-goals ("Johnda", "Coquette"). Each make has a tier (economy, mid-range, luxury or exotic) that sets its price range, and a few models per vehicle type. Motorcycles, boats and aircraft follow the same rule.

  The price follows from the template's range, the age and the condition: newer and better kept costs more. All prices are in game dollars before the country cost multiplier, as today.
- **Generic helper.** A reusable `drawWeighted(pool, count, random, distinct)` lives in `src/sim/random.ts` or `market.ts`, so the job board can use it later.

### Buying

- **Everyday items** work as today: they're used up, or kept as a holding. The once-a-year enjoyment rule stays, and so do mystery boxes. The bought item leaves the stock.
- **A home** costs 20% down with a mortgage for the rest, as today. **The mortgage now belongs to the home:** the holding keeps its own balance and a fixed yearly payment. That payment amortizes the loan over 25 years at 4%, and is shown monthly in the listing and on the home's page. The yearly payment is part of the year's costs. Selling the home repays its balance first. Bankruptcy clears it with everything else. Old general debt stays in `l.debt` as it is.
- **A vehicle** is paid in full, as today, and needs the matching license.
- Tapping a home or vehicle listing opens a details popup (in the style of the action card) with every listed fact, the condition as a `Meter`, and Buy and Back buttons. Everyday items keep the plain action card.

### Holdings with a life of their own (`src/sim/ownership.ts`, new)

- **What a holding stores.** `Holding` gains optional fields: `item` (the template id, for its emoji and category), `bought` (age), `paid`, `condition` (homes and vehicles), `home` or `vehicle` details as in the listing, `mortgage` (`{balance, payment}`), `use` for homes (`'home'` lived in, `'rented'`, or `'empty'`), and `issue` (`{text, cost}`, an unfixed problem).
- **Categories.** Every kind maps to one of the four pages:
  - **Properties:** Home.
  - **Vehicles:** Car, Motorcycle, Boat, Aircraft and Bike.
  - **Valuables:** Jewelry and luxury goods, Art, Collectibles, Stocks and Bonds.
  - **Items:** everything else (toys, gadgets, instruments, clothes).

  (My call: Stocks and Bonds sit with Valuables, because Banking is for accounts and loans, not things you hold. Bikes are Vehicles and wear like them, gently.)
- **Wear each age-up.**
  - Homes lose about 1–3 condition a year, more once they're over 40 years old.
  - Vehicles lose about 3–7 a year, more with high mileage. Mileage grows about 8,000–15,000 a year for cars and motorcycles, and less for boats, aircraft and bikes, measured in hours or miles as fits.
  - An unfixed issue doubles that year's wear.
- **Value.** A home's or vehicle's value is its base value times a condition factor, so condition is worth money: about 0.55 at condition 0, rising to 1.0 at 100. Homes still appreciate at about 2.5% a year and vehicles still depreciate as today, and both feel the world economy (a boom lifts them, a slump lowers them, through the existing `inBoom()` or `worldCost()` signals). Keep the exact curve to one place, `src/sim/ownership.ts`.
- **Trouble.** Each age-up, a home or vehicle below condition 45 has a chance of a new issue, rising as condition falls, up to about 50% at 0, unless it already has one. Issues come from Everpath's own lists:
  - **Home:** a leaking roof, a broken boiler, mold in the bathroom, a cracked foundation.
  - **Vehicle:** a dead transmission, worn brakes, a breakdown on the highway.

  Each issue logs a journal line and puts a "Fix the …" action, with its cost, on the holding's page. A vehicle with an issue can still be sold, but at a lower offer. (My call: a choice that waits on the holding's page, not a yearly popup, so it doesn't crowd out the year's story and moments.)
- **Upkeep actions,** on the holding's page:
  - **Renovate (home):** costs about 8% of value and adds about 25 condition, up to 100. Limit one a year per home.
  - **Service (vehicle):** costs about 4% of value, at least a small floor, and adds about 20 condition. Limit one a year per vehicle.
  - **Fix the issue:** pays the issue's cost and clears it.
- **Living and renting (homes).**
  - The player lives in at most one home (`use: 'home'`). That home counts for today's lower housing cost (`hasHome` becomes "has a home they live in"). The first home bought becomes the lived-in one if none is.
  - **Move in** makes another home the lived-in one, and the old one becomes empty.
  - **Rent it out** is for homes the player doesn't live in. It earns yearly rent of about 5–6% of value. Each year a rented home has a small chance of a bad tenant, who costs condition and that year's rent, logged in the journal.
  - **Stop renting** makes the home empty.
  - Empty homes earn nothing and still cost upkeep and their mortgage.
- **Selling.** "Sell" on any holding opens an offer popup with one offer: value × a random factor of about 0.85–1.1, lower with an unfixed issue, and higher in a boom.
  - **Accept** sells it. Any mortgage is repaid from the proceeds, and anything still owed beyond that goes to debt.
  - **Wait** closes the popup.
  - The player may ask again up to 3 times a year per holding, and each ask draws a new offer.
  - The offer is drawn when asked and isn't stored.

  Everyday items, valuables and investments sell straight away at their value, as today, through the same Sell action without the popup. (My call: haggling over a toy is clutter.)

### Screens

- **Assets tab.** It keeps the summary and Annual finances panel. Then comes a "Your assets" section (a `NavSection` with the heading emoji from `labelEmoji`) with up to four buttons: Items, Valuables, Properties and Vehicles. Each shows the count and total value ("3 homes · $1.2M"), and each is hidden until the player owns one of that category. After it come the Marketplace, Banking and Business groups as today. The "Your holdings" sell rows are removed.
- **A category page** (new `SubPage` `{kind: 'assets', category}`) lists the player's holdings in that category as rows with an emoji and name. The detail line shows the value and, for homes and vehicles, a condition `Meter` (`inButton`) and any issue or use ("Lived in", "Rented"). Each row opens the holding's page. Below the list, when the category is Properties or Vehicles and the player owns 3 or more, there's a **full-width blue square button**: "🛠️ Renovate all" for Properties, or "🔧 Service all" for Vehicles. It shows the total cost and how many it covers. It renovates or services every holding not already done this year and fixes their issues. It's greyed out with its reason when the player can't afford it. It adds a new `--blue` accent to `base.css` (a blue from DESIGN.md's palette family, such as the journal heading's `#17537a`), keeps square corners, and keeps readable text.
- **A holding's page** (new `SubPage` `{kind: 'holding', holdingId}`):
  - a header with the emoji and name;
  - a details panel (address, type, beds, baths, size, built; or make, model, year, mileage);
  - Condition as a `Meter`;
  - value, what was paid, mortgage left and the monthly payment, yearly upkeep, and use;
  - an issue notice;
  - an action list: Fix, Renovate or Service, Move in, Rent out or Stop renting, and Sell.
- **Marketplace page.** Each store row shows the store's generated name with its type's emoji, and the detail "Candy shop · 10 for sale". Locked stores stay greyed out with their reason.
- **Store page.** It lists the store's current listings as rows. Homes show "Studio · 1 bath · 480 sq ft · built 2009" and the price. Vehicles show "2031 · 42,000 mi" and the price. Everyday items show as today. A home or vehicle row opens the listing popup.
- Every new page, row and button follows CLAUDE.md's interface rules: phone layout, square corners, `Label` emojis, `Meter` for 0–100, row-end icons, and sentence case.

### Saves

The save moves from version 12 to 13 (`Save`, `starter()`, `migrate.ts`, `validation.ts`, an upgrade test, and README "Saving"). The upgrade converts old data:
- **Holdings:** each old holding gets its `item` matched by name to today's store items, where it matches.
- **Homes and vehicles:** they get a condition (70 for homes, 60 for vehicles) and generated details that fit their old item: a home gets an address and type, a vehicle a make and model year.
- **Lived-in home:** the first old home becomes lived in.
- **Mortgages:** old homes have no mortgage of their own, since their debt is already in `l.debt`.
- **Stock:** `l.market` is drawn.

### What stays as is

- Stories' `car`, `boat`, `aircraft` and `homeowner` conditions still read kinds, with homeowner now meaning a lived-in home.
- Hustles' `needsAsset` still reads kinds.
- Inheritance is unchanged: assets don't pass to an heir today.

## Settled details (my calls, after the builder check)

1. **Holdings abroad.** A home or vehicle records the `country` and `city` where it was bought.
   - **Vehicles** move with the player.
   - **Homes** stay where they are. A home in another city can be rented out or left empty, but not lived in, so moving abroad turns the lived-in home into an empty one. Moving back to its city lets the player move in again.
   - Values and prices stay in game dollars, as all prices do today.
2. **Mortgages.** A new home's mortgage is not added to `l.debt`. Each mortgaged home pays its fixed yearly payment as part of the year's costs: 4% interest on the balance, the rest off the principal, until it's paid. That payment is not part of the 10%-of-leftover repayment, which keeps applying only to `l.debt`.
   - **Short of cash:** the existing "Living-cost loan" covers it. There's no foreclosure.
   - **Net worth** subtracts every mortgage balance.
   - The design's "monthly" figure is the yearly payment divided by 12.
3. **Rent and housing.**
   - Rent is income, taxed at the country's rate, and logged as "Rent from {address}".
   - Without a lived-in home the player pays today's full housing cost (8,300 base). With one they pay today's lower cost (4,400 base), whatever the home's size.
4. **Kinds to pages.**

   | Page | Kinds |
   | --- | --- |
   | Properties | Home |
   | Vehicles | Car, Motorcycle, Boat, Aircraft, Bike |
   | Valuables | Luxury, Art, Collectible (mystery-box prizes included), Stocks, Bonds |
   | Items | Item, Toy, Instrument, and any other kind |

   Stocks keep their random yearly returns, and the `appreciation` table still applies to every kind without a condition.
5. **When stock changes.** Stock is redrawn only at age-up, on a move, and in the save upgrade. If a listing is gone, because a popup outlived a redraw or a reload, the popup closes quietly, as the action card does today.
6. **Prices and resale.** A home's price comes from its type's range, scaled by size and age and adjusted for condition. A vehicle's price comes from its model's new price, depreciated by age and adjusted for condition. On purchase a home or vehicle is worth 92% of what was paid (closing costs and driving it off the lot). Offers run about 0.85–1.08 × value, so buying and reselling straight away always loses money. Everyday kept items keep today's 75% rule.
7. **Selling.**
   - **Underwater mortgage:** the offer popup shows what would still be owed after the sale, and the player may decline.
   - **Issues:** a home or vehicle with an issue can be sold, at an offer lowered by about the issue's cost.
   - **Asking again:** the 3 asks a year are counted with `thisYear` keys, like other yearly limits.
8. **Renovate all and Service all.**
   - **Covers:** every holding in that category that is below condition 100 or has an issue, and hasn't been renovated or serviced this year.
   - **Cost:** the button fixes their issues and renovates or services them, all or nothing, for the summed cost. It's greyed out with its reason when the player can't afford all of it.
   - **When it shows:** with 3 or more holdings in the category, whatever their state. When nothing is left to do, it reads "All done this year".
9. **Upgrade leftovers.**
   - **Migrated homes** show "No mortgage", since their old debt stays in `l.debt`.
   - **Unmatched names:** an old holding whose name matches no store item (a mystery-box prize, say) keeps its kind, has no `item`, and takes its category from its kind.
10. **Uniqueness.** Store names are unique within the market. Addresses are unique across the whole market and differ from the addresses of homes the player owns. Model years and mileage can repeat.
11. **Energy.** Ownership actions are money moves, like banking. They cost no energy and have no 3-a-year limit. Renovate or Service is once a year per holding, through its own `thisYear` key. Fix, Move in, Rent out and Stop renting have no limit.
12. **Ages.** Store minimum ages stay: vehicles from 16 with the license, homes from 18. A teen may own a car or a boat. Only adults buy homes, so only adults have a lived-in home.

## Left to the builder

- The exact pools: store name patterns, street names, home types and their ranges, satirical makes and models with their tiers, everyday items added to reach 12 per store, and issue texts. All must be original and in Everpath's voice.
- The exact wear, value-curve, rent and offer numbers, within the ranges above. Tune them so a looked-after home holds or gains value, a rented home usually earns more than it costs, and a neglected car is worth selling before it dies.
- Where helpers live inside `src/sim/` (`market.ts` for stock, `ownership.ts` for holdings), as long as the data stays in `src/data/` and React stays out of both.
