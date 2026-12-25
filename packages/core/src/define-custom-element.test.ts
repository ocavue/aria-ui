import { getId } from '@ocavue/utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { defineCustomElement } from './define-custom-element.ts'
import { defineProps } from './define-props.ts'

describe('defineCustomElement', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('should run setup when the element connects for the first time', () => {
    const setup = vi.fn()
    const TestElement = defineCustomElement(setup, defineProps({}))
    const tagName = `test-setup-${getId()}`
    customElements.define(tagName, TestElement)

    const element = document.createElement(tagName)
    expect(setup).not.toHaveBeenCalled()

    document.body.appendChild(element)
    expect(setup).toHaveBeenCalledTimes(1)

    element.remove()
    document.body.appendChild(element)
    expect(setup).toHaveBeenCalledTimes(1)
  })

  it('should let setup read an id and a property that are set before connecting', () => {
    interface Props {
      label: string
    }
    const seen: string[] = []
    const TestElement = defineCustomElement<Props>(
      (host, props) => {
        seen.push(host.id, props.label.get())
      },
      defineProps<Props>({ label: { default: '', attribute: 'label', type: 'string' } }),
    )
    const tagName = `test-setup-${getId()}`
    customElements.define(tagName, TestElement)

    const element = document.createElement(tagName) as InstanceType<typeof TestElement>
    element.id = 'my-id'
    element.label = 'my-label'
    document.body.appendChild(element)

    expect(seen).toEqual(['my-id', 'my-label'])
  })
})
