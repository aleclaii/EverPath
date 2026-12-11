import {expect, test} from '@playwright/test'

test('play, navigate, restore a pending decision, and keep distinct lives', async ({page}, info) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const dialog = page.getByRole('dialog')
  const button = (name: string | RegExp, scope = page) => scope.getByRole('button', {name, exact: typeof name === 'string'})
  // Every action, decision and age up ends with a result card.
  // A year's decision can bring a second story (a tone's `second` chance) and up to two people who
  // come to the player (moments); each opens straight after the last result card.
  const continueFromResult = async () => {
    await expect(page.locator('dialog.event-card')).toBeVisible()
    await button('Continue', dialog).click()
    for (let cards = 0; cards < 3 && await dialog.getByText('What will you do?').isVisible(); cards++) {
      await dialog.locator('.event-choices button').first().click()
      await button('Continue', dialog).click()
    }
  }

  await page.goto('/')
  await expect(page.getByRole('heading', {name: 'Life journal'})).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({path: info.outputPath('first-screen.png')})
  const width = await page.evaluate(() => ({doc: document.documentElement.scrollWidth, screen: innerWidth}))
  expect(width.doc).toBeLessThanOrEqual(width.screen)

  // A pending decision survives a reload.
  await button('Age up').click()
  await expect(dialog).toBeVisible()
  await page.reload()
  await button('Decide').click()
  await expect(dialog.getByText('What will you do?')).toBeVisible()
  await dialog.locator('.event-choices button').first().click()
  await continueFromResult()
  await expect(page.getByText('🎂 Age 17', {exact: true})).toBeVisible()

  // The journal reads oldest first: one heading per age with plain lines under it, newest scrolled into view.
  const years = page.locator('.journal-year')
  await expect(years.first().locator('h3')).toContainText('Age 0')
  await expect(years.first().locator('p').first()).toContainText('You were born')
  await expect(years.last().locator('h3')).toContainText('Age 17')
  await expect(page.locator('.journal-year h3', {hasText: /^Age 17/})).toHaveCount(1)
  await expect(years.last().locator('p').last()).toBeInViewport()

  // World news keeps its headline on its line.
  await page.getByLabel('Filter journal events').selectOption('World')
  await expect(page.locator('.journal-world').first()).toBeVisible()
  await page.getByLabel('Filter journal events').selectOption('All events')

  // Study and spend time with someone; repeated actions only count three times a year.
  await button('School').click()
  await button(/Study harder Improve/).click()
  await button('Study harder', dialog).click()
  await expect(dialog.getByLabel('What changed')).toContainText('Grades')
  await continueFromResult()
  await button('Back').click()
  await button(/Study harder Improve/).click()
  await expect(dialog.getByText('2 more times')).toBeVisible()
  await button('Close dialog').click()

  // Relationships are grouped behind buttons, in bands; each person has their own page.
  await button('Relationships').click()
  await expect(page.getByRole('heading', {name: 'Family', exact: true})).toBeVisible()
  await expect(page.getByRole('heading', {name: 'Friends', exact: true})).toBeVisible()
  await expect(button(/^Parents/)).toBeVisible()
  await button(/^Friends/).click()
  await expect(page.getByRole('heading', {name: 'Friends', exact: true})).toBeVisible()
  await page.locator('.person-row').first().click()
  // A person's page shows their sheet; their life and the interactions each have their own page.
  const friend = await page.locator('.system-title h1').textContent()
  await expect(page.locator('.metrics .meter')).toHaveCount(5)
  await expect(page.locator('.hidden-stats')).toContainText(/Easily distracted|Scattered|Steady|Focused|Iron-willed/)
  await expect(button(/^Their life/)).toBeVisible()
  await button(/^Their life/).click()
  await expect(page.getByRole('heading', {name: 'Their life'})).toBeVisible()
  await expect(page.locator('.timeline li, .notice').first()).toBeVisible()
  await button('Back').click()
  await button(/^Interactions/).click()
  await expect(page.getByRole('heading', {name: 'Interactions'})).toBeVisible()
  await button(/Spend time together Share/).click()
  await button('Spend time together', dialog).click()
  await expect(page.getByRole('meter', {name: 'How it went'})).toBeVisible()

  // An action ends on the journal; Back returns to the page it came from.
  await continueFromResult()
  await expect(page.getByRole('heading', {name: 'Life journal'})).toBeVisible()
  await button('Back').click()
  await expect(page.getByRole('heading', {name: 'Interactions'})).toBeVisible()
  // The gift row opens a picker of six gifts; the first is free, and giving one ends on a card with a bar.
  await button(/^Give a gift/).click()
  await expect(dialog.getByRole('heading', {name: 'Give a gift'})).toBeVisible()
  await expect(dialog.locator('.action-tile')).toHaveCount(6)
  await dialog.locator('.action-tile').first().click()
  await expect(page.getByRole('meter', {name: 'How it went'})).toBeVisible()
  await continueFromResult()
  await expect(page.getByRole('heading', {name: 'Life journal'})).toBeVisible()
  await button('Back').click()
  await expect(page.getByRole('heading', {name: 'Interactions'})).toBeVisible()
  await button('Back').click()
  await expect(page.locator('.system-title h1')).toHaveText(friend!)

  // Join a club from this year's offer; it appears in the weekly schedule.
  await button('School').click()
  await expect(page.getByRole('heading', {name: 'Your week'})).toBeVisible()
  await button(/Join a club/).click()
  await expect(dialog.locator('.action-tile')).toHaveCount(20)
  await dialog.locator('.action-tile:not(:has(.lucide-lock-keyhole))').first().click()
  const club = (await dialog.locator('.action-detail').locator('..').locator('h2').textContent())!
  await dialog.locator('.action-detail .btn.primary').click()
  await continueFromResult()
  await button('Back').click()

  // The class and each club open their own roster pages.
  await expect(button(/^Your class/)).toBeVisible()
  await page.locator('.action-tile', {hasText: club}).filter({hasText: 'h/week'}).click()
  await expect(page.getByRole('heading', {name: new RegExp(club)})).toBeVisible()
  await expect(page.locator('.person-row').first()).toBeVisible()
  await button('Back').click()
  await expect(button(/^Your class/)).toBeVisible()

  // The marketplace lists stores; some need a license. Buying ends on the journal, and Back returns to the store.
  await button('Assets').click()
  await button(/^Visit the marketplace/).click()
  await expect(page.getByRole('heading', {name: 'Marketplace'})).toBeVisible()
  // Stores the player can't use yet stay listed, greyed out, with the reason.
  await expect(button(/Car dealership\. Requires a driving license/)).toHaveClass(/locked/)
  // Each store has its own name and this year's stock.
  await page.locator('.action-tile', {hasText: 'Shopping mall'}).click()
  const forSale = page.locator('.action-section').filter({hasText: 'For sale'}).locator('.action-tile:not(.locked)').first()
  const item = (await forSale.locator('b').textContent())!
  await forSale.click()
  await button(item, dialog).click()
  await continueFromResult()
  await button('Back').click()
  await expect(page.getByText(/^Shopping mall\./)).toBeVisible()

  for (const name of ['Assets', 'Activities']) {
    await button(name).click()
    await expect(page.getByRole('heading', {name, exact: true})).toBeVisible()
  }

  // A new life gets its own slot; the first one is still there.
  await button('New life').click()
  await dialog.getByLabel('Character name').fill('Test Player')
  await dialog.getByLabel('Story tone').selectOption('Gentle')
  await button(/Begin life/, dialog).click()
  await continueFromResult()
  await expect(page.getByText('🎂 Age 0', {exact: true})).toBeVisible()
  // The story tone is chosen at the start and can be changed from the menu.
  await button(/View Test Player/).click()
  await expect(dialog).toContainText('Gentle')
  await button('Close dialog', dialog).click()
  await button('Open game menu').click()
  await button('Story tone', dialog).click()
  await button(/Eventful/, dialog).click()
  await continueFromResult()
  await button(/View Test Player/).click()
  await expect(dialog).toContainText('Eventful')
  await button('Close dialog', dialog).click()
  await button('Open game menu').click()
  await button('Saved lives', dialog).click()
  await button(/Alex Morgan/, dialog).click()
  await expect(page.getByText('🎂 Age 17', {exact: true})).toBeVisible()
  await button(/View Alex Morgan/).click()
  await expect(dialog.locator('.stat-card')).toHaveCount(7)
  // Only happiness, health, smarts and looks show bars; discipline, karma and stress show a word.
  await expect(dialog.locator('.all-stats [role="meter"]')).toHaveCount(4)
  await expect(dialog.locator('.stat-card.karma .stat-word')).toHaveText(/^(Cold-hearted|Self-serving|Decent|Kind|Well loved|Saintly)$/)

  expect(errors).toEqual([])
})

