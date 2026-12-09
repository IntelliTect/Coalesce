import { CAdminMethods } from "..";
import { flushPromises, mount } from "@test/util";
import {
  PersonViewModel,
  PersonListViewModel,
  WeatherServiceViewModel,
} from "@test-targets/viewmodels.g";

describe("CAdminMethods", () => {
  test("types", () => {
    const vm = new PersonViewModel();
    const listVm = new PersonListViewModel();
    const serviceVm = new WeatherServiceViewModel();

    const rename = vm.$metadata.methods.rename;

    () => <CAdminMethods model={vm} />;
    () => <CAdminMethods model={listVm} />;
    () => <CAdminMethods model={serviceVm} />;

    // @ts-expect-error not a model
    () => <CAdminMethods model={rename} />;
  });

  test("menu layout lists methods and opens one in a dialog", async () => {
    const listVm = new PersonListViewModel();
    const wrapper = mount(() => (
      <CAdminMethods model={listVm} methods="menu" />
    ));

    expect(wrapper.find(".c-admin-methods--toolbar").exists()).toBe(false);
    await wrapper.find(".c-admin-methods--menu-button").trigger("click");
    await flushPromises();

    const item = document.querySelector<HTMLElement>(
      ".c-admin-methods--menu .method-add",
    )!;
    expect(item).toBeTruthy();
    item.click();
    await flushPromises();

    const dialog = document.querySelector(".c-admin-methods--dialog");
    expect(dialog?.textContent).toContain("Add");
    expect(dialog?.querySelector(".param-numberOne")).toBeTruthy();
  });
});
