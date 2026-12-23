import { test, expect } from '@playwright/test'
import { start } from './dev.mjs'

test.use({ viewport: { width: 390, height: 844 }, channel: process.env.FERRO_BROWSER || undefined })

test('criar perfil, convidar atleta, abrir treino e restaurar após recarregar', async ({ page, browser }) => {
  const { mf, url } = await start()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  try {
    await page.goto(url)
    const saved = page.waitForResponse(r => r.url().endsWith('/api/save'))
    await page.getByText('Concordar e criar meu perfil').click()
    await expect(page.locator('dialog[open]').first()).toBeVisible()
    await page.keyboard.press('Escape')
    expect((await saved).status()).toBe(200)
    await page.getByText('Convidar', { exact: true }).first().click()
    const mail = 'atleta@example.test'
    await page.locator('#inviting input[type=email]').fill(mail)
    await page.getByText('Criar convite', { exact: true }).click()
    const invitation = await page.locator('#inviteLink').inputValue()
    expect(new URL(invitation).origin).toBe(url)
    const guest = await browser.newPage()
    guest.on('pageerror', e => errors.push(e.message))
    // Simula o contêiner de desenvolvimento sem o plugin privado Ferro.
    await guest.addInitScript(() => {
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android' }
    })
    await guest.goto(invitation)
    await guest.locator('#credentials [name=mail]').fill(mail)
    await guest.locator('[name=pin]').fill(await page.locator('#mailPin').inputValue())
    await guest.locator('[name=pass]').fill(crypto.randomUUID())
    await guest.locator('[name=consent]').check()
    await guest.locator('#credentials button.primary').click()
    await expect(guest.locator('#rescue')).toBeVisible()
    await guest.getByText('Guardei a chave, continuar').click()
    await expect(guest.getByText('Iniciar treino', { exact: true }).first()).toBeVisible()
    await guest.close()
    await page.keyboard.press('Escape')
    const active = page.waitForResponse(r => r.url().endsWith('/api/save') && r.request().postDataJSON().data.active)
    await page.getByText('Iniciar treino', { exact: true }).first().click()
    expect((await active).status()).toBe(200)
    await page.reload()
    await page.getByRole('button', { name: 'Continuar treino' }).click()
    await expect(page.getByText('Finalizar', { exact: true }).first()).toBeVisible()
    expect(errors).toEqual([])
  } finally {
    await mf.dispose()
  }
})
