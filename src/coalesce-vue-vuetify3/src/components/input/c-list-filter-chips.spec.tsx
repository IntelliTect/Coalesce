import { CListFilterChips } from "..";
import { PersonListViewModel } from "@test-targets/viewmodels.g";
import { delay, flushPromises, mountApp } from "@test/util";
import { useFilterBarState } from "./use-list-filters";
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
      "Company: 3 or 7",
      "Email: empty",
      "First Name: starts with “Bo”",
      "Gender: Male or Female",
      "Person Id: abc",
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
    expect(chipTexts(wrapper)).toEqual(["First Name: starts with “Ann”"]);
  });

  test("a null filter value reads as empty", async () => {
    const list = new PersonListViewModel();
    list.$params.filter = { gender: null };

    const wrapper = mountApp(() => <CListFilterChips list={list} />);

    expect(chipTexts(wrapper)).toEqual(["Gender: empty"]);
  });

  test("a null filter value opens its editor on Is empty", async () => {
    const list = new PersonListViewModel();
    list.$params.filter = { gender: null };

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    await wrapper.find(".c-list-filter-chips--chip-gender").trigger("click");
    await delay(1);
    await flushPromises();

    const active = document.querySelector(
      ".c-list-filter-chips--editor .v-btn--active",
    );
    expect(active?.textContent?.trim()).toBe("Is empty");
  });

  test("text filters offer Is, Starts with and Is empty", async () => {
    const list = new PersonListViewModel();
    list.$params.filter = { firstName: "Ann" };

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    await wrapper.find(".c-list-filter-chips--chip-firstName").trigger("click");
    await delay(1);
    await flushPromises();

    const options = [
      ...document.querySelectorAll(
        ".c-list-filter-chips--editor .v-btn-toggle .v-btn",
      ),
    ].map((b) => b.textContent!.trim());
    expect(options).toEqual(["Is", "Starts with", "Is empty"]);
  });

  test("Done on a new filter with no value removes its chip", async () => {
    const list = new PersonListViewModel();
    const bar = useFilterBarState(list);
    bar.pendingKey = "firstName";
    bar.openKey = "firstName";

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    await delay(1);
    await flushPromises();
    expect(wrapper.find(".c-list-filter-chips--chip-firstName").exists()).toBe(
      true,
    );

    [
      ...document.querySelectorAll<HTMLElement>(
        ".c-list-filter-chips--editor button",
      ),
    ]
      .find((b) => b.textContent!.trim() == "Done")!
      .click();
    await flushPromises();

    expect(bar.pendingKey).toBeNull();
    expect(wrapper.find(".c-list-filter-chips--chip-firstName").exists()).toBe(
      false,
    );
  });

  test("lists applied filters in the Filter menu, and opens their editor", async () => {
    const list = new PersonListViewModel();
    list.$params.filter = { lastName: "Bo" };

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    expect(wrapper.find(".c-list-filter-add").text()).toContain("1");
    await wrapper.find(".c-list-filter-add").trigger("click");
    await delay(1);

    const item = document.querySelector<HTMLElement>(
      ".c-list-filter-add--lastName",
    )!;
    expect(
      item.querySelector(".c-list-filter-add--applied")!.classList,
    ).not.toContain("c-list-filter-add--applied-hidden");
    expect(
      document.querySelector(
        ".c-list-filter-add--firstName .c-list-filter-add--applied",
      )!.classList,
    ).toContain("c-list-filter-add--applied-hidden");

    item.click();
    await delay(1);
    await flushPromises();

    expect(
      document.querySelector(".c-list-filter-chips--editor-title")?.textContent,
    ).toBe("Last Name");
    expect(list.$params.filter).toEqual({ lastName: "Bo" });
  });

  test("adds a filter from the keyboard", async () => {
    const list = new PersonListViewModel();

    const wrapper = mountApp(() => <CListFilterChips list={list} />);
    await wrapper.find(".c-list-filter-add").trigger("click");
    await delay(1);

    const input = document.querySelector<HTMLInputElement>(
      ".c-list-filter-add--menu input",
    )!;
    input.value = "first";
    input.dispatchEvent(new Event("input"));
    await flushPromises();
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    await delay(1);
    await flushPromises();

    expect(
      document.querySelector(".c-list-filter-chips--editor-title")?.textContent,
    ).toBe("First Name");
  });
});
