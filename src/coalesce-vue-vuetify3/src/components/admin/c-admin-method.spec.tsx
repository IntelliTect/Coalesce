import { CAdminMethod } from "..";
import $metadata from "@test-targets/metadata.g";
import {
  ComplexModelViewModel,
  PersonViewModel,
  PersonListViewModel,
  WeatherServiceViewModel,
} from "@test-targets/viewmodels.g";
import { defineComponent, h, nextTick } from "vue";
import { mockEndpoint, mount, mountWithCoalesceOptions } from "@test/util";

describe("CAdminMethod", () => {
  mockEndpoint("/Person/rename", () => ({
    wasSuccessful: true,
    object: { personId: 1, firstName: "A", lastName: "B" },
  }));

  test("types", () => {
    const vm = new PersonViewModel();
    const listVm = new PersonListViewModel();
    const serviceVm = new WeatherServiceViewModel();

    const rename = vm.$metadata.methods.rename;
    const getUser = listVm.$metadata.methods.getUser;
    const getWeather = serviceVm.$metadata.methods.getWeather;

    () => <CAdminMethod model={vm} for="rename" />;
    () => <CAdminMethod model={vm} for={rename} />;
    //@ts-expect-error method doesn't exist
    () => <CAdminMethod model={vm} for="invalid" />;
    //@ts-expect-error method from wrong type
    () => <CAdminMethod model={vm} for={getWeather} />;

    () => <CAdminMethod model={listVm} for="getUser" />;
    () => <CAdminMethod model={listVm} for={getUser} />;
    //@ts-expect-error method doesn't exist
    () => <CAdminMethod model={listVm} for="invalid" />;
    //@ts-expect-error method from wrong type
    () => <CAdminMethod model={listVm} for={getWeather} />;

    () => <CAdminMethod model={serviceVm} for="getWeather" />;
    () => <CAdminMethod model={serviceVm} for={getWeather} />;
    //@ts-expect-error method doesn't exist
    () => <CAdminMethod model={serviceVm} for="invalid" />;
    //@ts-expect-error method from wrong type
    () => <CAdminMethod model={serviceVm} for={rename} />;
  });

  test("renders a value result", async () => {
    mockEndpoint("/Person/add", () => ({ wasSuccessful: true, object: 4 }));
    const listVm = new PersonListViewModel();

    const wrapper = mount(() => <CAdminMethod model={listVm} for="add" />);

    listVm.add.args.numberOne = 1;
    listVm.add.args.numberTwo = 3;
    await listVm.add.invokeWithArgs();
    await nextTick();

    const result = wrapper.find(".c-method--result-value");
    expect(result.element.tagName).toBe("PRE");
    expect(result.text()).toBe("4");
  });

  test("renders a collection result one item per line", async () => {
    mockEndpoint("/Person/namesStartingWith", () => ({
      wasSuccessful: true,
      object: ["Ann", "Andy"],
    }));
    const listVm = new PersonListViewModel();

    const wrapper = mount(() => (
      <CAdminMethod model={listVm} for="namesStartingWith" />
    ));

    await listVm.namesStartingWith.invokeWithArgs({ characters: "An" });
    await nextTick();

    expect(wrapper.find(".c-method--result-value").element.textContent).toBe(
      "Ann\nAndy",
    );
  });

  test("renders a collection of records as a table linking to each record", async () => {
    mockEndpoint("/ComplexModel/returnsListResult", () => ({
      wasSuccessful: true,
      list: [
        { complexModelId: 1, name: "One" },
        { complexModelId: 2, name: "Two" },
      ],
    }));
    const vm = new ComplexModelViewModel({ complexModelId: 5 });

    const wrapper = mount(() => (
      <CAdminMethod model={vm} for="returnsListResult" />
    ));
    await vm.returnsListResult.invokeWithArgs();
    await nextTick();

    const table = wrapper.find(".c-method--result-table");
    expect(table.findAll("tbody tr")).toHaveLength(2);
    expect(table.find("td.prop-name").text()).toBe("One");
    expect(table.find("tbody tr a").attributes("href")).toBe(
      "/admin/ComplexModel/item/1",
    );
    expect(wrapper.find(".c-method--result-count").text()).toBe("2 items");
  });

  test("renders a single record as label and value rows", async () => {
    const vm = new PersonViewModel({ personId: 1 });

    const wrapper = mount(() => <CAdminMethod model={vm} for="rename" />);
    vm.rename.args.name = "A";
    await vm.rename.invokeWithArgs();
    await nextTick();

    const row = wrapper.find(".c-method--result-record .prop-firstName");
    expect(row.find(".c-admin-form--label").text()).toBe("First Name");
    expect(row.find(".c-admin-form--value").text()).toBe("A");
  });

  test("a record result shows its value collections", async () => {
    mockEndpoint("/ComplexModel/methodWithManyParams", () => ({
      wasSuccessful: true,
      object: { valueArray: [1, 2] },
    }));
    // A parameter's record picker loads these.
    mockEndpoint("/Test/list", () => ({ wasSuccessful: true, list: [] }));
    const vm = new ComplexModelViewModel({ complexModelId: 5 });

    const wrapper = mount(() => (
      <CAdminMethod model={vm} for="methodWithManyParams" />
    ));
    await vm.methodWithManyParams.invokeWithArgs();
    await nextTick();

    const row = wrapper.find(".c-method--result-record .prop-valueArray");
    expect(row.exists()).toBe(true);
    expect(row.find(".c-admin-form--value").text()).toContain("1");
  });

  test("renders registered admin input/display overrides for params and return", async () => {
    const vm = new PersonViewModel();

    const CustomInput = defineComponent({
      name: "CustomMethodInput",
      setup(_, { slots }) {
        return () =>
          h("div", { class: "custom-method-input" }, slots.default?.());
      },
    });

    const CustomDisplay = defineComponent({
      name: "CustomMethodDisplay",
      setup() {
        return () => h("div", { class: "custom-method-display" }, "custom");
      },
    });

    const wrapper = mountWithCoalesceOptions(
      () => <CAdminMethod model={vm} for="rename" />,
      undefined,
      {
        adminOverrides: [
          [
            $metadata.types.Person.methods.rename.params.name,
            { input: CustomInput },
          ],
          [
            $metadata.types.Person.methods.rename.return,
            { display: CustomDisplay },
          ],
        ],
      },
    );

    expect(wrapper.find(".custom-method-input").exists()).toBeTruthy();
    vm.rename.args.name = "A";
    await vm.rename.invokeWithArgs();
    await nextTick();
    expect(wrapper.find(".custom-method-display").exists()).toBeTruthy();
  });
});
