import Story from './story.astro'

export default {
  component: Story,
}

export const Basic = {
  args: { name: 'popover/basic' },
}

export const DefaultOpen = {
  args: { name: 'popover/default-open' },
}

export const OpenOnHover = {
  args: { name: 'popover/open-on-hover' },
}
