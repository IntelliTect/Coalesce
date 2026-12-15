# c-admin-audit-log-page

<!-- MARKER:summary -->
    
A full-featured page for interacting with Coalesce's [Audit Logging](/topics/audit-logging.md). Presents a view similar to [c-admin-table-page](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-page.md) with content optimized for viewing audit log records. Designed to be routed to directly with [vue-router](https://router.vuejs.org/).

<!-- MARKER:summary-end -->

Long property values show two lines. A Show more link opens the full old and new values side by side.

## Examples

``` ts
import { CAdminAuditLogPage } from 'coalesce-vue-vuetify3';
const router = new Router({
  // ...
  routes: [
    // ... other routes
    {
      path: '/admin/audit-logs',
      component: CAdminAuditLogPage,
      props: {
        type: 'AuditLog'
      }
    },
  ]
})
```

## Props

<Prop def="type: string" lang="ts" />

The PascalCase name of your `IAuditLog` implementation.

<Prop def="list?: ListViewModel" lang="ts" />

An optional [ListViewModel](/stacks/vue/layers/viewmodels.md) that will be used if provided instead of the one the component will create automatically from the provided `type` prop.

<Prop def="color?: string = 'primary'" lang="ts" />

A Vuetify color name to be applied to the toolbar at the top of the page.

<Prop def="userProp?: string" lang="ts" />

The name of a specific property to use for user identification in the audit logs. When provided, this property will be used for the user filter and display instead of the automatic detection which looks for properties containing "user", "createdBy", or "changedBy" in their names. User filtering is only enabled if the property is a reference navigation property.


<Prop def="variant?: 'elevated' | 'outlined' | 'tonal' | 'flat' = 'outlined'" lang="ts" />

Sets how the card around the content looks. `elevated` gives it a shadow, `outlined` a border, `tonal` a tinted background, and `flat` none of these.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

Sets how much room the toolbar and the log's rows take. `compact` makes both tighter.

<Prop def="titlePlacement?: 'toolbar' | 'page' | 'none' = 'toolbar'" lang="ts" />

Sets where the page's title shows. `toolbar` puts it at the start of the card's toolbar. `page` moves it to a header above the card, and `none` leaves it out. The toolbar's buttons and filters stay in the toolbar either way.

<Prop def="fillHeight?: boolean = false" lang="ts" />

Fill the window below the app bar. Entries scroll inside, under pinned column headings. When the page creates its own list, it shows 25 entries per page unless the URL sets `pageSize`.

See [Appearance and Layout](/stacks/vue/admin-pages.md#appearance-and-layout) for the values and how to set them app-wide.

## Slots

<Prop def="row-detail: { item: AuditLogViewModel }" lang="ts" />

A slot that can be used to replace the entire content of the Detail column on the page.

<Prop def="row-detail-append: { item: AuditLogViewModel }" lang="ts" />

A slot that can be used to append additional content to the Detail column on the page.