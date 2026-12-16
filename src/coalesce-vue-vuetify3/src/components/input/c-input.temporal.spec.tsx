import { delay, mount } from "@test/util";
import { CDatetimePicker, CInput } from "..";
import * as $metadata from "@test-targets/metadata.g";
import { ComplexModelViewModel } from "@test-targets/viewmodels.g";
import { ref } from "vue";

describe("CInput with Temporal values", () => {
  test("renders a datetime picker for Temporal metadata", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CInput
        for={$metadata.ComplexModel.props.systemDateOnly}
        modelValue={value.value}
        onUpdate:modelValue={(v: any) => (value.value = v)}
      />
    ));

    expect(wrapper.findComponent(CDatetimePicker).exists()).toBe(true);
    await wrapper.find("input").setValue("1/5/2024");
    await delay(1);
    expect(value.value.toString()).toBe("2024-01-05");
  });

  test.each([
    ["systemDateOnly", "1/5/2024", "2024-01-05"],
    ["systemTimeOnly", "9:15 AM", "09:15:00"],
    ["dateTime", "1/5/2024 9:15 AM", "2024-01-05T09:15:00"],
  ] as const)("binds %s on a ViewModel", async (prop, input, expected) => {
    const vm = new ComplexModelViewModel();
    const wrapper = mount(() => <CInput model={vm} for={prop} />);

    await wrapper.find("input").setValue(input);
    await delay(1);
    expect(vm[prop]?.toString()).toBe(expected);
  });
});