test('an unreadable save starts a new game that keeps saving', async ({page}) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('everpath.lives.v1', '{broken'))
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('could not be read')
  await page.getByRole('button', {name: 'Age up', exact: true}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', {name: 'Decide', exact: true})).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('everpath.lives.v1.unreadable'))).toBe('{broken')
})

test('work on a project, see it progress, and meet the team', async ({page}) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const dialog = page.getByRole('dialog')
  const button = (name: string | RegExp, scope = page) => scope.getByRole('button', {name, exact: typeof name === 'string'})
  await page.goto('/')
  // Start from an adult with a kitchen job, built with the game's own code.
  await page.evaluate(async () => {
    const {createLife} = await import('/src/sim/life.ts')
    const {startJob} = await import('/src/sim/work.ts')
    const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
    l.age = 25
    // One unit of work per press: not Ambitious and not highly disciplined.
    l.trait = 'Curious'
    l.stats.discipline = 40
    l.stats.smarts = 60
    startJob(l, 'Hospitality')
    Object.assign(l.job!.project, {steps: ['Plan the menu', 'Cook service', 'Plate it beautifully'], perStep: 2, step: 0, work: 0})
    localStorage.setItem('everpath.lives.v1', JSON.stringify({version: 9, active: l.id, lives: [l], earned: ['birth']}))
  })
  await page.reload()

  await button('Career').click()
  await expect(page.getByRole('heading', {name: 'Promotion'})).toBeVisible()
  await expect(page.locator('.project-card')).toContainText('Current dish')
  await expect(page.locator('.milestones li.current')).toContainText('Plan the menu')
  // How the boss and team feel shows as bars; screen readers hear the number.
  await expect(page.getByRole('meter', {name: 'Boss'})).toHaveAttribute('aria-valuetext', /^\d+%$/)
  await expect(page.getByRole('meter', {name: 'Team'})).toBeVisible()

  // Two units of work finish the first milestone.
  for (let i = 0; i < 2; i++) {
    await button(/^Work on the dish/).click()
    await button('Work on the dish', dialog).click()
    await expect(page.locator('dialog.event-card')).toBeVisible()
    await button('Continue', dialog).click()
    await button('Back').click()
  }
  await expect(page.locator('.milestones li.done')).toContainText('Plan the menu')
  await expect(page.locator('.milestones li.current')).toContainText('Cook service')

  // The team page lists the boss first; the boss has work interactions.
  await button(/^Your team/).click()
  await expect(page.getByRole('heading', {name: 'Your team'})).toBeVisible()
  await expect(page.locator('.person-row').first()).toHaveAccessibleName(/Relationship \d+%/)
  await page.locator('.person-row').first().click()
  await expect(page.locator('.person-hero .profile-details')).toContainText('Boss')
  await expect(page.getByRole('meter', {name: 'Relationship'})).toBeVisible()
  await button(/^Interactions/).click()
  await button(/^Give a progress update/).click()
  await button('Give a progress update', dialog).click()
  await expect(page.locator('dialog.event-card')).toBeVisible()
  await button('Continue', dialog).click()
  await button('Back').click()
  await expect(button(/^Pitch an idea/)).toBeVisible()
  await button('Back').click()

  // After resigning, the job board lists every career by field; locked ones say what they need.
  await button('Career').click()
  await button(/^Resign from your job/).click()
  await button('Resign from your job', dialog).click()
  await button('Continue', dialog).click()
  await button('Back').click()
  await button(/^Job board/).click()
  await expect(page.getByRole('heading', {name: 'Job board'})).toBeVisible()
  await expect(page.getByRole('heading', {name: 'Health and care'})).toBeVisible()
  await expect(button(/^Nursing assistant Requires a university degree/)).toBeVisible()
  await button(/^Farmhand/).click()
  await button('Farmhand', dialog).click()
  await button('Continue', dialog).click()
  await button('Back').click()
  await button('Career').click()
  await expect(page.locator('.project-card')).toContainText('Current harvest')
  expect(errors).toEqual([])
})

