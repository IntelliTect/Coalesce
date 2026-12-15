<template>
  <div class="c-list-page">
    <v-btn
      variant="outlined"
      size="x-small"
      icon
      :disabled="!list.$hasPreviousPage"
      title="Previous Page"
      @click="list.$previousPage()"
    >
      <v-icon size="small">$prev</v-icon>
    </v-btn>

    Page
    <v-text-field
      class="current-page"
      type="number"
      min="1"
      :max="list.$load.pageCount === -1 ? null : list.$load.pageCount"
      :modelValue="list.$effectivePage"
      hide-details
      density="compact"
      variant="outlined"
      aria-label="Current Page Number"
      title="Current Page Number"
      @update:model-value="list.$page = +$event"
    ></v-text-field>
    <span class="c-list-page--number text-no-wrap">{{
      list.$effectivePage.toLocaleString()
    }}</span>
    <span
      v-if="list.$load.pageCount !== -1"
      class="c-list-page--count text-no-wrap"
      >of {{ list.$load.pageCount?.toLocaleString() }}</span
    >

    <v-btn
      variant="outlined"
      size="x-small"
      icon
      :disabled="!list.$hasNextPage"
      title="Next Page"
      @click="list.$nextPage()"
    >
      <v-icon size="small">$next</v-icon>
    </v-btn>
  </div>
</template>

<script lang="ts" setup>
import { ListViewModel } from "coalesce-vue";

defineProps<{ list: ListViewModel }>();
</script>

<style lang="scss">
@use "../../variables" as *;

.c-list-page {
  display: flex;
  align-items: center;
  font-size: 16px;
  > * {
    margin: 0 0.5em;
  }
  > .c-list-page--count {
    margin-left: 0;
  }
  > .c-list-page--number {
    display: none;
  }
  @media (max-width: #{$breakpoint-sm - 0.02px}) {
    > .current-page {
      display: none;
    }
    > .c-list-page--number {
      display: inline;
    }
  }

  .current-page {
    width: 80px;

    // https://css-tricks.com/snippets/css/turn-off-number-input-spinners/
    input[type="number"] {
      appearance: textfield;
    }
    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
  }
}
</style>
