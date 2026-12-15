import { CAdminTableToolbar } from "..";
import { PersonListViewModel } from "@test-targets/viewmodels.g";
import $metadata from "@test-targets/metadata.g";
import { defineComponent, h } from "vue";
import { VDefaultsProvider } from "vuetify/components";
import { mockEndpoint, mount, mountWithCoalesceOptions } from "@test/util";

describe("CAdminTableToolbar", () => {
  beforeEach(() => {
    mockEndpoint("/Person/list", () => ({
      wasSuccessful: true,
      list: [],
      page: 1,
      pageCount: 0,
      pageSize: 10,
      totalCount: 0,
    }));
  });

  describe("adminExtensions - tableToolbarActions", () => {
    test("renders type-specific extension component", async () => {
      const ExtensionComponent = defineComponent({
        name: "PersonToolbarActions",
        props: { list: { type: Object, required: true } },
        setup(props) {
          return () =>
            h("div", { class: "person-toolbar-extension" }, "Person Actions");
        },
      });

      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mountWithCoalesceOptions(
        () => <CAdminTableToolbar list={list} />,
        undefined,
        {
          adminExtensions: [
            [
              $metadata.types.Person,
              { tableToolbarActions: ExtensionComponent },
            ],
          ],
        },
      );

      expect(wrapper.find(".person-toolbar-extension").exists()).toBeTruthy();
      expect(wrapper.find(".person-toolbar-extension").text()).toBe(
        "Person Actions",
      );
    });

    test("renders global '*' extension when no type-specific override exists", async () => {
      const GlobalExtension = defineComponent({
        name: "GlobalToolbarActions",
        props: { list: { type: Object, required: true } },
        setup() {
          return () =>
            h("div", { class: "global-toolbar-extension" }, "Global Actions");
        },
      });

      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mountWithCoalesceOptions(
        () => <CAdminTableToolbar list={list} />,
        undefined,
        {
          adminExtensions: [["*", { tableToolbarActions: GlobalExtension }]],
        },
      );

      expect(wrapper.find(".global-toolbar-extension").exists()).toBeTruthy();
    });

    test("type-specific override takes precedence over global '*'", async () => {
      const GlobalExtension = defineComponent({
        name: "GlobalToolbarActions",
        props: { list: { type: Object, required: true } },
        setup() {
          return () => h("div", { class: "global-extension" }, "Global");
        },
      });

      const TypeExtension = defineComponent({
        name: "PersonToolbarActions",
        props: { list: { type: Object, required: true } },
        setup() {
          return () => h("div", { class: "type-extension" }, "Type-specific");
        },
      });

      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mountWithCoalesceOptions(
        () => <CAdminTableToolbar list={list} />,
        undefined,
        {
          adminExtensions: [
            ["*", { tableToolbarActions: GlobalExtension }],
            [$metadata.types.Person, { tableToolbarActions: TypeExtension }],
          ],
        },
      );

      expect(wrapper.find(".type-extension").exists()).toBeTruthy();
      expect(wrapper.find(".global-extension").exists()).toBeFalsy();
    });

    test("does not render anything when no extension is configured", async () => {
      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mount(() => <CAdminTableToolbar list={list} />);

      // Toolbar should still render normally without extensions
      expect(wrapper.find(".c-admin-table-toolbar").exists()).toBeTruthy();
    });

    test("extension component receives list prop", async () => {
      let receivedList: any = null;
      let receivedEditable: any = undefined;

      const ExtensionComponent = defineComponent({
        name: "ListInspector",
        props: {
          list: { type: Object, required: true },
          editable: { type: Boolean, default: null },
        },
        setup(props) {
          receivedList = props.list;
          receivedEditable = props.editable;
          return () => h("div", { class: "list-inspector" });
        },
      });

      const list = new PersonListViewModel();
      await list.$load();

      mountWithCoalesceOptions(
        () => <CAdminTableToolbar list={list} />,
        undefined,
        {
          adminExtensions: [
            [
              $metadata.types.Person,
              { tableToolbarActions: ExtensionComponent },
            ],
          ],
        },
      );

      expect(receivedList).toBe(list);
      expect(receivedEditable).toBeNull();
    });
  });

  describe("toolbar-actions slot", () => {
    test("slot content replaces extension component", async () => {
      const ExtensionComponent = defineComponent({
        name: "ShouldNotRender",
        props: { list: { type: Object, required: true } },
        setup() {
          return () => h("div", { class: "extension-component" });
        },
      });

      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mountWithCoalesceOptions(
        () => (
          <CAdminTableToolbar list={list}>
            {{
              "toolbar-actions": () =>
                h("div", { class: "slot-content" }, "Custom Slot"),
            }}
          </CAdminTableToolbar>
        ),
        undefined,
        {
          adminExtensions: [
            [
              $metadata.types.Person,
              { tableToolbarActions: ExtensionComponent },
            ],
          ],
        },
      );

      expect(wrapper.find(".slot-content").exists()).toBeTruthy();
      expect(wrapper.find(".extension-component").exists()).toBeFalsy();
    });

    test("slot receives list as scoped slot prop", async () => {
      let slotList: any = null;

      const list = new PersonListViewModel();
      await list.$load();

      mount(() => (
        <CAdminTableToolbar list={list}>
          {{
            "toolbar-actions": (props: any) => {
              slotList = props.list;
              return h("div", { class: "slot-content" });
            },
          }}
        </CAdminTableToolbar>
      ));

      expect(slotList).toBe(list);
    });

    test("slot receives editable as scoped slot prop", async () => {
      let slotEditable: any = undefined;

      const list = new PersonListViewModel();
      await list.$load();

      mount(() => (
        <CAdminTableToolbar list={list}>
          {{
            "toolbar-actions": (props: any) => {
              slotEditable = props.editable;
              return h("div", { class: "slot-content" });
            },
          }}
        </CAdminTableToolbar>
      ));

      expect(slotEditable).toBeNull();
    });
  });

  describe("layout", () => {
    async function loadedList() {
      const list = new PersonListViewModel();
      await list.$load();
      return list;
    }

    function rowParts(wrapper: any) {
      return wrapper.findAll(".c-admin-table-toolbar--row").map((row: any) =>
        [
          [".c-admin-table-toolbar--model-name", "title"],
          [".c-admin-table-toolbar--search", "search"],
          [".c-admin-table-columns", "columns"],
          [".c-admin-table-toolbar--range", "range"],
          [".c-admin-table-toolbar--page", "page"],
          [".c-list-page-size", "page-size"],
          [".c-admin-table-toolbar--button-reload", "reload"],
          [".c-admin-table-toolbar--page-arrows", "page-arrows"],
        ]
          .filter(([selector]) => row.find(selector).exists())
          .map(([, name]) => name),
      );
    }

    test("one-row default puts every control in one row, with page arrows for paging", async () => {
      const list = await loadedList();
      const wrapper = mount(() => <CAdminTableToolbar list={list} />);

      expect(rowParts(wrapper)).toEqual([
        ["title", "search", "columns", "reload", "page-arrows"],
      ]);
      expect(
        wrapper.find(".c-admin-table-toolbar--page-arrows").text(),
      ).toContain("of 0");
    });

    test("two-row with paging in the toolbar reproduces the 6.x arrangement", async () => {
      const list = await loadedList();
      const wrapper = mount(() => (
        <CAdminTableToolbar list={list} layout="two-row" pagination="both" />
      ));

      expect(rowParts(wrapper)).toEqual([
        ["title", "range", "page", "reload"],
        ["search", "columns", "page-size"],
      ]);
    });

    test("two-row keeps two rows with the title and paging elsewhere", async () => {
      const list = await loadedList();
      const wrapper = mount(() => (
        <CAdminTableToolbar
          list={list}
          layout="two-row"
          titlePlacement="page"
          pagination="footer"
        />
      ));

      expect(rowParts(wrapper)).toEqual([["reload"], ["search", "columns"]]);
    });

    test("custom layout renders parts in order, with custom parts from slots", async () => {
      const list = await loadedList();
      const wrapper = mount(() => (
        <CAdminTableToolbar
          list={list}
          layout={[["search", "my-part", "spacer", "reload"]]}
        >
          {{ "part-my-part": () => <span class="my-part">Mine</span> }}
        </CAdminTableToolbar>
      ));

      const row = wrapper.find(".c-admin-table-toolbar--row");
      expect(row.find(".c-admin-table-toolbar--start .my-part").exists()).toBe(
        true,
      );
      expect(
        row
          .find(
            ".c-admin-table-toolbar--end .c-admin-table-toolbar--button-reload",
          )
          .exists(),
      ).toBe(true);
      expect(row.find(".c-admin-table-toolbar--model-name").exists()).toBe(
        false,
      );
    });

    test("part slot replaces the default control", async () => {
      const list = await loadedList();
      const wrapper = mount(() => (
        <CAdminTableToolbar list={list}>
          {{ "part-reload": () => <button class="my-reload">R</button> }}
        </CAdminTableToolbar>
      ));

      expect(wrapper.find(".my-reload").exists()).toBe(true);
      expect(
        wrapper.find(".c-admin-table-toolbar--button-reload").exists(),
      ).toBe(false);
    });

    test("titlePlacement page leaves out the parts a page header shows", async () => {
      const list = await loadedList();
      const wrapper = mount(() => (
        <CAdminTableToolbar list={list} titlePlacement="page" />
      ));

      expect(wrapper.find(".c-admin-table-toolbar--model-name").exists()).toBe(
        false,
      );
      expect(
        wrapper.find(".c-admin-table-toolbar--button-create").exists(),
      ).toBe(false);
      expect(wrapper.find(".c-admin-table-toolbar--search").exists()).toBe(
        true,
      );
    });

    test("app-wide Vuetify defaults apply, and passed props win", async () => {
      const list = await loadedList();
      const wrapper = mount(() => (
        <VDefaultsProvider
          defaults={{
            CAdminTableToolbar: { layout: "two-row", pagination: "both" },
            // A global default the toolbar doesn't understand falls back to its own.
            global: { density: "comfortable" },
          }}
        >
          <CAdminTableToolbar list={list} class="from-defaults" />
          <CAdminTableToolbar list={list} class="passed" layout="one-row" />
        </VDefaultsProvider>
      ));

      expect(
        wrapper.findAll(".from-defaults .c-admin-table-toolbar--row"),
      ).toHaveLength(2);
      expect(
        wrapper.findAll(".passed .c-admin-table-toolbar--row"),
      ).toHaveLength(1);
      expect(wrapper.find(".c-admin-table-toolbar--compact").exists()).toBe(
        false,
      );
    });

    const people = (count: number) =>
      Array.from({ length: count }, (_, i) => ({ personId: i + 1 }));

    test("page arrows show the requested range, dimmed until it loads", async () => {
      const response = (page: number) => () => ({
        wasSuccessful: true,
        list: people(10),
        page,
        pageCount: 3,
        pageSize: 10,
        totalCount: 30,
      });
      mockEndpoint("/Person/list", response(1));
      const list = new PersonListViewModel();
      list.$pageSize = 10;
      await list.$load();

      const wrapper = mount(() => <CAdminTableToolbar list={list} />);
      const range = () => wrapper.find(".c-admin-table-toolbar--page-range");
      expect(range().text()).toBe("1–10 of 30");
      expect(range().classes()).not.toContain(
        "c-admin-table-toolbar--page-range-pending",
      );

      await wrapper
        .findAll(".c-admin-table-toolbar--page-arrows button")[1]
        .trigger("click");
      expect(range().text()).toBe("11–20 of 30");
      expect(range().classes()).toContain(
        "c-admin-table-toolbar--page-range-pending",
      );

      mockEndpoint("/Person/list", response(2));
      await list.$load();
      await wrapper.vm.$nextTick();
      expect(range().text()).toBe("11–20 of 30");
      expect(range().classes()).not.toContain(
        "c-admin-table-toolbar--page-range-pending",
      );
    });

    test("page arrows show the page size the server used", async () => {
      mockEndpoint("/Person/list", () => ({
        wasSuccessful: true,
        list: people(25),
        page: 2,
        pageCount: 3,
        pageSize: 25,
        totalCount: 60,
      }));
      const list = new PersonListViewModel();
      list.$page = 2;
      await list.$load();

      const wrapper = mount(() => <CAdminTableToolbar list={list} />);
      const range = wrapper.find(".c-admin-table-toolbar--page-range");
      expect(range.text()).toBe("26–50 of 60");
      expect(range.classes()).not.toContain(
        "c-admin-table-toolbar--page-range-pending",
      );
    });

    const pendingClass = "c-admin-table-toolbar--page-range-pending";
    const pageResponse =
      (page: number, rows: number, pageSize = 10) =>
      () => ({
        wasSuccessful: true,
        list: people(rows),
        page,
        pageCount: 3,
        pageSize,
        totalCount: 30,
      });

    test("page arrows show the loaded range after a failed load", async () => {
      mockEndpoint("/Person/list", pageResponse(1, 10));
      const list = new PersonListViewModel();
      list.$pageSize = 10;
      await list.$load();
      const wrapper = mount(() => <CAdminTableToolbar list={list} />);

      mockEndpoint("/Person/list", () => ({
        wasSuccessful: false,
        message: "Server error",
      }));
      list.$page = 2;
      await list.$load().catch(() => {});
      await wrapper.vm.$nextTick();

      const range = wrapper.find(".c-admin-table-toolbar--page-range");
      expect(range.text()).toBe("1–10 of 30");
      expect(range.classes()).not.toContain(pendingClass);
    });

    test("page arrows settle on a page past the last one", async () => {
      mockEndpoint("/Person/list", pageResponse(4, 0));
      const list = new PersonListViewModel();
      list.$page = 4;
      list.$pageSize = 10;
      await list.$load();
      const wrapper = mount(() => <CAdminTableToolbar list={list} />);

      const range = wrapper.find(".c-admin-table-toolbar--page-range");
      expect(range.text()).toBe("0–0 of 30");
      expect(range.classes()).not.toContain(pendingClass);
    });

    test("page arrows settle after the page size changes during a load", async () => {
      mockEndpoint("/Person/list", pageResponse(1, 10));
      const list = new PersonListViewModel();
      list.$load.setConcurrency("cancel");
      list.$pageSize = 10;
      await list.$load();
      const wrapper = mount(() => <CAdminTableToolbar list={list} />);

      mockEndpoint("/Person/list", pageResponse(1, 25, 25));
      const first = list.$load().catch(() => {});
      list.$pageSize = 25;
      await list.$load();
      await first;
      await wrapper.vm.$nextTick();

      const range = wrapper.find(".c-admin-table-toolbar--page-range");
      expect(range.text()).toBe("1–25 of 30");
      expect(range.classes()).not.toContain(pendingClass);
    });

    test("page arrows count a short last page's rows when the total is unknown", async () => {
      mockEndpoint("/Person/list", () => ({
        wasSuccessful: true,
        list: people(3),
        page: 3,
        pageCount: -1,
        pageSize: 10,
        totalCount: -1,
      }));
      const list = new PersonListViewModel();
      list.$page = 3;
      list.$pageSize = 10;
      await list.$load();

      const wrapper = mount(() => <CAdminTableToolbar list={list} />);
      expect(wrapper.find(".c-admin-table-toolbar--page-range").text()).toBe(
        "21–23",
      );
    });

    test("page arrows show and step from the last page when $page is past it", async () => {
      mockEndpoint("/Person/list", () => ({
        wasSuccessful: true,
        list: [],
        page: 997,
        pageCount: 3,
        pageSize: 10,
        totalCount: 30,
      }));
      const list = new PersonListViewModel();
      list.$page = 997;
      await list.$load();

      const wrapper = mount(() => <CAdminTableToolbar list={list} />);
      const arrows = wrapper.find(".c-admin-table-toolbar--page-arrows");

      expect(arrows.findAll("button")[1].attributes("disabled")).toBeDefined();

      await arrows.findAll("button")[0].trigger("click");
      expect(list.$page).toBe(2);
    });
  });
});