test('spend energy as an adult', async ({page}) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const dialog = page.getByRole('dialog')
  const button = (name: string | RegExp, scope = page) => scope.getByRole('button', {name, exact: typeof name === 'string'})
  await page.goto('/')
  await page.evaluate(async () => {
    const {createLife} = await import('/src/sim/life.ts')
    const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
    Object.assign(l, {age: 30, trait: 'Curious', money: 150_000})
    Object.assign(l.stats, {health: 80, stress: 10, happiness: 60, karma: 50})
    localStorage.setItem('everpath.lives.v1', JSON.stringify({version: 9, active: l.id, lives: [l], earned: ['birth']}))
  })
  await page.reload()

  // Adults see their energy for the year beside their age.
  await expect(page.getByRole('img', {name: '15 of 15 energy left this year'})).toBeVisible()

  await button('Activities').click()
  // Headings carry an emoji that screen readers skip.
  await expect(page.getByRole('heading', {name: 'Wellbeing', exact: true}).locator('.label-emoji')).toHaveText('🧘')

  // A limited action costs one energy.
  const action = page.locator('.action-section').filter({hasText: 'Wellbeing'}).getByRole('button').first()
  await action.click()
  await expect(dialog.getByText('1 of 15 left', {exact: true})).toBeVisible()
  await dialog.locator('.btn.primary').click()
  await expect(dialog.getByLabel('What changed')).toContainText('Energy')
  await button('Continue', dialog).click()
  await expect(page.getByRole('img', {name: '14 of 15 energy left this year'})).toBeVisible()

  // Meeting people lives in Activities. A date shows the person's sheet before you say yes.
  await button('Activities').click()
  await expect(page.getByRole('heading', {name: 'Meet people', exact: true})).toBeVisible()
  await button(/^Go on a date/).click()
  await button('Go on a date', dialog).click()
  await expect(dialog.getByRole('meter')).toHaveCount(4)
  await expect(dialog.getByRole('meter', {name: 'Looks'})).toBeVisible()
  await expect(dialog.locator('dt', {hasText: 'Gender'})).toBeVisible()
  await expect(button('Pass', dialog)).toBeVisible()
  const date = (await dialog.locator('.candidate-name').textContent())!
  // The date waits for an answer across a reload.
  await page.reload()
  await expect(dialog.locator('.candidate-name')).toHaveText(date)
  await expect(dialog.getByRole('meter')).toHaveCount(4)
  await button('Date them', dialog).click()
  await expect(page.locator('dialog.event-card')).toContainText(date)
  await button('Continue', dialog).click()
  // The Love band lists them, and their page says who they're dating: you.
  await button('Relationships').click()
  await expect(page.getByRole('heading', {name: 'Meet people', exact: true})).toHaveCount(0)
  const people = await page.locator('.metrics').first().textContent()
  await button(/^Partner/).click()
  await page.locator('.person-row', {hasText: date}).click()
  await expect(page.locator('.system-title h1')).toHaveText(date)
  await expect(page.locator('.profile-details', {hasText: 'Dating you'})).toBeVisible()

  // A hookup shows their gender, age and looks, and warns about the partner at home; closing the popup says no and leaves no one behind.
  await button('Activities').click()
  await button(/^Find a hookup/).click()
  await button('Find a hookup', dialog).click()
  await expect(dialog.getByRole('meter')).toHaveCount(1)
  await expect(dialog.getByRole('meter', {name: 'Looks'})).toBeVisible()
  await expect(dialog.locator('dt', {hasText: 'Gender'})).toBeVisible()
  await expect(dialog.locator('dt', {hasText: 'Age'})).toBeVisible()
  await expect(dialog.getByText('would be an affair')).toBeVisible()
  await expect(button('Go for it', dialog)).toBeVisible()
  await expect(button('Not tonight', dialog)).toBeVisible()
  await button('Close dialog', dialog).click()
  await expect(page.locator('dialog.event-card')).toContainText('went home alone')
  await expect(dialog.getByLabel('What changed')).toContainText('Energy')
  await button('Continue', dialog).click()

  // A new friend is shown first too.
  await button('Activities').click()
  await button(/^Meet a new friend/).click()
  await button('Meet a new friend', dialog).click()
  await expect(dialog.getByRole('meter')).toHaveCount(4)
  await button('Not for me', dialog).click()
  await expect(page.locator('dialog.event-card')).toContainText('separate ways')
  await button('Continue', dialog).click()

  // Adoption lists children; opening one shows their sheet, and you can go back or adopt them.
  await button('Activities').click()
  await button(/^Adopt a child/).click()
  await button('Adopt a child', dialog).click()
  await expect(dialog.locator('.person-row')).toHaveCount(5)
  const child = (await dialog.locator('.person-row b').first().textContent())!
  await dialog.locator('.person-row').first().click()
  await expect(dialog.locator('.candidate-name')).toHaveText(child)
  await expect(dialog.getByRole('meter')).toHaveCount(4)
  await button('Back to the list', dialog).click()
  await expect(dialog.locator('.person-row')).toHaveCount(5)
  await dialog.locator('.person-row').first().click()
  await button(/^Adopt /, dialog).click()
  await expect(page.locator('dialog.event-card')).toContainText(child)
  await button('Continue', dialog).click()
  await button('Relationships').click()
  await expect(page.locator('.metrics').first()).not.toHaveText(people!)
  expect(errors).toEqual([])
})

