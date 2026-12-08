import { nextTick, ref } from "vue";
import { useMenuKeyboard } from "./use-menu-keyboard";

function press(
  onKeydown: (e: KeyboardEvent) => void,
  key: string,
  target: HTMLElement = document.createElement("div"),
) {
  const e = new KeyboardEvent("keydown", { key, cancelable: true });
  Object.defineProperty(e, "target", { value: target });
  onKeydown(e);
  return e;
}

describe("useMenuKeyboard", () => {
  test("arrows wrap, Home and End jump, Enter picks the highlighted item", () => {
    const picked: string[] = [];
    const { navIndex, onKeydown } = useMenuKeyboard(ref(["a", "b", "c"]), (i) =>
      picked.push(i),
    );

    press(onKeydown, "ArrowDown");
    expect(navIndex.value).toBe(0);
    press(onKeydown, "ArrowUp");
    expect(navIndex.value).toBe(2);
    press(onKeydown, "ArrowDown");
    expect(navIndex.value).toBe(0);
    press(onKeydown, "End");
    expect(navIndex.value).toBe(2);
    press(onKeydown, "Home");
    expect(navIndex.value).toBe(0);

    const e = press(onKeydown, "Enter");
    expect(picked).toEqual(["a"]);
    expect(e.defaultPrevented).toBe(true);
  });

  test("typing highlights the first match", async () => {
    const search = ref("");
    const { navIndex } = useMenuKeyboard(ref(["a"]), () => {}, search);

    search.value = "a";
    await nextTick();
    expect(navIndex.value).toBe(0);
  });

  test("in the search field, Space and Home type, and buttons keep their keys", () => {
    const picked: string[] = [];
    const { navIndex, onKeydown } = useMenuKeyboard(ref(["a", "b"]), (i) =>
      picked.push(i),
    );
    navIndex.value = 1;

    const input = document.createElement("input");
    expect(press(onKeydown, " ", input).defaultPrevented).toBe(false);
    expect(press(onKeydown, "Home", input).defaultPrevented).toBe(false);

    const button = document.createElement("button");
    expect(press(onKeydown, "Enter", button).defaultPrevented).toBe(false);
    expect(picked).toEqual([]);
  });
});
