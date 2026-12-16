import { AbstractImpl1, type AbstractModel } from "@test-targets/models.g";
import {
  AbstractImpl1ViewModel,
  AbstractModelPersonViewModel,
  type AbstractModelViewModel,
} from "@test-targets/viewmodels.g";
import type { MetadataToModelType, ValueOrFkToModelType } from "../src";

describe("types", () => {
  test("derived is assignable to base", () => {
    const _model: AbstractModel = new AbstractImpl1();
  });

  test("derived is assignable to base ViewModel prop", () => {
    const vm = new AbstractModelPersonViewModel();
    vm.abstractModel = new AbstractImpl1();
  });

  test("derived vm is assignable to base ViewModel", () => {
    const _vm: AbstractModelViewModel = new AbstractImpl1ViewModel();
  });

  test("metadata of type any maps to any", () => {
    const _a: MetadataToModelType<any> = 1;
    const _b: ValueOrFkToModelType<any> = 1;
  });
});
