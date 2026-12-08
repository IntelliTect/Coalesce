import type { ListViewModel } from "coalesce-vue";

/** The page a list shows: its `$page`, limited to the last page. */
export function effectivePage(list: ListViewModel) {
  // Limited here and not in the ListViewModel itself because if we modify $page
  // when we get a response from the server, autoload lists will perform a duplicate load.
  if (list.$pageCount == -1) {
    return list.$page;
  }
  return Math.min(list.$page, list.$pageCount ?? list.$page);
}
