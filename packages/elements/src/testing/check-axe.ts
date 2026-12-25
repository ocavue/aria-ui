import axe from 'axe-core'

export async function checkAxe(context: Element): Promise<void> {
  const results = await axe.run(context, {
    rules: { 'color-contrast': { enabled: false } },
  })
  const problems = results.violations.flatMap((violation) => {
    return violation.nodes.map((node) => {
      return `- ${node.target.join(' ')}: ${violation.id} (${violation.impact}): ${violation.help}`
    })
  })
  if (problems.length > 0) {
    throw new Error(`axe found ${problems.length} problem(s):\n${problems.join('\n')}`)
  }
}
