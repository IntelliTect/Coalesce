# c-admin-editor-page

<!-- MARKER:summary -->
    
A page for a creating/editing single [ViewModel](/stacks/vue/layers/viewmodels.md) instance. Provides a [c-admin-editor](/stacks/vue/coalesce-vue-vuetify/components/c-admin-editor.md) and a [c-admin-methods](/stacks/vue/coalesce-vue-vuetify/components/c-admin-methods.md) for the instance. Designed to be routed to directly with [vue-router](https://router.vuejs.org/).

<!-- MARKER:summary-end -->

Check out [Admin Pages](/stacks/vue/admin-pages.md) for a full overview of the admin pages in Coalesce.

## Examples

``` ts
import { CAdminEditorPage } from 'coalesce-vue-vuetify3';

const router = new Router({
  // ...
  routes: [
    // ... other routes
    {
      path: '/admin/:type/edit/:id?',
      name: 'coalesce-admin-item',
      component: CAdminEditorPage,
      props: true,
    },
  ]
})
```

## Props

<Prop def="type: string" lang="ts" />

The PascalCase name of the type to be created/edited.

<Prop def="id?: number | string" lang="ts" />

The primary key of the item being edited. If null or not provided, the page will be creating a new instance of the provided `type` instead.

<Prop def="autoSave?: 'auto' | boolean = 'auto'" lang="ts" />

Controls whether auto-save is used for the item. If `auto` (the default), auto-saves are used as long as the type has no [init-only properties](/modeling/model-components/properties.md#init-only-properties).

<Prop def="color?: string = 'primary'" lang="ts" />

Fills the toolbar with this [color](https://vuetifyjs.com/en/styles/colors/). `""` leaves the toolbar uncolored.

<Prop def="variant?: 'elevated' | 'outlined' | 'tonal' | 'flat' = 'outlined'" lang="ts" />

Sets how the card around the content looks. `elevated` gives it a shadow, `outlined` a border, `tonal` a tinted background, and `flat` none of these.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

Sets how much room the toolbars and the fields take. `compact` makes the editor's and the methods' toolbars shorter and their fields tighter.

<Prop def="titlePlacement?: 'toolbar' | 'page' | 'none' = 'toolbar'" lang="ts" />

Sets where the record's title and the editor's buttons go. `toolbar`, the default, puts them all in the editor's toolbar. `page` replaces the toolbar with a header above the editor: a breadcrumb to the list, the record's name and the type's description, then the toolbar actions, the Actions menu (when `methods` is `menu`), and Save, Delete and Reload. `none` keeps the toolbar and its buttons without the title.

<Prop def="methods?: 'panels' | 'menu' = 'panels'" lang="ts" />

Shows the model's instance methods in a [c-admin-methods](/stacks/vue/coalesce-vue-vuetify/components/c-admin-methods.md) card of expansion panels below the editor (`panels`), or in an Actions menu with the other actions (`menu`).

See [Appearance and Layout](/stacks/vue/admin-pages.md#appearance-and-layout) for the values and how to set them app-wide.

## Slots

<Prop def="#title: { model: ViewModel }" lang="ts" />

Replaces the record's name in the page header (`titlePlacement="page"`).

<Prop def="#description: { metadata: ModelType }" lang="ts" />

Replaces the type's description.

<Prop def="#page-header: { model: ViewModel }" lang="ts" />

Renders above the editor, in place of the `editorPageHeader` [extension](/stacks/vue/admin-pages.md#extending-admin-pages).

<Prop def="#append: { model: ViewModel }" lang="ts" />

Renders after the editor and methods.

<Prop def="#toolbar-actions, #editor-actions" lang="ts" />

The page passes these slots on to [c-admin-editor](/stacks/vue/coalesce-vue-vuetify/components/c-admin-editor.md).

## Exposed

The page exposes `pageTitle`, `metadata`, `viewModel`, `isCreate`, `hasInstanceMethods`, `listRoute` (the admin list route for the type, or `undefined` if the app hasn't registered one), and `recordDisplayName`.