test('an offer after a flirt shows its bar, and the card after a night shows the night', async ({page}) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const dialog = page.getByRole('dialog')
  const button = (name: string | RegExp, scope = page) => scope.getByRole('button', {name, exact: typeof name === 'string'})
  await page.goto('/')
  // Two single friends who adore a striking, calm player: any flirt scores 90 or more, so each makes an offer.
  const names = await page.evaluate(async () => {
    const {createLife} = await import('/src/sim/life.ts')
    const {newcomer} = await import('/src/sim/people.ts')
    const {givenOf} = await import('/src/sim/naming.ts')
    const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
    Object.assign(l, {age: 30, trait: 'Curious', money: 10_000})
    Object.assign(l.stats, {looks: 100, stress: 0, health: 80, happiness: 60})
    const friends = [0, 1].map(() => {
      const p = newcomer(l, 'Friend', 30)
      Object.assign(p, {bond: 100, trait: 'Outgoing', love: {status: 'single'}, memories: [], groups: []})
      p.stats.happiness = 100
      l.family.push(p)
      return {name: p.name, first: givenOf(p)}
    })
    localStorage.setItem('everpath.lives.v1', JSON.stringify({version: 12, active: l.id, lives: [l], earned: ['birth']}))
    return friends
  })
  await page.reload()

  const flirt = async (name: string) => {
    await button('Relationships').click()
    await button(/^Friends/).click()
    await page.locator('.person-row', {hasText: name}).click()
    await button(/^Interactions/).click()
    await button(/^Flirt/).click()
    await button('Flirt', dialog).click()
    // The offer popup carries the flirt's bar at its top.
    await expect(dialog.getByRole('heading', {name: 'A spark'})).toBeVisible()
    await expect(dialog.getByRole('meter', {name: 'How it went'})).toBeVisible()
  }

  // Saying no keeps the flirt's bar on the card.
  await flirt(names[0].name)
  await button('Not tonight', dialog).click()
  await expect(page.locator('dialog.event-card')).toContainText('went home alone')
  await expect(dialog.getByRole('meter', {name: 'How it went'})).toBeVisible()
  await button('Continue', dialog).click()

  // Saying yes ends on the night's two bars only.
  await flirt(names[1].name)
  await button('Go with it', dialog).click()
  await expect(page.locator('dialog.event-card')).toContainText('You spent the night with')
  await expect(dialog.getByRole('meter', {name: 'You', exact: true})).toBeVisible()
  await expect(dialog.getByRole('meter', {name: names[1].first, exact: true})).toBeVisible()
  await expect(dialog.getByRole('meter', {name: 'How it went'})).toHaveCount(0)
  await button('Continue', dialog).click()
  expect(errors).toEqual([])
})

