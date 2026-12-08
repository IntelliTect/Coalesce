import { nextTick, ref, watch, type Ref } from "vue";

/** Arrow keys, Home and End move a highlight through a menu's list, and Enter or Space picks the highlighted item.
 * Give the item at `navIndex` the class `c-menu-keyboard--highlighted`, and bind `onKeydown` to the menu's content in the capture phase. */
export function useMenuKeyboard<T>(
  items: Ref<readonly T[]>,
  pick: (item: T) => void,
  search?: Ref<string>,
) {
  const navIndex = ref(-1);

  // Typing highlights the first match, so Enter picks it.
  if (search) {
    watch(search, () => (navIndex.value = items.value.length ? 0 : -1));
  }

  function onKeydown(e: KeyboardEvent) {
    const count = items.value.length;
    const target = e.target as HTMLElement;
    const inInput = target.tagName == "INPUT";
    // Buttons elsewhere in the menu keep their own keys.
    if (!inInput && target.closest("button, a")) return;

    switch (e.key) {
      case "ArrowDown":
        if (!count) return;
        navIndex.value = (navIndex.value + 1) % count;
        break;
      case "ArrowUp":
        if (!count) return;
        navIndex.value = navIndex.value <= 0 ? count - 1 : navIndex.value - 1;
        break;
      case "Home":
      case "End":
        if (inInput || !count) return;
        navIndex.value = e.key == "Home" ? 0 : count - 1;
        break;
      case "Enter":
      case " ":
        if (e.key == " " && inInput) return;
        if (navIndex.value < 0 || navIndex.value >= count) return;
        pick(items.value[navIndex.value]);
        break;
      default:
        return;
    }
    e.preventDefault();
    // The list would otherwise move focus a second time.
    e.stopPropagation();

    const menu = e.currentTarget as HTMLElement | null;
    nextTick(() =>
      menu
        ?.querySelector(".c-menu-keyboard--highlighted")
        ?.scrollIntoView({ block: "nearest" }),
    );
  }

  return { navIndex, onKeydown };
}
