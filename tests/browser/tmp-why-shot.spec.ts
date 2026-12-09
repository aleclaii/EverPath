import {test} from '@playwright/test'

test('why screenshot', async ({page}) => {
  await page.goto('/')
  await page.getByRole('heading', {name: 'Life journal'}).waitFor()
  await page.evaluate(() => {
    const key = 'everpath.lives.v1'
    const save = JSON.parse(localStorage.getItem(key)!)
    const l = save.lives[0]
    const year = l.birthYear + l.age + 1
    l.world.events.push({id: 'w1', kind: 'war', countries: [l.country, 'Chile'], started: year - 1, ends: year + 3})
    l.world.events.push({id: 'w2', kind: 'celebration', countries: [l.country], started: year - 1, ends: year + 2})
    localStorage.setItem(key, JSON.stringify(save))
  })
  await page.reload()
  await page.getByRole('button', {name: 'Age up'}).click()
  await page.locator('.event-choices button').first().click()
  await page.locator('.line-group').waitFor()
  await page.locator('.line-group').scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({path: '/private/tmp/claude-503/s/492299365594/scratchpad/why.png'})
})
