import { mount } from "@test/util";
import { CDisplay } from "..";
import { ComplexModelViewModel } from "@test-targets/viewmodels.g";
import { setDefaultTimeZone } from "coalesce-vue";

afterEach(() => setDefaultTimeZone(null));

describe("CDisplay with Temporal values", () => {
  test("displays a bare Temporal value", () => {
    const wrapper = mount(() => (
      <CDisplay modelValue={Temporal.PlainDate.from("2024-01-03")} />
    ));
    expect(wrapper.text()).toBe("1/3/2024");
  });

  test.each([
    ["systemDateOnly", Temporal.PlainDate.from("2024-01-03"), "1/3/2024"],
    ["systemTimeOnly", Temporal.PlainTime.from("14:05:09"), "2:05:09 PM"],
    [
      "dateOnlyViaAttribute",
      Temporal.PlainDateTime.from("2024-01-03T14:05"),
      "1/3/2024",
    ],
  ] as const)("displays %s on a ViewModel", (prop, value, expected) => {
    const vm = new ComplexModelViewModel({ [prop]: value });
    const wrapper = mount(() => <CDisplay model={vm} for={prop} />);
    expect(wrapper.text()).toBe(expected);
  });

  test("displays an instant in the default time zone", () => {
    setDefaultTimeZone("Asia/Tokyo");
    const vm = new ComplexModelViewModel({
      dateTimeOffset: Temporal.Instant.from("2024-01-03T05:05:09Z"),
    });
    const wrapper = mount(() => <CDisplay model={vm} for="dateTimeOffset" />);
    expect(wrapper.text()).toBe("1/3/2024 2:05:09 PM");
  });

  test("displays distance", () => {
    const vm = new ComplexModelViewModel({
      dateTimeOffset: Temporal.Now.instant().subtract({ hours: 3 }),
    });
    const wrapper = mount(() => (
      <CDisplay model={vm} for="dateTimeOffset" format={{ distance: true }} />
    ));
    expect(wrapper.text()).toBe("about 3 hours ago");
  });
});
