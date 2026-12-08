# c-list-filter-chips

<!-- MARKER:summary -->

A filter bar for a [ListViewModel](/stacks/vue/layers/viewmodels.md): each active filter is a chip that opens an editor, with a button to add a filter and one to clear them all.

<!-- MARKER:summary-end -->

Each chip shows its filter in words, such as "First Name: starts with “An”", "Gender: Male or Female", or "Reported By: Jane Doe". The editor fits the property's type:

| Type | Editor |
|-|-|
| Text | Is, starts with, or is empty (null or blank) |
| Boolean | Yes, no, or empty |
| Enum | Any of several values, or empty |
| Number | Any of several values, or empty |
| Date | One day, or empty |
| Key or related record | Any of several records, picked by name, or empty |
| Collection | Has all of several values |

[c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md) shows it under its toolbar.

## Examples

``` vue-html
<c-list-filter-chips :list="personList" />
<c-list-filter-chips :list="personList" :pinned="['gender', 'isActive']" />
```

## Props

<Prop def="list: ListViewModel" lang="ts" />

The [ListViewModel](/stacks/vue/layers/viewmodels.md) whose filters to show and edit.

<Prop def="pinned?: string[]" lang="ts" />

Names of filters to always show as chips, ready to set, even when they have no value.

<Prop def="addButton?: boolean = true" lang="ts" />

Show a button to add a filter. Without it, nothing shows until a filter is set or pinned. [c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md) turns it off and puts the button in its toolbar instead.
