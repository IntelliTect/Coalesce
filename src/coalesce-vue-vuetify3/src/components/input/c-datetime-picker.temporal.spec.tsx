import { delay, mount, mountApp, openMenu } from "@test/util";
import { CDatetimePicker } from "..";
import * as $metadata from "@test-targets/metadata.g";
import { ComplexModelViewModel } from "@test-targets/viewmodels.g";
import { setDefaultTimeZone } from "coalesce-vue";
import { ref } from "vue";

afterEach(() => setDefaultTimeZone(null));

const props = $metadata.ComplexModel.props;
const plainDate = props.systemDateOnly;
const plainTime = props.systemTimeOnly;
const plainDateTime = props.dateTime;
const instant = props.dateTimeOffset;
const dateOnlyViaAttribute = props.dateOnlyViaAttribute;

/** Runs `fn` with the runtime's time zone set to `zone`. */
async function inTimeZone(zone: string, fn: () => Promise<void>) {
  const originalTZ = process.env.TZ;
  process.env.TZ = zone;
  try {
    await fn();
  } finally {
    if (originalTZ === undefined) delete process.env.TZ;
    else process.env.TZ = originalTZ;
  }
}

describe("CDatetimePicker with Temporal values", () => {
  test("model binding: sets a Temporal value on the ViewModel", async () => {
    const vm = new ComplexModelViewModel();
    const wrapper = mount(() => (
      <CDatetimePicker model={vm} for="systemDateOnly" />
    ));

    expect(wrapper.find("label").text()).toBe("System Date Only");
    await wrapper.find("input").setValue("2/14/2017");
    await delay(1);
    expect(vm.systemDateOnly).toBeInstanceOf(Temporal.PlainDate);
    expect(vm.systemDateOnly?.toString()).toBe("2017-02-14");
    expect(vm.$getPropDirty("systemDateOnly")).toBe(true);
  });

  test("types", () => {
    const vm = new ComplexModelViewModel();
    () => <CDatetimePicker model={vm} for="systemDateOnly" />;
    () => <CDatetimePicker model={vm} for="dateTimeOffset" />;
    //@ts-expect-error non-date prop
    () => <CDatetimePicker model={vm} for="name" />;
    const date = Temporal.PlainDate.from("2024-01-03");
    () => <CDatetimePicker for={plainDate} modelValue={date} />;
    () => <CDatetimePicker modelValue={date} min={date} max={new Date()} />;
    //@ts-expect-error not a date kind or Temporal type
    () => <CDatetimePicker modelValue={null} dateKind="duration" />;

    // A Temporal dateKind types the emitted value, even with a null binding.
    () => (
      <CDatetimePicker
        modelValue={null}
        dateKind="plainDate"
        onUpdate:modelValue={(v) => v?.dayOfWeek}
      />
    );
    () => (
      <CDatetimePicker
        modelValue={null}
        dateKind="instant"
        //@ts-expect-error an Instant has no dayOfWeek
        onUpdate:modelValue={(v) => v?.dayOfWeek}
      />
    );
    const plainDateRef = ref<Temporal.PlainDate | null>(null);
    () => (
      <CDatetimePicker
        modelValue={plainDateRef.value}
        dateKind="plainDate"
        onUpdate:modelValue={(v) => (plainDateRef.value = v ?? null)}
      />
    );
    () => (
      <CDatetimePicker
        //@ts-expect-error a Date binding with a Temporal dateKind
        modelValue={new Date()}
        dateKind="plainDate"
      />
    );

    // A rule typed for the bound Temporal type.
    () => (
      <CDatetimePicker
        model={vm}
        for="systemDateOnly"
        rules={[(v: Temporal.PlainDate | null | undefined) => !!v]}
      />
    );

    // With a model, the metadata decides the emitted type, not dateKind.
    () => (
      <CDatetimePicker
        model={vm}
        for="dateTime"
        dateKind="plainDate"
        //@ts-expect-error may not be a PlainDate
        onUpdate:modelValue={(v) => v?.dayOfWeek}
      />
    );

    // A Date binding only gets Dates back.
    const dateRef = ref<Date | null>(null);
    () => (
      <CDatetimePicker
        modelValue={dateRef.value}
        onUpdate:modelValue={(v) => (dateRef.value = v ?? null)}
      />
    );
  });

  test("plainDate: displays and emits a PlainDate", async () => {
    const value = ref<any>(Temporal.PlainDate.from("2024-01-03"));
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainDate}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    expect(wrapper.find("input").element.value).toBe("1/3/2024");
    expect(wrapper.find("input").attributes("placeholder")).toBe("M/d/yyyy");

    await wrapper.find("input").setValue("2/14/2017");
    await delay(1);
    expect(value.value).toBeInstanceOf(Temporal.PlainDate);
    expect(value.value.toString()).toBe("2017-02-14");
  });

  test("plainTime: picks a time only and emits a PlainTime", async () => {
    const value = ref<any>(Temporal.PlainTime.from("14:30"));
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainTime}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    expect(wrapper.find("input").element.value).toBe("2:30 PM");
    expect(wrapper.find(".fa-clock").exists()).toBe(true);

    await wrapper.find("input").setValue("9:15 AM");
    await delay(1);
    expect(value.value).toBeInstanceOf(Temporal.PlainTime);
    expect(value.value.toString()).toBe("09:15:00");
  });

  test("plainDateTime: honors dateKind from [DateType]", async () => {
    const wrapper = mount(() => (
      <CDatetimePicker
        for={props.dateOnlyViaAttribute}
        modelValue={Temporal.PlainDateTime.from("2024-01-03T00:00")}
      />
    ));

    expect(wrapper.find("input").element.value).toBe("1/3/2024");
  });

  test("plainDateTime: ignores the timeZone prop", async () => {
    const value = ref<any>(Temporal.PlainDateTime.from("2024-01-03T08:00"));
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainDateTime}
        timeZone="Asia/Tokyo"
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    expect(wrapper.find("input").element.value).toBe("1/3/2024 8:00 AM");
    await wrapper.find("input").setValue("1/4/2024 9:30 PM");
    await delay(1);
    expect(value.value.toString()).toBe("2024-01-04T21:30:00");
  });

  test("instant: picks in the default time zone", async () => {
    setDefaultTimeZone("Asia/Tokyo");
    const value = ref<any>(Temporal.Instant.from("2024-01-02T23:00:00Z"));
    const wrapper = mount(() => (
      <CDatetimePicker
        for={instant}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    expect(wrapper.find("input").element.value).toBe("1/3/2024 8:00 AM");

    await wrapper.find("input").setValue("1/4/2024 9:30 PM");
    await delay(1);
    expect(value.value).toBeInstanceOf(Temporal.Instant);
    expect(value.value.toString()).toBe("2024-01-04T12:30:00Z");
  });

  test("instant: the timeZone prop wins", async () => {
    setDefaultTimeZone("Asia/Tokyo");
    const value = ref<any>(Temporal.Instant.from("2024-01-02T23:00:00Z"));
    const wrapper = mount(() => (
      <CDatetimePicker
        for={instant}
        timeZone="UTC"
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    expect(wrapper.find("input").element.value).toBe("1/2/2024 11:00 PM");
    await wrapper.find("input").setValue("1/4/2024 9:30 PM");
    await delay(1);
    expect(value.value.toString()).toBe("2024-01-04T21:30:00Z");
  });

  test("bare v-model infers the type from the value", async () => {
    const value = ref<any>(Temporal.PlainDate.from("2024-01-03"));
    const wrapper = mount(() => (
      <CDatetimePicker
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    await wrapper.find("input").setValue("1/5/2024");
    await delay(1);
    expect(value.value).toBeInstanceOf(Temporal.PlainDate);
    expect(value.value.toString()).toBe("2024-01-05");
  });

  test("bare v-model with a null value uses a Temporal dateKind", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        dateKind="plainDate"
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    expect(wrapper.find("input").attributes("placeholder")).toBe("M/d/yyyy");
    await wrapper.find("input").setValue("1/5/2024");
    await delay(1);
    expect(value.value).toBeInstanceOf(Temporal.PlainDate);
  });

  test("clamps to a Temporal min", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainDate}
        min={Temporal.PlainDate.from("2024-01-10")}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    await wrapper.find("input").setValue("1/5/2024");
    await delay(1);
    expect(value.value.toString()).toBe("2024-01-10");
  });

  test("picking a day in the menu emits a PlainDate", async () => {
    const value = ref<any>(Temporal.PlainDate.from("2024-01-03"));
    const wrapper = mountApp(() => (
      <CDatetimePicker
        for={plainDate}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    )).findComponent(CDatetimePicker);

    const overlay = await openMenu(wrapper);
    expect(overlay.text()).contains("Wed, Jan 3");

    await overlay
      .findAll(
        ".v-date-picker-month__day:not(.v-date-picker-month__day--adjacent) button",
      )
      .find((b) => b.text() == "20")!
      .trigger("click");
    await delay(1);
    expect(value.value.toString()).toBe("2024-01-20");
  });
});

describe("CDatetimePicker with Temporal values: time picker, native, step, DST", () => {
  async function clickItem(overlay: any, column: string, text: string) {
    await overlay
      .findAll(`.c-time-picker__item-${column}`)
      .find((b: any) => b.text() == text)!
      .trigger("click");
    await delay(1);
  }

  test("plainTime: picking a minute in the menu emits a PlainTime", async () => {
    const value = ref<any>(Temporal.PlainTime.from("14:30"));
    const wrapper = mountApp(() => (
      <CDatetimePicker
        for={plainTime}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    )).findComponent(CDatetimePicker);

    const overlay = await openMenu(wrapper);
    await clickItem(overlay, "minute", "45");

    expect(value.value).toBeInstanceOf(Temporal.PlainTime);
    expect(value.value.toString()).toBe("14:45:00");
  });

  test("instant: picking an hour uses the default time zone", async () => {
    setDefaultTimeZone("Asia/Tokyo");
    const value = ref<any>(Temporal.Instant.from("2024-01-02T23:00:00Z"));
    const wrapper = mountApp(() => (
      <CDatetimePicker
        for={instant}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    )).findComponent(CDatetimePicker);

    const overlay = await openMenu(wrapper);
    expect(overlay.find(".c-time-picker-header").text()).toBe("8:00 AM GMT+9");
    await clickItem(overlay, "hour", "11");

    expect(value.value.toString()).toBe("2024-01-03T02:00:00Z");
  });

  test("native: emits a PlainDate", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainDate}
        native
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    const input = wrapper.find("input");
    expect(input.attributes("type")).toBe("date");
    input.element.value = "2017-01-03";
    await input.trigger("change");
    await delay(1);

    expect(value.value).toBeInstanceOf(Temporal.PlainDate);
    expect(value.value.toString()).toBe("2017-01-03");
  });

  test("native: shows an instant in the default time zone", async () => {
    setDefaultTimeZone("Asia/Tokyo");
    const wrapper = mount(() => (
      <CDatetimePicker
        for={instant}
        native
        modelValue={Temporal.Instant.from("2024-01-02T23:00:00Z")}
      />
    ));

    expect(wrapper.find("input").element.value).toBe("2024-01-03T08:00");
  });

  test("clamps a PlainTime typed into an empty field to its min", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainTime}
        min={Temporal.PlainTime.from("10:00")}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));
    await wrapper.find("input").setValue("9:00 AM");
    await delay(1);
    expect(value.value.toString()).toBe("10:00:00");
  });

  test("clamps to a PlainTime min at full precision", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainTime}
        min={Temporal.PlainTime.from("10:00:00.0000001")}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));
    await wrapper.find("input").setValue("9:00 AM");
    await delay(1);
    expect(value.value.toString()).toBe("10:00:00.0000001");
  });

  test("a day picked for an empty date-only PlainDateTime gets midnight", async () => {
    const value = ref<any>(null);
    const wrapper = mountApp(() => (
      <CDatetimePicker
        for={dateOnlyViaAttribute}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    )).findComponent(CDatetimePicker);

    const overlay = await openMenu(wrapper);
    await overlay
      .findAll(
        ".v-date-picker-month__day:not(.v-date-picker-month__day--adjacent) button",
      )
      .find((b) => b.text() == "15")!
      .trigger("click");
    await delay(1);
    expect(value.value.toString()).toMatch(/-15T00:00:00$/);
  });

  test("instant: step rounds in the default time zone", async () => {
    setDefaultTimeZone("Asia/Kolkata");
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={instant}
        step={60}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));
    await wrapper.find("input").setValue("1/10/2024 10:10 AM");
    await delay(1);
    // 10:00 AM IST.
    expect(value.value.toString()).toBe("2024-01-10T04:30:00Z");
  });

  test("instant: allowedDates gets the day in the default time zone", () =>
    inTimeZone("UTC", async () => {
      setDefaultTimeZone("Asia/Tokyo");
      const value = ref<any>(null);
      const wrapper = mount(() => (
        <CDatetimePicker
          for={instant}
          allowedDates={(d) => d.getDate() == 10}
          modelValue={value.value}
          onUpdate:modelValue={(v) => (value.value = v)}
        />
      ));
      // 8:00 AM in Tokyo is 11 PM the day before in UTC.
      await wrapper.find("input").setValue("1/10/2024 8:00 AM");
      await delay(1);
      expect(value.value?.toString()).toBe("2024-01-09T23:00:00Z");
    }));

  test("step rounds a PlainTime", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainTime}
        step={15}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    await wrapper.find("input").setValue("9:08 AM");
    await delay(1);
    expect(value.value.toString()).toBe("09:15:00");
  });

  test("instant: a typed time after a DST change gets the new offset", async () => {
    setDefaultTimeZone("America/New_York");
    // 1:30 AM EST, before the change to EDT that day.
    const value = ref<any>(Temporal.Instant.from("2024-03-10T06:30:00Z"));
    const wrapper = mount(() => (
      <CDatetimePicker
        for={instant}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));

    await wrapper.find("input").setValue("3/10/2024 3:30 AM");
    await delay(1);
    // 3:30 AM EDT.
    expect(value.value.toString()).toBe("2024-03-10T07:30:00Z");
  });
});

