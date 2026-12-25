export class OpenChangeEvent extends Event {
  readonly detail: boolean

  constructor(detail: boolean) {
    super('openChange')
    this.detail = detail
  }
}

export class ValueChangeEvent extends Event {
  readonly detail: string

  constructor(detail: string) {
    super('valueChange')
    this.detail = detail
  }
}
