import Story from './story.astro'

export default {
  component: Story,
}

export const Basic = {
  args: { name: 'menu/basic' },
}

export const DisabledItems = {
  args: { name: 'menu/disabled-items' },
}

export const Submenu = {
  args: { name: 'menu/submenu' },
}

export const NestedSubmenu = {
  args: { name: 'menu/nested-submenu' },
}
