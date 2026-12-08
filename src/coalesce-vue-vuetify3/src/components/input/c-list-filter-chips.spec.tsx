import { CListFilterChips } from "..";
import { PersonListViewModel } from "@test-targets/viewmodels.g";
import { flushPromises, mount } from "@test/util";

describe("CListFilterChips", () => {
  test("shows active filters with enum display names, and removes them", async () => {
    const list = new PersonListViewModel();
    list.$params.filter = { gender: "1,2", firstName: "Bob", lastName: "" };

    const wrapper = mount(() => <CListFilterChips list={list} />);

    const chips = wrapper.findAll(".c-list-filter-chips--chip");
    expect(chips.map((c) => c.text())).toEqual([
      "First Name: Bob",
      "Gender: Male, Female",
    ]);

    await wrapper
      .find(".c-list-filter-chips--chip-firstName button")
      .trigger("click");
    expect(list.$params.filter).not.toHaveProperty("firstName");

    await flushPromises();
    expect(wrapper.find(".c-list-filter-chips--clear").exists()).toBe(false);
  });

  test("clear all removes every shown filter, and exclude leaves some out", async () => {
    const list = new PersonListViewModel();
    list.$params.filter = { gender: "1", firstName: "Bob", email: "x" };

    const wrapper = mount(() => (
      <CListFilterChips list={list} exclude={["gender"]} />
    ));

    expect(wrapper.find(".c-list-filter-chips--chip-gender").exists()).toBe(
      false,
    );
    await wrapper.find(".c-list-filter-chips--clear").trigger("click");
    expect(list.$params.filter).toEqual({ gender: "1" });
  });

  test("shows foreign key and unparsable filters without breaking", () => {
    const list = new PersonListViewModel();
    list.$params.filter = { companyId: "3,7", personId: "abc" };

    const wrapper = mount(() => <CListFilterChips list={list} />);

    expect(
      wrapper.findAll(".c-list-filter-chips--chip").map((c) => c.text()),
    ).toEqual(["Company: 3, 7", "Person Id: abc"]);
  });
});
