import { CListFilterChips } from "..";
import { ComplexModelListViewModel } from "@test-targets/viewmodels.g";
import { flushPromises, mountApp } from "@test/util";
import { ref } from "vue";
import { filterKind, useListFilters } from "./use-list-filters";

describe("CListFilterChips with Temporal props", () => {
  test("picks the editor kind from the Temporal type", () => {
    const list = new ComplexModelListViewModel();
    const filters = useListFilters(ref(list)).filters.value;
    const kinds = Object.fromEntries(
      filters.map((f) => [f.key, filterKind(list, f)]),
    );
    expect(kinds).toMatchObject({
      dateTimeOffset: "date",
      dateTime: "date",
      systemDateOnly: "date",
      systemTimeOnly: "time",
      dateOnlyViaAttribute: "date",
    });
  });

  test("describes Temporal filters in chips", async () => {
    const list = new ComplexModelListViewModel();
    list.$params.filter = {
      dateTimeOffset: "2024-01-03",
      systemTimeOnly: "14:30",
      dateOnlyViaAttribute: "2024-01-03T10:00",
    };

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    await flushPromises();

    expect(
      wrapper
        .findAll(".c-list-filter-chips--chip")
        .map((c) => c.text().replace(/\s+/g, " ")),
    ).toEqual([
      "Date Only Via Attribute: on 1/3/2024",
      "Date Time Offset: on 1/3/2024",
      "System Time Only: 2:30:00 PM",
    ]);
  });
});
