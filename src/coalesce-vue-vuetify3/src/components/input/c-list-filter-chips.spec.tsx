import { CListFilterChips } from "..";
import { PersonListViewModel } from "@test-targets/viewmodels.g";
import { delay, flushPromises, mountApp } from "@test/util";
import type { VueWrapper } from "@vue/test-utils";

const chipTexts = (wrapper: VueWrapper) =>
  wrapper
    .findAll(".c-list-filter-chips--chip")
    .map((c) => c.text().replace(/\s+/g, " "));

describe("CListFilterChips", () => {
  test("describes each active filter", async () => {
    const list = new PersonListViewModel();
    list.$params.filter = {
      gender: "1,2",
      firstName: "Bo*",
      lastName: "",
      email: "null",
      companyId: "3,7",
      personId: "abc",
    };

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    await flushPromises();

    expect(chipTexts(wrapper)).toEqual([
      "Company is 3 or 7",
      "Email is empty",
      "First Name starts with “Bo”",
      "Gender is Male or Female",
      "Person Id is abc",
    ]);
  });

  test("removes one filter, or clears them all", async () => {
    const list = new PersonListViewModel();
    list.$params.filter = { gender: "1", firstName: "Bob", email: "x" };

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    await wrapper
      .find(".c-list-filter-chips--chip-firstName .v-chip__close")
      .trigger("click");
    expect(list.$params.filter).not.toHaveProperty("firstName");

    await wrapper.find(".c-list-filter-chips--clear").trigger("click");
    expect(list.$params.filter).toEqual({});
  });

  test("pinned filters show without a value", async () => {
    const list = new PersonListViewModel();

    const wrapper = mountApp(() => (
      <CListFilterChips list={list} pinned={["gender"]} />
    ));

    const chip = wrapper.find(".c-list-filter-chips--chip-gender");
    expect(chip.classes()).toContain("c-list-filter-chips--chip-unset");
    expect(chip.text()).toBe("Gender");
  });

  test("adds a filter through its editor", async () => {
    const list = new PersonListViewModel();

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    await wrapper.find(".c-list-filter-add").trigger("click");
    await delay(1);
    document
      .querySelector<HTMLElement>(".c-list-filter-add--firstName")!
      .click();
    await delay(1);
    await flushPromises();

    const editor = document.querySelector(".c-list-filter-chips--editor")!;
    [...editor.querySelectorAll<HTMLElement>("button")]
      .find((b) => b.textContent!.trim() == "Starts with")!
      .click();
    const input = editor.querySelector("input")!;
    input.value = "Ann";
    input.dispatchEvent(new Event("input"));
    await flushPromises();

    expect(list.$params.filter).toEqual({ firstName: "Ann*" });
    expect(chipTexts(wrapper)).toEqual(["First Name starts with “Ann”"]);
  });
});
