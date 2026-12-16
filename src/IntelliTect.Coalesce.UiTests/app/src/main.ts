// viewmodels.g has side effects: it populates the global ViewModel and ListViewModel lookups.
import "@test-targets/viewmodels.g";
import $metadata from "@test-targets/metadata.g";

import { createTestApp } from "./createTestApp";

createTestApp($metadata);
