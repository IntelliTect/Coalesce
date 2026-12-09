import { mount } from "@test/util";
import { CAdminDisplay } from "..";
import $metadata from "@test-targets/metadata.g";

describe("CAdminDisplay", () => {
  test("bare value renders like c-display", () => {
    const wrapper = mount(() => (
      <CAdminDisplay
        modelValue={["a", "b", "c"]}
        for={$metadata.types.Person.methods.namesStartingWith.return}
        element="pre"
        options={{ collection: { enumeratedItemsSeparator: " | " } }}
      />
    ));

    expect(wrapper.element.tagName).toBe("PRE");
    expect(wrapper.text()).toBe("a | b | c");
  });

  test("bare binary value renders a download link", () => {
    const wrapper = mount(() => (
      <CAdminDisplay
        value="AAEC"
        for={$metadata.types.ComplexModel.props.byteArrayProp}
      />
    ));

    expect(wrapper.find("a").exists()).toBeTruthy();
  });

  test("no model or value renders the empty element", () => {
    const wrapper = mount(() => (
      <CAdminDisplay
        modelValue={null}
        for={$metadata.types.Person.methods.add.return}
        element="pre"
      />
    ));

    expect(wrapper.element.tagName).toBe("PRE");
    expect(wrapper.text()).toBe("");
  });
});