describe("CDatetimePicker with Temporal values: the browser's DST gap", () => {
  // 2:00 to 3:00 AM on 2024-03-10 doesn't exist in Denver, but a PlainDateTime can hold it.
  let originalTZ: string | undefined;
  beforeEach(() => {
    originalTZ = process.env.TZ;
    process.env.TZ = "America/Denver";
  });
  afterEach(() => {
    if (originalTZ === undefined) delete process.env.TZ;
    else process.env.TZ = originalTZ;
  });

  function mountPlainDateTime(initial: string) {
    const value = ref<any>(Temporal.PlainDateTime.from(initial));
    const wrapper = mountApp(() => (
      <CDatetimePicker
        for={plainDateTime}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    )).findComponent(CDatetimePicker);
    return { value, wrapper };
  }

  test("displays a loaded value", () => {
    const { wrapper } = mountPlainDateTime("2024-03-10T02:30");
    expect(wrapper.find("input").element.value).toBe("3/10/2024 2:30 AM");
  });

  test("emits a typed 24-hour value", async () => {
    const { value, wrapper } = mountPlainDateTime("2024-03-09T12:00");
    await wrapper.find("input").setValue("3/10/2024 02:30");
    await delay(1);
    expect(value.value.toString()).toBe("2024-03-10T02:30:00");
  });

  test("passes allowedDates the same local date as the calendar", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainDate}
        allowedDates={(d) => d >= new Date(2024, 0, 10)}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));
    await wrapper.find("input").setValue("1/10/2024");
    await delay(1);
    expect(value.value?.toString()).toBe("2024-01-10");
  });

  test("native: reads an instant in the default time zone", async () => {
    setDefaultTimeZone("Asia/Tokyo");
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={instant}
        native
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));
    const input = wrapper.find("input");
    input.element.value = "2024-01-04T09:30";
    await input.trigger("change");
    await delay(1);
    expect(value.value.toString()).toBe("2024-01-04T00:30:00Z");
  });

  test("compares a Date min with the wall-clock time", async () => {
    const value = ref<any>(null);
    const wrapper = mount(() => (
      <CDatetimePicker
        for={plainDateTime}
        min={new Date(2024, 0, 10, 8, 0)}
        modelValue={value.value}
        onUpdate:modelValue={(v) => (value.value = v)}
      />
    ));
    await wrapper.find("input").setValue("1/10/2024 9:00 AM");
    await delay(1);
    expect(value.value.toString()).toBe("2024-01-10T09:00:00");
  });

  test("emits a typed value", async () => {
    const { value, wrapper } = mountPlainDateTime("2024-03-09T12:00");
    await wrapper.find("input").setValue("3/10/2024 2:30 AM");
    await delay(1);
    expect(value.value.toString()).toBe("2024-03-10T02:30:00");
  });

  test("emits a picked hour", async () => {
    const { value, wrapper } = mountPlainDateTime("2024-03-10T01:30");
    const overlay = await openMenu(wrapper);
    await overlay
      .findAll(".c-time-picker__item-hour")
      .find((b) => b.text() == "2")!
      .trigger("click");
    await delay(1);
    expect(value.value.toString()).toBe("2024-03-10T02:30:00");
  });

  test("emits a picked day", async () => {
    const { value, wrapper } = mountPlainDateTime("2024-03-09T02:30");
    const overlay = await openMenu(wrapper);
    await overlay
      .findAll(
        ".v-date-picker-month__day:not(.v-date-picker-month__day--adjacent) button",
      )
      .find((b) => b.text() == "10")!
      .trigger("click");
    await delay(1);
    expect(value.value.toString()).toBe("2024-03-10T02:30:00");
  });
});
