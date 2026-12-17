import { CSelect } from "..";
import { flushPromises, mockEndpoint, mountApp, openMenu } from "@test/util";

describe("CSelect with a Temporal key", () => {
  test("matches a key to a loaded item by value, not by instance", async () => {
    mockEndpoint("/DateOnlyPk/list", () => ({
      wasSuccessful: true,
      list: [
        { dateOnlyPkId: "2024-01-03", name: "Third" },
        { dateOnlyPkId: "2024-01-04", name: "Fourth" },
      ],
      page: 1,
      pageCount: 1,
      pageSize: 10,
      totalCount: 2,
    }));
    const get = mockEndpoint(
      "/DateOnlyPk/get",
      vitest.fn(() => ({ wasSuccessful: true, object: null })),
    );

    const wrapper = mountApp(() => (
      <CSelect
        for="DateOnlyPk"
        keyValue={Temporal.PlainDate.from("2024-01-04")}
        preselectFirst={false}
      />
    ));
    await flushPromises();

    expect(wrapper.find(".v-select__selection").text()).toBe("Fourth");
    expect(get).not.toHaveBeenCalled();
  });
  test("multiple: emits Temporal keys", async () => {
    mockEndpoint("/DateOnlyPk/list", () => ({
      wasSuccessful: true,
      list: [{ dateOnlyPkId: "2024-01-03", name: "Third" }],
      page: 1,
      pageCount: 1,
      pageSize: 10,
      totalCount: 1,
    }));
    const onKeys = vitest.fn();

    const wrapper = mountApp(() => (
      <CSelect for="DateOnlyPk" multiple onUpdate:keyValue={onKeys} />
    ));
    const overlay = await openMenu(wrapper);
    await overlay.find(".v-list-item").trigger("click");

    const keys = onKeys.mock.calls[0][0];
    expect(keys[0]).toBeInstanceOf(Temporal.PlainDate);
    expect(keys[0].toString()).toBe("2024-01-03");
  });
});
