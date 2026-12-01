import { createCoalesceVuetify } from "coalesce-vue-vuetify3";
import { enableAutoUnmount, mount } from "@vue/test-utils";

import { createVuetify } from "vuetify";
import $metadata from "@/metadata.g";
import router from "@/router";

// Automatically teardown components after each test. Especially necessary
// with Vuetify, which will attach dialogs and such to document.body.
enableAutoUnmount(afterEach);

const vuetify = createVuetify({});
const coalesceVuetify = createCoalesceVuetify({
  metadata: $metadata,
});

const mountComponent: typeof mount = (component, options) => {
  return mount(component, {
    ...options,
    attachTo: document.body,
    global: {
      plugins: [vuetify, coalesceVuetify, router],
    },
  });
};

export { nextTick } from "vue";
export { flushPromises } from "@vue/test-utils";
export { mockEndpoint } from "coalesce-vue/lib/test-utils";
export { mountComponent as mount };
