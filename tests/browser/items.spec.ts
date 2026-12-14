import { test, expect } from '@playwright/test'
import { serveApp } from '@proappstore/cli/testing'

test('Bob does not see what Alice adds', async ({ browser }) => {
  const host = await serveApp()
  const [alice, bob] = [await browser.newContext(), await browser.newContext()]
  await host.signIn(alice, 'alice')
  await host.signIn(bob, 'bob')
  const [hers, his] = [await alice.newPage(), await bob.newPage()]
  await hers.goto(host.url)
  await hers.getByLabel('New item').fill('Milk')
  await hers.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(hers.getByRole('listitem').filter({ hasText: 'Milk' })).toBeVisible()
  await his.goto(host.url)
  await expect(his.getByText('Signed in as Bob')).toBeVisible()
  await expect(his.getByText('Milk')).toHaveCount(0)
  await Promise.all([alice.close(), bob.close()])
  await host.close()
})
