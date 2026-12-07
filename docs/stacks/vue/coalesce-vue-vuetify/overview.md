# Vuetify Components

<!-- MARKER:summary -->

[![](https://img.shields.io/npm/v/coalesce-vue-vuetify3/latest?color=0176b5&label=coalesce-vue-vuetify3%40latest&logo=npm)](https://www.npmjs.com/package/coalesce-vue-vuetify3)

The [Vue](https://vuejs.org/) stack for Coalesce provides [a set of components](/stacks/vue/coalesce-vue-vuetify/overview.md) based on [Vuetify](https://vuetifyjs.com/), packaged up in an NPM package [coalesce-vue-vuetify3](https://www.npmjs.com/package/coalesce-vue-vuetify3) (it supports Vuetify 4+ too). These components are driven primarily by the [Metadata Layer](/stacks/vue/layers/metadata.md), and include both low level input and display components like [c-input](/stacks/vue/coalesce-vue-vuetify/components/c-input.md) and [c-display](/stacks/vue/coalesce-vue-vuetify/components/c-display.md) that are highly reusable in the custom pages you'll build in your application, as well as high-level components like [c-admin-table-page](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-page.md) and [c-admin-editor-page](/stacks/vue/coalesce-vue-vuetify/components/c-admin-editor-page.md) that constitute entire pages. 

<!-- MARKER:summary-end -->

## Setup 

All Coalesce projects should be started from the [Coalesce project template](/stacks/vue/getting-started.md), and will therefore have all the setup completed for you.

If for whatever reason you find yourself adding Coalesce to an existing project, use the template as a reference for what configuration needs to be added to your project.

## Display Components

<table>
<thead><tr><th width="170px">Component</th><th>Description</th></tr></thead><tbody>
<tr><td>

[c-display](./components/c-display.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-display.md) 
</td></tr>
<tr><td>

[c-loader-status](./components/c-loader-status.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-loader-status.md) 
</td></tr>
<tr><td>

[c-app-update-alert](./components/c-app-update-alert.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-app-update-alert.md) 
</td></tr>
<tr><td>

[c-list-range-display](./components/c-list-range-display.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-list-range-display.md) 
</td></tr>
<tr><td>

[c-table](./components/c-table.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-table.md) 
</td></tr>
</tbody></table>


## Input Components

<table>
<thead><tr><th width="170px">Component</th><th>Description</th></tr></thead><tbody>
<tr><td>

[c-input](./components/c-input.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-input.md) 
</td></tr>
<tr><td>

[c-select](./components/c-select.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-select.md) 
</td></tr>
<tr><td>

[c-datetime-picker](./components/c-datetime-picker.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-datetime-picker.md) 
</td></tr>
<tr><td>

[c-select-many-to-many](./components/c-select-many-to-many.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-select-many-to-many.md) 
</td></tr>
<tr><td>

[c-select-string-value](./components/c-select-string-value.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-select-string-value.md) 
</td></tr>
<tr><td>

[c-select-values](./components/c-select-values.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-select-values.md) 
</td></tr>
<tr><td>

[c-list-filters](./components/c-list-filters.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-list-filters.md) 
</td></tr>
<tr><td>

[c-list-filter-chips](./components/c-list-filter-chips.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-list-filter-chips.md) 
</td></tr>
<tr><td>

[c-list-filter-facets](./components/c-list-filter-facets.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-list-filter-facets.md) 
</td></tr>
<tr><td>

[c-list-pagination](./components/c-list-pagination.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-list-pagination.md) 
</td></tr>
<tr><td>

[c-list-page-size](./components/c-list-page-size.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-list-page-size.md) 
</td></tr>
<tr><td>

[c-list-page](./components/c-list-page.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-list-page.md) 
</td></tr>

</tbody></table>


## Admin Components

These components are used to construct the [Admin Pages](/stacks/vue/admin-pages.md). However, you're free to use them in your own custom pages if you find a suitable need.

<table>
<thead><tr><th width="170px">Component</th><th>Description</th></tr></thead><tbody>
<tr><td>

[c-admin-method](./components/c-admin-method.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-method.md) 
</td></tr>
<tr><td>

[c-admin-methods](./components/c-admin-methods.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-methods.md) 
</td></tr>
<tr><td>

[c-admin-display](./components/c-admin-display.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-display.md) 
</td></tr>
<tr><td>

[c-admin-editor](./components/c-admin-editor.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-editor.md) 
</td></tr>
<tr><td>

[c-admin-editor-page](./components/c-admin-editor-page.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-editor-page.md) 
</td></tr>
<tr><td>

[c-admin-table](./components/c-admin-table.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-table.md) 
</td></tr>
<tr><td>

[c-admin-table-toolbar](./components/c-admin-table-toolbar.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-table-toolbar.md) 
</td></tr>
<tr><td>

[c-admin-table-page](./components/c-admin-table-page.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-table-page.md) 
</td></tr><tr><td>

[c-admin-audit-log-page](./components/c-admin-audit-log-page.md)
</td>
<td> 

@[import-md "after":"MARKER:summary", "before":"MARKER:summary-end"](./components/c-admin-audit-log-page.md) 
</td></tr>
</tbody></table>

The input and display components used by these admin components can be customized per-property — see [Customizing Admin Components](/stacks/vue/admin-pages.md#customizing-admin-components) for details.
