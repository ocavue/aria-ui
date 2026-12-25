import type { SourceFile } from 'ts-morph'

import { addHooksComponent } from './emit-hooks'
import type { WrapperIR } from './ir'

export function emitPreact(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const preactImports: (string | { name: string; isTypeOnly: true })[] = [
    'createElement',
    { name: 'HTMLAttributes', isTypeOnly: true },
    { name: 'Ref', isTypeOnly: true },
  ]

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'preact',
    namedImports: preactImports,
  })

  const preactCompatImports: (string | { name: string; isTypeOnly: true })[] = [
    'forwardRef',
    { name: 'ForwardRefExoticComponent', isTypeOnly: true },
    { name: 'RefAttributes', isTypeOnly: true },
  ]

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'preact/compat',
    namedImports: preactCompatImports,
  })

  const preactHooksImports: string[] = ['useCallback', 'useRef']
  if (wrapper.props.length > 0 || wrapper.events.length > 0) {
    preactHooksImports.push('useLayoutEffect')
  }

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'preact/hooks',
    namedImports: preactHooksImports,
  })

  addHooksComponent(sourceFile, wrapper, 'Preact', 'Ref')
}
