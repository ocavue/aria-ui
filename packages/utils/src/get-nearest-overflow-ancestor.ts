const OVERFLOW_RE = /auto|scroll|overlay|hidden|clip/

function isOverflowElement(element: HTMLElement): boolean {
  const { overflow, overflowX, overflowY, display } = getComputedStyle(element)
  return (
    OVERFLOW_RE.test(overflow + overflowY + overflowX) &&
    display !== 'inline' &&
    display !== 'contents'
  )
}

function getParentNode(node: Node): Node | null {
  if ((node instanceof Element || node instanceof Text) && node.assignedSlot) {
    return node.assignedSlot
  }
  const parent = node.parentNode
  return parent instanceof ShadowRoot ? parent.host : parent
}

/**
 * Returns the nearest ancestor that clips the node, or `<body>` if there is none.
 */
export function getNearestOverflowAncestor(node: Node): HTMLElement {
  const doc = node.ownerDocument ?? document
  for (let parent = getParentNode(node); parent; parent = getParentNode(parent)) {
    if (parent === doc.body || parent === doc.documentElement) break
    if (parent instanceof HTMLElement && isOverflowElement(parent)) return parent
  }
  return doc.body
}
