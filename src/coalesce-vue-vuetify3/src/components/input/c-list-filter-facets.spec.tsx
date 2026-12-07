import { CListFilterFacets } from "..";
import { PersonListViewModel } from "@test-targets/viewmodels.g";
import { flushPromises, mount } from "@test/util";

describe("CListFilterFacets", () => {
  async function pick(wrapper: any, facet: string, option: string) {
    await wrapper
      .find(".c-list-filter-facets--button-" + facet)
      .trigger("click");
    await flushPromises();
    const menus = document.querySelectorAll(".v-overlay__content");
    const item = [
      ...menus[menus.length - 1].querySelectorAll<HTMLElement>(".v-list-item"),
    ].find((i) => i.textContent?.trim() == option)!;
    item.click();
    await flushPromises();
  }

  test("offers enum properties, selecting several values as a CSV filter", async () => {
    const list = new PersonListViewModel();
    const wrapper = mount(() => <CListFilterFacets list={list} />, {
      attachTo: document.body,
    });

    expect(
      wrapper.findAll(".c-list-filter-facets--button").map((b) => b.text()),
    ).toEqual(["Gender", "Title"]);

    await pick(wrapper, "gender", "Male");
    await pick(wrapper, "gender", "Female");
    expect(list.$params.filter?.gender).toBe("1,2");

    await pick(wrapper, "gender", "Male");
    expect(list.$params.filter?.gender).toBe("2");

    await pick(wrapper, "gender", "Female");
    expect(list.$params.filter).not.toHaveProperty("gender");
  });

  test("props limits which properties are offered", () => {
    const list = new PersonListViewModel();
    const wrapper = mount(() => (
      <CListFilterFacets list={list} props={["title"]} />
    ));

    expect(
      wrapper.findAll(".c-list-filter-facets--button").map((b) => b.text()),
    ).toEqual(["Title"]);
  });
});
