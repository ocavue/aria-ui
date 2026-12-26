import { FeatureDetectionInternals } from '@aria-ui/utils'
import { sleep } from '@ocavue/utils'
import { checkPattern } from '@ui-sdk/core/testing'
import { html, render, type TemplateResult } from 'lit-html'
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { registerElements } from '../index.ts'
import { checkAxe } from '../testing/check-axe.ts'

interface Environment {
  popover: boolean
}

function collectEnvironments() {
  let environments: Environment[] = [
    {
      popover: false,
    },
  ]

  if (FeatureDetectionInternals.Popover.detect()) {
    environments = [
      ...environments.map((env) => ({ ...env, popover: true })),
      ...environments.map((env) => ({ ...env, popover: false })),
    ]
  }

  return environments
}

function setupEnvironment(environment: Environment) {
  FeatureDetectionInternals.Popover.override(environment.popover)
}

function teardownEnvironment() {
  FeatureDetectionInternals.Popover.reset()
}

function forEachEnvironment(environments: Environment[], callback: () => void) {
  for (const environment of environments) {
    describe(`Environment popover ${environment.popover}`, () => {
      beforeEach(() => {
        setupEnvironment(environment)
      })

      afterEach(() => {
        teardownEnvironment()
      })

      callback()
    })
  }
}

function renderPopover(template: TemplateResult) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  render(template, container)
  return container
}

const POPOVER_TEMPLATE = html`
  <aria-ui-popover-root>
    <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
    <aria-ui-popover-positioner>
      <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
    </aria-ui-popover-positioner>
  </aria-ui-popover-root>
`

function getPopover() {
  return {
    trigger: page.getByTestId('trigger'),
    popup: page.getByTestId('popup'),
  }
}

