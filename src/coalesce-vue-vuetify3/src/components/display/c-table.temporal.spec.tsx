import { CTable } from "..";
import { ComplexModelListViewModel } from "@test-targets/viewmodels.g";
import { flushPromises, mockEndpoint, mountApp } from "@test/util";

describe("CTable with Temporal props", () => {
  test("marks Temporal cells with their date kind", async () => {
    mockEndpoint("/ComplexModel/list", () => ({
      wasSuccessful: true,
      list: [
        {
          complexModelId: 1,
          dateTimeOffset: "2024-01-03T08:20:00Z",
          systemTimeOnly: "14:30:00",
          dateOnlyViaAttribute: "2024-01-03T00:00:00",
        },
      ],
      page: 1,
      pageCount: 1,
      pageSize: 10,
      totalCount: 1,
    }));
    const list = new ComplexModelListViewModel();
    await list.$load();

    const wrapper = mountApp(() => (
      <CTable
        list={list}
        props={["dateTimeOffset", "systemTimeOnly", "dateOnlyViaAttribute"]}
      />
    ));
    await flushPromises();

    const cell = (name: string) => wrapper.find(`td.prop-${name}`);
    expect(cell("dateTimeOffset").classes()).toEqual(
      expect.arrayContaining([
        "c-table--type-instant",
        "c-table--date-datetime",
      ]),
    );
    expect(cell("systemTimeOnly").classes()).toContain("c-table--date-time");
    expect(cell("dateOnlyViaAttribute").classes()).toContain(
      "c-table--date-date",
    );
    expect(cell("systemTimeOnly").text()).toBe("2:30:00 PM");
    expect(cell("dateOnlyViaAttribute").text()).toBe("1/3/2024");
  });
});
