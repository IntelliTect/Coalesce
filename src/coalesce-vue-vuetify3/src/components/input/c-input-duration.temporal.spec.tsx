import { delay, mount } from "@test/util";
import { CDisplay, CInput, CSelectValues } from "..";
import * as $metadata from "@test-targets/metadata.g";
import { ref } from "vue";
import { ComplexModelViewModel } from "@test-targets/viewmodels.g";

describe("TimeSpan as Temporal.Duration", () => {
  test("c-input shows the duration and sets it when the field changes", async () => {
    const vm = new ComplexModelViewModel({
      duration: Temporal.Duration.from("PT1H30M"),
    });
    const wrapper = mount(() => <CInput model={vm} for="duration" />);
    // Otherwise Vuetify's validation on mount finishes after the one from typing and replaces its result.
    await delay(1);
    const input = wrapper.find("input");
    expect(input.element.value).toBe("01:30:00");

    await input.setValue("1.02:15");
    await input.trigger("change");
    await delay(1);
    expect(vm.duration?.toString()).toBe("PT26H15M");
    expect(input.element.value).toBe("1.02:15:00");

    await input.setValue("");
    await input.trigger("change");
    await delay(1);
    expect(vm.duration).toBeNull();
  });

  test("c-input keeps invalid text and shows an error", async () => {
    const vm = new ComplexModelViewModel({
      duration: Temporal.Duration.from("PT1H"),
    });
    const wrapper = mount(() => <CInput model={vm} for="duration" />);
    await delay(1);
    const input = wrapper.find("input");

    await input.setValue("1h 30m");
    await input.trigger("change");
    await delay(1);
    expect(vm.duration?.toString()).toBe("PT1H");
    expect(input.element.value).toBe("1h 30m");
    expect(wrapper.text()).toContain("Invalid duration.");
  });

  test("c-input checks the metadata rules against the parsed duration", async () => {
    const vm = new ComplexModelViewModel();
    const wrapper = mount(() => <CInput model={vm} for="duration" />);
    await delay(1);
    const input = wrapper.find("input");

    await input.setValue("00:00");
    await input.trigger("change");
    await delay(1);
    expect(wrapper.text()).toContain("Duration must be more than 00:00:00.");

    await input.setValue("1.00:00:01");
    await input.trigger("change");
    await delay(1);
    expect(wrapper.text()).toContain(
      "Duration may not be more than 1.00:00:00.",
    );

    await input.setValue("1.00:00");
    await input.trigger("change");
    await delay(1);
    expect(wrapper.text()).not.toContain("Duration may not");
    expect(vm.duration?.toString()).toBe("PT24H");
  });

  test("c-input checks a required TimeSpan parameter", async () => {
    const vm = new ComplexModelViewModel();
    const wrapper = mount(() => (
      <CInput model={vm.methodWithDuration} for="duration" />
    ));
    await delay(1);
    const input = wrapper.find("input");

    await input.trigger("focus");
    await input.setValue("01:00");
    await input.setValue("");
    await input.trigger("change");
    await input.trigger("blur");
    await delay(1);
    expect(wrapper.text()).toContain("Duration is required.");
  });

  test("c-input reformats committed text that doesn't change the value", async () => {
    const vm = new ComplexModelViewModel({
      duration: Temporal.Duration.from("PT1H30M"),
    });
    const wrapper = mount(() => <CInput model={vm} for="duration" />);
    await delay(1);
    const input = wrapper.find("input");

    await input.setValue("1:30");
    await input.trigger("change");
    await delay(1);
    expect(input.element.value).toBe("01:30:00");
  });

  test("c-input keeps typed text with a string v-model", async () => {
    const value = ref<any>("01:00:00");
    const wrapper = mount(() => (
      <CInput
        for={$metadata.ComplexModel.props.duration}
        modelValue={value.value}
        onUpdate:modelValue={(v: any) => (value.value = v)}
      />
    ));
    await delay(1);
    const input = wrapper.find("input");

    await input.setValue("2:");
    await delay(1);
    expect(input.element.value).toBe("2:");

    await input.setValue("2:45");
    await input.trigger("change");
    await delay(1);
    expect(value.value.toString()).toBe("PT2H45M");
  });

  test("c-input accepts rules that aren't functions", async () => {
    const vm = new ComplexModelViewModel();
    const wrapper = mount(() => (
      <CInput model={vm} for="duration" rules={["Always wrong" as any]} />
    ));
    await delay(1);
    const input = wrapper.find("input");

    await input.setValue("01:00");
    await input.trigger("change");
    await delay(1);
    expect(wrapper.text()).toContain("Always wrong");
  });

  test("c-input edits a collection of durations in c-select-values", async () => {
    const vm = new ComplexModelViewModel();
    const caller = vm.methodWithDuration;
    caller.args.durations = [Temporal.Duration.from("PT1H30M")];
    const wrapper = mount(() => <CInput model={caller} for="durations" />);
    await delay(1);

    const select = wrapper.findComponent(CSelectValues);
    expect(select.exists()).toBe(true);
    expect(wrapper.text()).toContain("01:30:00");

    await select.find("input").setValue("2:15");
    await select.find("input").trigger("keydown", { key: "Enter" });
    await delay(1);
    expect(caller.args.durations?.map((d) => d.toString())).toEqual([
      "PT1H30M",
      "PT2H15M",
    ]);
  });

  test("c-input clears the value with the clear button", async () => {
    const vm = new ComplexModelViewModel({
      duration: Temporal.Duration.from("PT1H"),
    });
    const wrapper = mount(() => <CInput model={vm} for="duration" clearable />);
    await delay(1);

    await wrapper.find(".v-field__clearable i").trigger("click");
    await delay(1);
    expect(vm.duration).toBeNull();
    expect(wrapper.find("input").element.value).toBe("");
  });

  test("c-select-values keeps null items and reads wire-format strings", async () => {
    const vm = new ComplexModelViewModel();
    const caller = vm.methodWithDuration;
    caller.args.durations = [null as any, "1.02:00:00" as any];
    const wrapper = mount(() => <CInput model={caller} for="durations" />);
    await delay(1);
    expect(wrapper.text()).toContain("1.02:00:00");
  });

  test("c-display formats the duration", () => {
    const vm = new ComplexModelViewModel({
      duration: Temporal.Duration.from("P1DT2H"),
    });
    const wrapper = mount(() => <CDisplay model={vm} for="duration" />);
    expect(wrapper.text()).toBe("1 day, 2 hr");
  });

  test("c-display formats a bare duration", () => {
    const wrapper = mount(() => (
      <CDisplay modelValue={Temporal.Duration.from("PT1H5M")} />
    ));
    expect(wrapper.text()).toBe("1 hr, 5 min");
  });
});