function runTests() {
  describe('Basic Functionality', () => {
    test('renders popover elements', async () => {
      renderPopover(POPOVER_TEMPLATE)
      const { trigger, popup } = getPopover()
      await expect.element(trigger).toBeInTheDocument()
      await expect.element(popup).toBeInTheDocument()
    })

    test('popup is hidden by default', async () => {
      renderPopover(POPOVER_TEMPLATE)
      const { popup } = getPopover()
      await expect.element(popup).toBeInTheDocument()
      await expect.element(popup).not.toBeVisible()
    })

    test('popup shows with defaultOpen=true', async () => {
      renderPopover(html`
        <aria-ui-popover-root .defaultOpen=${true}>
          <aria-ui-popover-trigger>Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      await expect.element(page.getByTestId('popup')).toBeVisible()
    })
  })

  describe('Trigger Interactions', () => {
    test('clicking trigger opens and closes popover', async () => {
      renderPopover(POPOVER_TEMPLATE)
      const { trigger, popup } = getPopover()

      await expect.element(trigger).toBeInTheDocument()
      await expect.element(popup).toBeInTheDocument()

      // Initially closed
      await expect.element(popup).not.toBeVisible()

      // Click to open
      await trigger.click()
      await expect.element(popup).toBeVisible()

      // Click to close
      await trigger.click()
      await expect.element(popup).not.toBeVisible()
    })

    test('trigger has correct aria-expanded attribute', async () => {
      renderPopover(POPOVER_TEMPLATE)
      const { trigger } = getPopover()

      // Initially false
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')

      // After click, should be true
      await trigger.click()
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true')

      // After second click, should be false
      await trigger.click()
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
    })

    test('disabled trigger does not open popover', async () => {
      renderPopover(html`
        <aria-ui-popover-root>
          <aria-ui-popover-trigger .disabled=${true} data-testid="trigger"
            >Trigger</aria-ui-popover-trigger
          >
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(popup).not.toBeVisible()
    })
  })

  describe('Close Behaviors', () => {
    test('Escape closes popover and returns focus to the trigger', async () => {
      renderPopover(html`
        <aria-ui-popover-root>
          <aria-ui-popover-trigger tabindex="0" data-testid="trigger"
            >Trigger</aria-ui-popover-trigger
          >
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <button data-testid="copy">Copy link</button>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      const copy = page.getByTestId('copy')
      await trigger.click()
      await expect.element(copy).toHaveFocus()
      copy.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await expect.element(popup).not.toBeVisible()
      await expect.element(trigger).toHaveFocus()
    })

    test('Escape closes the popover that opened last', async () => {
      renderPopover(html`
        <aria-ui-popover-root>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <aria-ui-popover-root>
                <aria-ui-popover-trigger tabindex="0" data-testid="inner-trigger">
                  More
                </aria-ui-popover-trigger>
                <aria-ui-popover-positioner>
                  <aria-ui-popover-popup data-testid="inner-popup">Content</aria-ui-popover-popup>
                </aria-ui-popover-positioner>
              </aria-ui-popover-root>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      const innerTrigger = page.getByTestId('inner-trigger')
      const innerPopup = page.getByTestId('inner-popup')
      await trigger.click()
      await innerTrigger.click()
      await expect.element(innerPopup).toHaveFocus()

      innerPopup
        .element()
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await expect.element(innerPopup).not.toBeVisible()
      await expect.element(innerTrigger).toHaveFocus()
      await expect.element(popup).toBeVisible()

      innerTrigger
        .element()
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await expect.element(popup).not.toBeVisible()
    })

    test('pressing outside closes popover', async () => {
      renderPopover(html`
        <button data-testid="outside">Outside</button>
        <aria-ui-popover-root>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(popup).toBeVisible()
      await page.getByTestId('outside').click()
      await expect.element(popup).not.toBeVisible()
    })

    test('pressing inside the popup keeps popover open', async () => {
      const onOpenChange = vi.fn()
      renderPopover(html`
        <aria-ui-popover-root @openChange=${onOpenChange}>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <button data-testid="copy">Copy link</button>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(popup).toBeVisible()
      await page.getByTestId('copy').click()
      expect(onOpenChange).toHaveBeenCalledTimes(1)
    })

    test('moving focus outside closes popover', async () => {
      renderPopover(html`
        <button data-testid="outside">Outside</button>
        <aria-ui-popover-root>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      const outside = page.getByTestId('outside')
      await trigger.click()
      await expect.element(popup).toHaveFocus()
      ;(outside.element() as HTMLElement).focus()
      await expect.element(popup).not.toBeVisible()
      await expect.element(outside).toHaveFocus()
    })

    test('Escape in a modal dialog closes popover and keeps the dialog open', async () => {
      renderPopover(html`
        <dialog data-testid="dialog" aria-label="Settings">
          <aria-ui-popover-root>
            <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
            <aria-ui-popover-positioner>
              <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
            </aria-ui-popover-positioner>
          </aria-ui-popover-root>
        </dialog>
      `)

      const dialog = page.getByTestId('dialog').element() as HTMLDialogElement
      dialog.showModal()
      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(popup).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup).not.toBeVisible()
      expect(dialog.open).toBe(true)
    })
  })

  describe('Hover Interactions', () => {
    test('hover opens popover when openOnHover is true', async () => {
      renderPopover(html`
        <aria-ui-popover-root>
          <aria-ui-popover-trigger .openOnHover=${true} .delay=${0} data-testid="trigger">
            Trigger
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()

      // Initially closed
      await expect.element(popup).not.toBeVisible()

      // Hover to open
      await trigger.hover()
      await expect.element(popup).toBeVisible()
    })
  })

  describe('Focus', () => {
    test('opening moves focus to the first tabbable element in the popup', async () => {
      renderPopover(html`
        <aria-ui-popover-root>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <button disabled>Disabled</button>
              <button data-testid="copy">Copy link</button>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      await getPopover().trigger.click()
      await expect.element(page.getByTestId('copy')).toHaveFocus()
    })

    test('opening moves focus to the popup when it has no tabbable element', async () => {
      renderPopover(POPOVER_TEMPLATE)

      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(popup).toHaveFocus()
    })

    test('closing returns focus to the element that had it before', async () => {
      const container = renderPopover(html`
        <aria-ui-popover-root>
          <aria-ui-popover-trigger>
            <button data-testid="trigger">Trigger</button>
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <button data-testid="copy">Copy link</button>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(page.getByTestId('copy')).toHaveFocus()

      const rootElement = container.querySelector('aria-ui-popover-root')!
      rootElement.open = false
      await expect.element(popup).not.toBeVisible()
      await expect.element(trigger).toHaveFocus()
    })

    test('closing keeps focus on an element outside the popup', async () => {
      const container = renderPopover(html`
        <input data-testid="outside" aria-label="Outside" />
        <aria-ui-popover-root>
          <aria-ui-popover-trigger>
            <button data-testid="trigger">Trigger</button>
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <button data-testid="copy">Copy link</button>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(page.getByTestId('copy')).toHaveFocus()

      const outside = page.getByTestId('outside')
      outside.element().focus()
      const rootElement = container.querySelector('aria-ui-popover-root')!
      rootElement.open = false
      await expect.element(popup).not.toBeVisible()
      await expect.element(outside).toHaveFocus()
    })

    test('opening on hover keeps focus where it is', async () => {
      const onOpenChangeComplete = vi.fn()
      renderPopover(html`
        <input data-testid="outside" aria-label="Outside" />
        <aria-ui-popover-root @openChangeComplete=${onOpenChangeComplete}>
          <aria-ui-popover-trigger .openOnHover=${true} .delay=${0} data-testid="trigger">
            Trigger
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <button>Copy link</button>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger } = getPopover()
      const outside = page.getByTestId('outside')
      await outside.click()
      await trigger.hover()
      await vi.waitFor(() => expect(onOpenChangeComplete).toHaveBeenCalled())
      await expect.element(outside).toHaveFocus()
    })
  })

  describe('Modal', () => {
    test('elements outside the popup are inert while the popover is open', async () => {
      renderPopover(html`
        <button data-testid="outside">Outside</button>
        <button data-testid="inert" inert>Inert</button>
        <aria-ui-popover-root modal>
          <aria-ui-popover-trigger>
            <button data-testid="trigger">Trigger</button>
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <button data-testid="copy">Copy link</button>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      const outside = page.getByTestId('outside')
      const inert = page.getByTestId('inert')
      await expect.element(outside).not.toHaveAttribute('inert')

      await trigger.click()
      await expect.element(page.getByTestId('copy')).toHaveFocus()
      await expect.element(outside).toHaveAttribute('inert')
      await expect.element(trigger.element().parentElement!).toHaveAttribute('inert')
      await expect.element(popup).not.toHaveAttribute('inert')

      await userEvent.keyboard('{Escape}')
      await expect.element(popup).not.toBeVisible()
      await expect.element(outside).not.toHaveAttribute('inert')
      await expect.element(inert).toHaveAttribute('inert')
      await expect.element(trigger).toHaveFocus()
    })

    test('elements outside the popup stop being inert when modal turns off', async () => {
      const container = renderPopover(html`
        <button data-testid="outside">Outside</button>
        <aria-ui-popover-root modal>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      const outside = page.getByTestId('outside')
      await trigger.click()
      await expect.element(outside).toHaveAttribute('inert')

      container.querySelector('aria-ui-popover-root')!.modal = false
      await expect.element(outside).not.toHaveAttribute('inert')
      await expect.element(popup).toBeVisible()
    })

    test('popup has aria-modal while the popover is open', async () => {
      renderPopover(html`
        <aria-ui-popover-root modal>
          <aria-ui-popover-trigger>
            <button data-testid="trigger">Trigger</button>
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(popup).toHaveAttribute('aria-modal', 'true')
      await userEvent.keyboard('{Escape}')
      await expect.element(trigger).toHaveFocus()
      await expect.element(popup).not.toHaveAttribute('aria-modal')
    })

    test('pressing outside closes popover and does not click the pressed element', async () => {
      const onClick = vi.fn()
      renderPopover(html`
        <button data-testid="outside" @click=${onClick}>Outside</button>
        <aria-ui-popover-root modal>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      const outside = page.getByTestId('outside')
      await trigger.click()
      await expect.element(outside).toHaveAttribute('inert')
      await outside.click({ force: true })
      await expect.element(popup).not.toBeVisible()
      expect(onClick).not.toHaveBeenCalled()
    })

    test('a popover inside a modal popup opens', async () => {
      renderPopover(html`
        <button data-testid="outside">Outside</button>
        <aria-ui-popover-root modal>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">
              <aria-ui-popover-root>
                <aria-ui-popover-trigger tabindex="0" data-testid="inner-trigger">
                  More
                </aria-ui-popover-trigger>
                <aria-ui-popover-positioner>
                  <aria-ui-popover-popup data-testid="inner-popup">Content</aria-ui-popover-popup>
                </aria-ui-popover-positioner>
              </aria-ui-popover-root>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      const innerPopup = page.getByTestId('inner-popup')
      await trigger.click()
      await expect.element(page.getByTestId('outside')).toHaveAttribute('inert')
      await page.getByTestId('inner-trigger').click()
      await expect.element(innerPopup).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(innerPopup).not.toBeVisible()
      await expect.element(popup).toBeVisible()
      await expect.element(popup).toHaveAttribute('aria-modal', 'true')
    })

    test('a popover that opens on hover is not modal', async () => {
      renderPopover(html`
        <button data-testid="outside">Outside</button>
        <aria-ui-popover-root modal>
          <aria-ui-popover-trigger .openOnHover=${true} .delay=${0} data-testid="trigger">
            Trigger
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      await trigger.hover()
      await expect.element(popup).toBeVisible()
      await expect.element(page.getByTestId('outside')).not.toHaveAttribute('inert')
      await expect.element(popup).not.toHaveAttribute('aria-modal')
    })

    test('a press on a trigger that opens on hover opens a modal popover', async () => {
      const onOpenChange = vi.fn()
      renderPopover(html`
        <button data-testid="outside">Outside</button>
        <aria-ui-popover-root modal @openChange=${onOpenChange}>
          <aria-ui-popover-trigger .openOnHover=${true} data-testid="trigger">
            Trigger
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(page.getByTestId('outside')).toHaveAttribute('inert')
      await sleep(50)
      expect(onOpenChange).toHaveBeenCalledTimes(1)
      await expect.element(popup).toBeVisible()
    })
  })

  describe('Controlled Mode', () => {
    test('controlled open prop overrides internal state', async () => {
      const container = renderPopover(html`
        <aria-ui-popover-root data-testid="root" .open=${true}>
          <aria-ui-popover-trigger>Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const popup = page.getByTestId('popup')
      await expect.element(popup).toBeVisible()

      const rootElement = container.querySelector('aria-ui-popover-root')!
      rootElement.open = false
      await expect.element(popup).not.toBeVisible()
    })

    test('removing the open prop restores the default', async () => {
      const container = renderPopover(html`
        <aria-ui-popover-root .open=${true}>
          <aria-ui-popover-trigger>Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      const popup = page.getByTestId('popup')
      await expect.element(popup).toBeVisible()

      const rootElement = container.querySelector('aria-ui-popover-root')!
      Object.assign(rootElement, { open: undefined })
      expect(rootElement.open).toBe(null)
      await expect.element(popup).not.toBeVisible()
    })

    test('assigning undefined to a prop that was never set keeps the internal state', async () => {
      const container = renderPopover(POPOVER_TEMPLATE)
      const { trigger, popup } = getPopover()

      await trigger.click()
      await expect.element(popup).toBeVisible()

      const rootElement = container.querySelector('aria-ui-popover-root')!
      Object.assign(rootElement, { open: undefined })
      expect(rootElement.open).toBe(true)
      await expect.element(popup).toBeVisible()
    })
  })

  describe('Events', () => {
    test('emits openChange event when opened', async () => {
      const container = renderPopover(POPOVER_TEMPLATE)
      const root = container.querySelector('aria-ui-popover-root')!
      const onOpenChange = vi.fn()
      root.addEventListener('openChange', onOpenChange)

      await getPopover().trigger.click()
      expect(onOpenChange).toHaveBeenCalled()
    })

    test('canceling openChange keeps the popover closed', async () => {
      const container = renderPopover(POPOVER_TEMPLATE)
      const root = container.querySelector('aria-ui-popover-root')!
      root.addEventListener('openChange', (event) => {
        event.preventDefault()
      })

      await getPopover().trigger.click()
      await expect.element(getPopover().popup).not.toBeVisible()
    })

    test('emits openChangeComplete after opening and after the popup is hidden', async () => {
      const container = renderPopover(POPOVER_TEMPLATE)
      const root = container.querySelector('aria-ui-popover-root')!
      const popup = getPopover().popup.element() as HTMLElement
      const calls: Array<[boolean, string]> = []
      root.addEventListener('openChangeComplete', (event) => {
        calls.push([event.detail, popup.style.display])
      })

      await getPopover().trigger.click()
      await vi.waitFor(() => expect(calls.map(([open]) => open)).toEqual([true]))
      await getPopover().trigger.click()
      await vi.waitFor(() => expect(calls.map(([open]) => open)).toEqual([true, false]))
      expect(calls[1]).toEqual([false, 'none'])
    })
  })

  describe('Accessibility', () => {
    test('popup has role dialog', async () => {
      renderPopover(POPOVER_TEMPLATE)
      await expect.element(page.getByTestId('popup')).toHaveAttribute('role', 'dialog')
    })

    test('disabled elements have aria-disabled', async () => {
      renderPopover(html`
        <aria-ui-popover-root .disabled=${true} data-testid="root">
          <aria-ui-popover-trigger .disabled=${true} data-testid="trigger"
            >Trigger</aria-ui-popover-trigger
          >
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup>Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      await expect.element(page.getByTestId('root')).toHaveAttribute('aria-disabled', 'true')
      await expect.element(page.getByTestId('trigger')).toHaveAttribute('aria-disabled', 'true')
    })
  })

  describe('Positioning', () => {
    test('positioner is positioned absolutely by default', async () => {
      renderPopover(html`
        <aria-ui-popover-root .open=${true}>
          <aria-ui-popover-trigger>Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner data-testid="positioner">
            <aria-ui-popover-popup>Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      await expect.element(page.getByTestId('positioner')).toHaveStyle({ position: 'absolute' })
    })

    test('positioner respects strategy prop', async () => {
      renderPopover(html`
        <aria-ui-popover-root .open=${true}>
          <aria-ui-popover-trigger>Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner .strategy=${'fixed'} data-testid="positioner">
            <aria-ui-popover-popup>Content</aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)

      await expect.element(page.getByTestId('positioner')).toHaveStyle({ position: 'fixed' })
    })

    test('positioner aligns with the trigger in a right-to-left page', async () => {
      document.documentElement.dir = 'rtl'
      onTestFinished(() => {
        document.documentElement.dir = ''
      })

      renderPopover(html`
        <div style="padding: 100px">
          <aria-ui-popover-root .open=${true}>
            <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
            <aria-ui-popover-positioner .placement=${'bottom-start'} data-testid="positioner">
              <aria-ui-popover-popup data-testid="popup">Content</aria-ui-popover-popup>
            </aria-ui-popover-positioner>
          </aria-ui-popover-root>
        </div>
      `)

      const trigger = page.getByTestId('trigger').element()
      const positioner = page.getByTestId('positioner').element()
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await expect
        .poll(
          () => positioner.getBoundingClientRect().right - trigger.getBoundingClientRect().right,
        )
        .toBeCloseTo(0, 0)
    })
  })

  test('popup keeps an id that is set before it connects', () => {
    renderPopover(POPOVER_TEMPLATE)
    const popup = document.createElement('aria-ui-popover-popup')
    popup.id = 'my-popup'
    document.querySelector('aria-ui-popover-positioner')?.replaceChildren(popup)
    expect(popup.id).toBe('my-popup')
  })

  describe('APG pattern', () => {
    test('open popover matches the dialog pattern', async () => {
      const container = renderPopover(html`
        <aria-ui-popover-root>
          <aria-ui-popover-trigger data-testid="trigger">
            <button>Trigger</button>
          </aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup" aria-label="Share">
              <button data-testid="copy">Copy link</button>
            </aria-ui-popover-popup>
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
        <button>Next</button>
      `)
      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(popup).toBeVisible()
      await expect.element(page.getByTestId('copy')).toHaveFocus()
      await checkPattern(container, 'dialog')
    })
  })

  describe('axe', () => {
    test('closed popover has no violations', async () => {
      const container = renderPopover(POPOVER_TEMPLATE)
      await expect.element(getPopover().popup).not.toBeVisible()
      await checkAxe(container)
    })

    test('open popover has no violations', async () => {
      const container = renderPopover(html`
        <aria-ui-popover-root>
          <aria-ui-popover-trigger data-testid="trigger">Trigger</aria-ui-popover-trigger>
          <aria-ui-popover-positioner>
            <aria-ui-popover-popup data-testid="popup" aria-label="Share"
              >Content</aria-ui-popover-popup
            >
          </aria-ui-popover-positioner>
        </aria-ui-popover-root>
      `)
      const { trigger, popup } = getPopover()
      await trigger.click()
      await expect.element(popup).toBeVisible()
      await checkAxe(container)
    })
  })
}

describe('Popover', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    registerElements()
  })

  const environments = collectEnvironments()
  forEachEnvironment(environments, runTests)
})
