import type { SourceFile } from 'ts-morph'

import { addHooksComponent } from './emit-hooks'
import type { WrapperIR } from './ir'

export function emitReact(sourceFile: SourceFile, wrapper: WrapperIR): void {
  const reactImports: (string | { name: string; isTypeOnly: true })[] = [
    'createElement',
    'forwardRef',
    'useCallback',
    'useRef',
    { name: 'ForwardedRef', isTypeOnly: true },
    { name: 'ForwardRefExoticComponent', isTypeOnly: true },
    { name: 'HTMLAttributes', isTypeOnly: true },
    { name: 'RefAttributes', isTypeOnly: true },
  ]
  if (wrapper.props.length > 0 || wrapper.events.length > 0) {
    reactImports.push('useLayoutEffect')
  }

  sourceFile.addImportDeclaration({
    moduleSpecifier: 'react',
    namedImports: reactImports,
  })

  addHooksComponent(sourceFile, wrapper, 'React', 'ForwardedRef')
}
