# c-admin-methods

<!-- MARKER:summary -->
    
Renders in a [Vuetify](https://vuetifyjs.com/) [v-expansion-panels](https://vuetifyjs.com/en/components/expansion-panels/) a [c-admin-method](/stacks/vue/coalesce-vue-vuetify/components/c-admin-method.md) for each method on a [ViewModel](/stacks/vue/layers/viewmodels.md) or [ListViewModel](/stacks/vue/layers/viewmodels.md).

<!-- MARKER:summary-end -->

## Examples

``` vue-html
<c-admin-methods :model="person" class="x" auto-reload-model />
```

``` vue-html
<c-admin-methods :model="person" auto-reload-model />
```

``` vue-html
<c-admin-methods :model="personList" auto-reload-model />
```

## Props

<Prop def="model: ViewModel | ListViewModel" lang="ts" />

An [ViewModel](/stacks/vue/layers/viewmodels.md) or [ListViewModel](/stacks/vue/layers/viewmodels.md) or [ServiceViewModel](/modeling/model-types/services.md#generated-code) whose methods should each render as a [c-admin-method](/stacks/vue/coalesce-vue-vuetify/components/c-admin-method.md).

<Prop def="autoReloadModel?: boolean = false" lang="ts" />

True if the `model` should have its `$load` invoked after a successful invocation of any method.

<Prop def="area?: HiddenAreas" lang="ts" />

Leaves out methods [hidden](/modeling/model-components/attributes/hidden.md) from this area.

<Prop def="methods?: 'panels' | 'menu' = 'panels'" lang="ts" />

Sets how the methods are shown. `panels` lists each one in an expansion panel inside a card. `menu` shows an Actions button whose menu lists them, and choosing one opens it in a dialog.

<Prop def="color?: string = 'primary'" lang="ts" />

Fills the card's toolbar with this [color](https://vuetifyjs.com/en/styles/colors/). `""` leaves the toolbar uncolored.

<Prop def="variant?: 'elevated' | 'outlined' | 'tonal' | 'flat' = 'outlined'" lang="ts" />

Sets how the card around the content looks. `elevated` gives it a shadow, `outlined` a border, `tonal` a tinted background, and `flat` none of these.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

Sets how much room the card's toolbar and the methods' fields take. `compact` makes the toolbar shorter and the fields tighter.
