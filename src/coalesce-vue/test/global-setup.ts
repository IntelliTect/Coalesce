// Importing @vue/test-utils will turn off the Vue devtools and productionTip warnings.
import "@vue/test-utils";

// Node 24 has no Temporal. The polyfill leaves a built-in Temporal in place.
import "temporal-polyfill/global";
