<template>
  <v-container>
    <h1>Native file downloads</h1>

    <v-row>
      <v-col v-for="caller in callers" :key="caller.$metadata!.name" cols="6">
        <h3>
          {{ caller.$metadata!.displayName }} ({{
            caller.$metadata!.httpMethod
          }})
        </h3>
        <c-input :model="caller" for="delaySeconds" />
        <c-input :model="caller" for="fail" />
        <v-btn
          color="primary"
          :loading="caller.isLoading"
          @click="caller.downloadWithArgs()"
        >
          Download
        </v-btn>
        <c-loader-status
          :loaders="{ 'no-initial-content no-loading-content': [caller] }"
          class="mt-2"
        >
          Download started.
        </c-loader-status>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { PersonListViewModel } from "@/viewmodels.g";

const list = new PersonListViewModel();
const callers = [list.getPeopleCsv, list.generatePeopleCsv];
callers[0].args.delaySeconds = callers[1].args.delaySeconds = 2;
</script>
