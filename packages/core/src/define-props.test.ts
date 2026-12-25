import { describe, expect, it } from 'vitest'

import { defineProps, extendProps } from './define-props.ts'

describe('extendProps', () => {
  interface ParentProps {
    placement: string
    hoist: boolean
  }

  interface ChildProps extends ParentProps {
    offset: number
  }

  const ParentPropsDeclaration = defineProps<ParentProps>({
    placement: { default: 'top', attribute: 'placement', type: 'string' },
    hoist: { default: true, attribute: 'hoist', type: 'boolean' },
  })

  it('should keep the fields of a parent property that are not replaced', () => {
    const declaration = extendProps<ParentProps, ChildProps>(ParentPropsDeclaration, {
      placement: { default: 'left' },
      hoist: { attribute: false },
      offset: { default: 6, attribute: 'offset', type: 'number' },
    })

    expect(declaration).toEqual({
      placement: { default: 'left', attribute: 'placement', type: 'string' },
      hoist: { default: true, attribute: false, type: 'boolean' },
      offset: { default: 6, attribute: 'offset', type: 'number' },
    })
    expect(ParentPropsDeclaration.placement.default).toBe('top')
  })

  it('should require a full declaration for a new property', () => {
    extendProps<ParentProps, ChildProps>(
      ParentPropsDeclaration,
      // @ts-expect-error: `offset` is not declared
      {},
    )
    extendProps<ParentProps, ChildProps>(ParentPropsDeclaration, {
      // @ts-expect-error: `attribute` is not declared
      offset: { default: 6 },
    })
  })
})
