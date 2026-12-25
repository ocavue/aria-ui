// src/events/index.ts
var SelectEvent = class extends Event {
	constructor(value = "") {
		super("select", { bubbles: false });
		this.detail = value;
	}
};
export { SelectEvent };

//# sourceMappingURL=events-341c2849.js.map