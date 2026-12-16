// Before anything that uses Temporal. It does nothing in browsers that have Temporal.
import "temporal-polyfill/global";

// The test targets generated with `"useTemporal": true`.
import "@test-targets-temporal/viewmodels.g";
import $metadata from "@test-targets-temporal/metadata.g";

import { createTestApp } from "./createTestApp";

createTestApp($metadata, "/temporal/");
