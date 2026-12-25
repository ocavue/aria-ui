import { getId, noop } from '@ocavue/utils'
import { beforeEach, describe, expect, it } from 'vitest'

import { defineCustomElement } from './define-custom-element.ts'
import { defineProps } from './define-props.ts'

describe('attribute', () => {
  interface Props {
    disabled: boolean
    delay: number
  }

  const PropsDeclaration = defineProps<Props>({
    disabled: { default: false, attribute: 'disabled', type: 'boolean', reflect: true },
    delay: { default: 100, attribute: 'delay', type: 'number' },
  })

  function createElement() {
    const TestElement = defineCustomElement<Props>(noop, PropsDeclaration)
    const tagName = `test-attribute-${getId()}`
    customElements.define(tagName, TestElement)
    const element = document.createElement(tagName) as InstanceType<typeof TestElement>
    document.body.appendChild(element)
    return element
  }

  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('should write a property to its attribute when reflect is true', () => {
    const element = createElement()
    expect(element.hasAttribute('disabled')).toBe(false)

    element.disabled = true
    expect(element.getAttribute('disabled')).toBe('true')
  })

  it('should not write a property to its attribute by default', () => {
    const element = createElement()

    element.delay = 200
    expect(element.delay).toBe(200)
    expect(element.hasAttribute('delay')).toBe(false)
  })

  it('should read an attribute when reflect is not set', () => {
    const element = createElement()

    element.setAttribute('delay', '300')
    expect(element.delay).toBe(300)

    element.removeAttribute('delay')
    expect(element.delay).toBe(100)
  })
})
