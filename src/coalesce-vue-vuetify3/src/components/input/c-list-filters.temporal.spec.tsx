import {
  ComplexModelListViewModel,
  DateOnlyPkListViewModel,
  DateTimeOffsetPkListViewModel,
} from "@test-targets/viewmodels.g";
import { ListViewModel } from "coalesce-vue";
import { ref } from "vue";
import { useListFilters } from "./use-list-filters";

function filtersFor(list: ListViewModel, filter: Record<string, string> = {}) {
  list.$params.filter = filter;
  return useListFilters(ref(list)).filters.value;
}

describe("useListFilters with Temporal props", () => {
  test("offers Temporal props as filters", () => {
    const filters = filtersFor(new ComplexModelListViewModel(), {
      dateTimeOffset: "2024-01-03",
      systemTimeOnly: "08:30",
      dateOnlyViaAttribute: "2024-01-03",
    });
    expect(filters.filter((f) => f.isActive).map((f) => f.key)).toEqual([
      "dateOnlyViaAttribute",
      "dateTimeOffset",
      "systemTimeOnly",
    ]);
  });

  test("doesn't offer TimeSpan props, which the server can't filter", () => {
    const filters = filtersFor(new ComplexModelListViewModel());
    expect(filters.map((f) => f.key)).not.toContain("duration");
  });

  test("allows multiple values only for PlainDate keys", () => {
    const key = (list: ListViewModel, name: string) =>
      filtersFor(list).find((f) => f.key == name)!;

    expect(
      key(new DateOnlyPkListViewModel(), "dateOnlyPkId").selectForMultiple,
    ).toBe(true);
    expect(
      key(new DateTimeOffsetPkListViewModel(), "dateTimeOffsetPkId")
        .selectForMultiple,
    ).toBe(false);
  });
});
