import { nextTick, reactive } from "vue";
import type { ListViewModel } from "coalesce-vue";

interface FilterBarState {
  /** A filter picked to add, shown as a chip until its editor closes, even before it has a value. */
  pendingKey: string | null;
  /** The filter whose editor is open. */
  openKey: string | null;
}

const states = new WeakMap<ListViewModel, FilterBarState>();

/** State shared by a list's filter chips and its Filter button, which can sit apart, e.g. in a toolbar. */
export function useFilterBarState(list: ListViewModel) {
  let state = states.get(list);
  if (!state) {
    state = reactive({ pendingKey: null, openKey: null });
    states.set(list, state);
  }
  return state;
}

/** Opens a filter's editor, adding its chip if the filter bar doesn't show one. */
export async function openFilter(list: ListViewModel, key: string) {
  const state = useFilterBarState(list);
  state.pendingKey = key;
  // The chip has to render before its editor can open.
  await nextTick();
  state.openKey = key;
}
