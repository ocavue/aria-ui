---
'@aria-ui/core': minor
'@aria-ui/elements': minor
---

A property change is written back to its attribute only when the property declaration sets `reflect: true`. An attribute change still updates the property.

In `@aria-ui/elements`, only `disabled`, `open`, and `placement` are written back to their attributes. Other properties, such as `value`, `multiple`, `hoist`, or `open-delay`, keep the attribute value that the HTML gives them. If your CSS selects one of these attributes, set the attribute and not only the property.
