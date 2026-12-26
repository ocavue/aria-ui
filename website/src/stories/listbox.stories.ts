import Story from './story.astro'

export default {
  component: Story,
}

export const Basic = {
  args: { name: 'listbox/basic' },
}

export const Multiple = {
  args: { name: 'listbox/multiple' },
}

export const Filter = {
  args: { name: 'listbox/filter' },
}
