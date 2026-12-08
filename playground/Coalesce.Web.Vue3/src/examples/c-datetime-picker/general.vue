<template>
  <h1>Date Only + date-picker-props</h1>
  <v-row>
    <v-col>
      <c-datetime-picker
        :model="vm"
        for="birthDate"
        clearable
        :date-picker-props="{
          firstDayOfWeek: 3,
          viewMode: 'year',
        }"
        show-today-button
      ></c-datetime-picker>
    </v-col>
    <v-col>
      {{ vm.birthDate }}
    </v-col>
  </v-row>

  <h1>Date Only (plain left/right)</h1>
  <v-row>
    <v-col>
      <c-datetime-picker
        :model="vm"
        for="nextUpgrade"
        date-kind="date"
        clearable
        :step="15"
        color="pink"
      ></c-datetime-picker>
    </v-col>
    <v-col>
      <c-datetime-picker
        :model="vm"
        for="nextUpgrade"
        date-kind="date"
        clearable
        :step="15"
        color="pink"
      ></c-datetime-picker>
      {{ vm.nextUpgrade }}
    </v-col>
  </v-row>

  <h1>Time Only</h1>
  <v-row>
    <v-col>
      <c-datetime-picker
        :model="vm"
        for="nextUpgrade"
        date-kind="time"
        clearable
        :step="15"
        color="pink"
      ></c-datetime-picker>
    </v-col>
    <v-col>
      {{ vm.nextUpgrade }}
    </v-col>
  </v-row>

  <h1>Date + Time Only</h1>
  <v-row>
    <v-col>
      <c-datetime-picker
        :model="vm"
        for="lastBath"
        color="purple"
        show-today-button
      ></c-datetime-picker>
      <c-datetime-picker
        :model="vm"
        for="lastBath"
        label="No Today button"
        color="purple"
      ></c-datetime-picker>
    </v-col>
    <v-col>
      {{ vm.lastBath }}
    </v-col>
  </v-row>

  <h1>Vuetify icons + slots</h1>
  <v-row>
    <v-col>
      <c-datetime-picker
        :model="vm"
        for="lastBath"
        color="purple"
        prepend-inner-icon="fa fa-exclamation-circle"
      >
        <template #append-inner="{ isFocused }">
          <v-chip>append-inner (focused: {{ isFocused.value }})</v-chip>
        </template>
      </c-datetime-picker>
    </v-col>
    <v-col>
      prepend-inner-icon (prop)
      <br />
      append-inner (slot)
    </v-col>
  </v-row>
  <v-row>
    <v-col>
      <c-datetime-picker
        v-model="placeholderDate"
        date-kind="date"
        label="Custom placeholder, no icon"
        placeholder="Any date"
        persistent-placeholder
        append-inner-icon=""
      ></c-datetime-picker>
      <c-datetime-picker
        v-model="placeholderDate"
        date-kind="date"
        label="Custom icon"
        append-inner-icon="fa fa-star"
      ></c-datetime-picker>
    </v-col>
    <v-col>
      placeholder, append-inner-icon="" (props)
      <br />
      append-inner-icon (prop)
    </v-col>
  </v-row>

  <h1>Lazy</h1>
  <v-row>
    <v-col>
      <c-datetime-picker
        v-model="lazyDate"
        date-kind="date"
        label="lazy"
        clearable
        lazy
      ></c-datetime-picker>
      <c-datetime-picker
        v-model.lazy="modifierDate"
        date-kind="date"
        label="v-model.lazy"
        clearable
      ></c-datetime-picker>
      <c-datetime-picker
        v-model="eagerDate"
        date-kind="date"
        label="not lazy"
        clearable
      ></c-datetime-picker>
    </v-col>
    <v-col>
      lazy: {{ lazyDate }}
      <br />
      v-model.lazy: {{ modifierDate }}
      <br />
      not lazy: {{ eagerDate }}
    </v-col>
  </v-row>

  <h1>Native</h1>
  <v-row>
    <v-col>
      <c-datetime-picker
        :model="vm"
        for="lastBath"
        color="purple"
        native
        show-today-button
      ></c-datetime-picker>
    </v-col>
    <v-col>
      {{ vm.lastBath }}
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { PersonViewModel } from "@/viewmodels.g";

const vm = new PersonViewModel();
vm.$load(15);

const lazyDate = ref<Date | null>(new Date(2026, 5, 6));
const modifierDate = ref<Date | null>(new Date(2026, 5, 6));
const eagerDate = ref<Date | null>(new Date(2026, 5, 6));
const placeholderDate = ref<Date | null>(null);
</script>
