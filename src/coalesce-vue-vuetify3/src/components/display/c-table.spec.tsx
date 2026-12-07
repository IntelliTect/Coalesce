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

  test("headerStyle, lines and fill add their classes", async () => {
    const list = new PersonListViewModel();
    await list.$load();

    const wrapper = mountApp(() => (
      <CTable list={list} headerStyle="caps" lines="zebra" fill />
    ));
    await flushPromises();

    const table = wrapper.find(".c-table");
    expect(table.classes()).toEqual(
      expect.arrayContaining([
        "c-table--header-caps",
        "c-table--lines-zebra",
        "c-table--fill",
      ]),
    );
    expect(wrapper.find(".c-loader-status--fill").exists()).toBe(true);
    expect(wrapper.find(".v-table--fixed-header").exists()).toBe(true);
  });

  test("defaults add no style classes, and cells are clampable", async () => {
    const list = new PersonListViewModel();
    await list.$load();

    const wrapper = mountApp(() => (
      <CTable list={list} props={["firstName"]} />
    ));
    await flushPromises();

    const table = wrapper.find(".c-table");
    expect(table.classes()).not.toContain("c-table--header-plain");
    expect(table.classes()).not.toContain("c-table--fill");
    expect(wrapper.find("td.prop-firstName .c-table--clamp").text()).toBe(
      "A very long name",
    );
  });
});
