import Story from './story.astro'

export default {
  component: Story,
}

export const Basic = {
  args: { name: 'tooltip/basic' },
}

export const Placement = {
  args: { name: 'tooltip/placement' },
}

export const Group = {
  args: { name: 'tooltip/group' },
}
