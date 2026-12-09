import { CAdminTablePage } from "..";
import { PersonListViewModel } from "@test-targets/viewmodels.g";
import $metadata from "@test-targets/metadata.g";
import { defineComponent, h } from "vue";
import {
  flushPromises,
  mockEndpoint,
  mount,
  mountWithCoalesceOptions,
} from "@test/util";

describe("CAdminTablePage", () => {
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

  describe("adminExtensions - tablePageHeader", () => {
    test("renders tablePageHeader extension", async () => {
      const HeaderExtension = defineComponent({
        name: "TablePageHeader",
        props: { list: { type: Object, required: true } },
        setup() {
          return () =>
            h("div", { class: "table-page-header-ext" }, "page header");
        },
      });

      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mountWithCoalesceOptions(
        () => <CAdminTablePage list={list} />,
        undefined,
        {
          adminExtensions: [
            [$metadata.types.Person, { tablePageHeader: HeaderExtension }],
          ],
        },
      );

      expect(wrapper.find(".table-page-header-ext").exists()).toBeTruthy();
      expect(wrapper.find(".table-page-header-ext").text()).toBe("page header");
    });

    test("tablePageHeader extension receives list prop", async () => {
      let receivedList: any = null;

      const HeaderExtension = defineComponent({
        name: "HeaderPropsInspector",
        props: { list: { type: Object, required: true } },
        setup(props) {
          receivedList = props.list;
          return () => h("div", { class: "header-props-ext" });
        },
      });

      const list = new PersonListViewModel();
      await list.$load();

      mountWithCoalesceOptions(
        () => <CAdminTablePage list={list} />,
        undefined,
        {
          adminExtensions: [
            [$metadata.types.Person, { tablePageHeader: HeaderExtension }],
          ],
        },
      );

      expect(receivedList).toBe(list);
    });

    test("global '*' tablePageHeader renders when no type-specific override", async () => {
      const GlobalHeaderExtension = defineComponent({
        name: "GlobalTablePageHeader",
        props: { list: { type: Object, required: true } },
        setup() {
          return () => h("div", { class: "global-table-header-ext" }, "global");
        },
      });

      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mountWithCoalesceOptions(
        () => <CAdminTablePage list={list} />,
        undefined,
        {
          adminExtensions: [["*", { tablePageHeader: GlobalHeaderExtension }]],
        },
      );

      expect(wrapper.find(".global-table-header-ext").exists()).toBeTruthy();
    });

    test("page-header slot replaces extension component", async () => {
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
          <CAdminTablePage list={list}>
            {{
              "page-header": () =>
                h("div", { class: "slot-content" }, "Custom Header"),
            }}
          </CAdminTablePage>
        ),
        undefined,
        {
          adminExtensions: [
            [$metadata.types.Person, { tablePageHeader: ExtensionComponent }],
          ],
        },
      );

      expect(wrapper.find(".slot-content").exists()).toBeTruthy();
      expect(wrapper.find(".extension-component").exists()).toBeFalsy();
    });
  });

  describe("layout props", () => {
    test("titlePlacement page shows a header with the title, count and create", async () => {
      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mount(() => (
        <CAdminTablePage list={list} titlePlacement="page" />
      ));
      await flushPromises();

      const header = wrapper.find(".c-admin-page-header");
      expect(header.find(".c-admin-page-header--title").text()).toContain(
        "Person",
      );
      expect(header.find(".c-admin-page-header--count").text()).toBe("0");
      expect(
        header.find(".c-admin-table-toolbar--button-create").exists(),
      ).toBe(true);
      expect(
        wrapper
          .find(".c-admin-table-toolbar .c-admin-table-toolbar--model-name")
          .exists(),
      ).toBe(false);
    });

    test("pagination chooses where page controls appear", async () => {
      const list = new PersonListViewModel();
      await list.$load();

      const footer = mount(() => <CAdminTablePage list={list} />);
      expect(footer.find(".c-admin-table--footer").exists()).toBe(true);
      expect(footer.find(".c-admin-table-toolbar--page").exists()).toBe(false);

      const toolbar = mount(() => (
        <CAdminTablePage list={list} pagination="toolbar" />
      ));
      expect(toolbar.find(".c-admin-table--footer").exists()).toBe(false);
      expect(toolbar.find(".c-admin-table-toolbar--page").exists()).toBe(true);
    });

    test("fill-height puts methods in a menu", async () => {
      const list = new PersonListViewModel();
      await list.$load();

      const wrapper = mount(() => <CAdminTablePage list={list} fillHeight />);
      expect(wrapper.find(".c-admin-table-page--fill").exists()).toBe(true);
      expect(wrapper.find(".c-admin-table-page--methods").exists()).toBe(false);
      expect(wrapper.find(".c-admin-methods--menu-button").exists()).toBe(true);
    });

    test("exposes metadata and the list route", async () => {
      const list = new PersonListViewModel();
      const wrapper = mount(CAdminTablePage, { props: { list } });
      expect((wrapper.vm as any).metadata.name).toBe("Person");
      expect((wrapper.vm as any).listRoute).toBe("/admin/Person");
    });
  });
});
