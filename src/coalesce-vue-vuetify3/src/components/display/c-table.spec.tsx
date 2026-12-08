import { CTable } from "..";
import { PersonListViewModel } from "@test-targets/viewmodels.g";
import { mockEndpoint, mountApp, flushPromises } from "@test/util";

describe("CTable", () => {
  beforeEach(() => {
    mockEndpoint("/Person/list", () => ({
      wasSuccessful: true,
      list: [{ personId: 1, firstName: "A very long name" }],
      page: 1,
      pageCount: 1,
      pageSize: 10,
      totalCount: 1,
    }));
  });

  test("fillHeight pins the headings and fills the loader", async () => {
    const list = new PersonListViewModel();
    await list.$load();

    const wrapper = mountApp(() => <CTable list={list} fillHeight />);
    await flushPromises();

    expect(wrapper.find(".c-table").classes()).toContain("c-table--fill");
    expect(wrapper.find(".c-loader-status--fill").exists()).toBe(true);
    expect(wrapper.find(".v-table--fixed-header").exists()).toBe(true);
  });

  test("cells are clampable", async () => {
    const list = new PersonListViewModel();
    await list.$load();

    const wrapper = mountApp(() => (
      <CTable list={list} props={["firstName"]} />
    ));
    await flushPromises();

    const table = wrapper.find(".c-table");
    expect(table.classes()).not.toContain("c-table--fill");
    expect(wrapper.find("td.prop-firstName .c-table--clamp").text()).toBe(
      "A very long name",
    );
  });

  test("editable marks input cells and read-only cells, with plain inputs", async () => {
    const list = new PersonListViewModel();
    await list.$load();

    const wrapper = mountApp(() => (
      <CTable list={list} props={["firstName", "name"]} editable />
    ));
    await flushPromises();

    const input = wrapper.find("td.prop-firstName");
    expect(input.classes()).toContain("c-table--cell-input");
    expect(input.find(".v-field--variant-plain").exists()).toBe(true);
    expect(wrapper.find("td.prop-name").classes()).toContain(
      "c-table--cell-readonly",
    );
  });

  test("renders a model-only list", async () => {
    const list = new PersonListViewModel();
    list.$modelOnlyMode = true;
    await list.$load();

    const wrapper = mountApp(() => (
      <CTable list={list} props={["firstName"]} />
    ));
    await flushPromises();

    expect(wrapper.find("td.prop-firstName").text()).toBe("A very long name");
  });
});