test('own a home and a car', async ({page}) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const dialog = page.getByRole('dialog')
  const button = (name: string | RegExp, scope = page) => scope.getByRole('button', {name, exact: typeof name === 'string'})
  await page.goto('/')
  await page.evaluate(async () => {
    const {createLife} = await import('/src/sim/life.ts')
    const {drawMarket} = await import('/src/sim/market.ts')
    const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
    Object.assign(l, {age: 30, money: 900_000, licenses: ['car']})
    drawMarket(l)
    // Keep the test's purchases affordable whatever the draw gave.
    for (const x of l.market.stores.realestate.listings) x.price = Math.min(x.price, 300_000)
    for (const x of l.market.stores.cars.listings) x.price = Math.min(x.price, 20_000)
    localStorage.setItem('everpath.lives.v1', JSON.stringify({version: 13, active: l.id, lives: [l], earned: ['birth']}))
  })
  await page.reload()

  await button('Assets').click()
  await expect(button(/^Properties/)).toHaveCount(0)
  await button(/^Visit the marketplace/).click()
  await page.locator('.action-tile', {hasText: 'Real estate agency'}).click()
  const listings = page.locator('.action-section').filter({hasText: 'For sale'}).locator('.action-tile')
  await expect(listings).toHaveCount(10)
  await listings.first().click()
  for (const label of ['Address', 'Bedrooms', 'Bathrooms', 'Size', 'Built', 'Mortgage']) await expect(dialog.locator('dt', {hasText: label})).toBeVisible()
  await expect(dialog.getByRole('meter', {name: 'Condition'})).toBeVisible()
  await button('Buy', dialog).click()
  await button('Continue', dialog).click()

  await button('Assets').click()
  await expect(button(/^Properties/)).toBeVisible()
  await expect(button(/^Vehicles/)).toHaveCount(0)
  await expect(button(/^Items/)).toHaveCount(0)
  await button(/^Properties/).click()
  await page.locator('.holding-row').first().click()
  await expect(page.getByRole('meter', {name: 'Condition'})).toBeVisible()
  await expect(button(/^Renovate/)).toBeVisible()
  await button(/^Sell/).click()
  await expect(dialog.getByText(/A buyer offers/)).toBeVisible()
  await expect(button('Accept', dialog)).toBeVisible()
  await button('Wait', dialog).click()

  await button('Assets').click()
  await button(/^Visit the marketplace/).click()
  await page.locator('.action-tile', {hasText: 'Car dealership'}).click()
  await listings.first().click()
  await expect(dialog.locator('dt', {hasText: 'Mileage'})).toBeVisible()
  await button('Buy', dialog).click()
  await button('Continue', dialog).click()
  await button('Assets').click()
  await expect(button(/^Vehicles/)).toBeVisible()
  await button(/^Vehicles/).click()
  await expect(button(/^Service all/)).toHaveCount(0)
  expect(errors).toEqual([])
})
