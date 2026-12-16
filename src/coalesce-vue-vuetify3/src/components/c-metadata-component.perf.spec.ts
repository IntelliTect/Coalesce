import path from "node:path";
import ts from "typescript";
import type { DateValue } from "coalesce-vue";
import type { ComplexModel } from "@test-targets/models.g";
import type { ForSpec } from "./c-metadata-component";

// BUDGET caps the instantiations ForSpec adds over a baseline that only does the
// `TModel extends Model` / `TModel extends AnyArgCaller` checks, which every
// component's generic constraint does anyway. ForSpec currently adds about 11,400.
const BUDGET = 14000;

const subjects = [
  "$models.ComplexModel",
  "$models.Person",
  "$models.Case",
  "$models.AbstractModel",
  "$vms.ComplexModelViewModel",
  "$vms.PersonViewModel",
  "$vms.CaseViewModel",
  "$models.Person.DataSources.BorCPeople",
  "$models.Person.DataSources.ParameterTestsSource",
  '$vms.ComplexModelViewModel["methodWithManyParams"]',
  '$vms.PersonViewModel["rename"]',
  '$vms.PersonListViewModel["namesStartingWith"]',
  '$vms.WeatherServiceViewModel["getWeather"]',
];

const kinds = [
  "Value | ClassType",
  "DateValue",
  "StringValue",
  "CollectionValue & { itemType: StringValue | NumberValue }",
  "ModelCollectionNavigationProperty & { manyToMany: {} }",
  "ForeignKeyProperty | ModelReferenceNavigationProperty | ModelValue | ModelCollectionValue | ModelType",
];

function fixture(spec: string) {
  return `
import type * as $models from "@test-targets/models.g";
import type * as $vms from "@test-targets/viewmodels.g";
import type * as c from "coalesce-vue";
import type { ForSpec } from "./c-metadata-component";
type Model = c.Model; type ModelType = c.ModelType;
type Value = c.Value; type ClassType = c.ClassType; type DateValue = c.DateValue;
type StringValue = c.StringValue; type NumberValue = c.NumberValue; type CollectionValue = c.CollectionValue;
type ModelCollectionNavigationProperty = c.ModelCollectionNavigationProperty;
type ForeignKeyProperty = c.ForeignKeyProperty; type ModelValue = c.ModelValue;
type ModelReferenceNavigationProperty = c.ModelReferenceNavigationProperty;
type ModelCollectionValue = c.ModelCollectionValue;
type F<M, K extends Value | ClassType = Value | ClassType> = ${spec};
type Probe<T> = "__probe" extends T ? 1 : 0;
${subjects
  .flatMap((s, i) =>
    kinds.map(
      (k, j) =>
        `export const s${i}_${j}: 0 | 1 = null! as Probe<F<${s}, ${k}>>;`,
    ),
  )
  .join("\n")}
`;
}

function countInstantiations(spec: string) {
  const configPath = path.resolve(__dirname, "../../tsconfig.json");
  const config = ts.getParsedCommandLineOfConfigFile(
    configPath,
    { incremental: false, noEmit: true },
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
  )!;
  const fileName = path
    .resolve(__dirname, "for-spec-perf-fixture.ts")
    .replace(/\\/g, "/");
  const text = fixture(spec);

  const host = ts.createCompilerHost(config.options);
  const getSourceFile = host.getSourceFile;
  host.getSourceFile = (name, ...rest) =>
    name === fileName
      ? ts.createSourceFile(name, text, ts.ScriptTarget.Latest)
      : getSourceFile.call(host, name, ...rest);

  const program = ts.createProgram([fileName], config.options, host);
  const diagnostics = program.getSemanticDiagnostics(
    program.getSourceFile(fileName),
  );
  expect(
    diagnostics.map((d) =>
      ts.flattenDiagnosticMessageText(d.messageText, "\n"),
    ),
  ).toEqual([]);
  return program.getInstantiationCount();
}

describe("ForSpec", () => {
  // eslint-disable-next-line vitest/expect-expect -- expectTypeOf is checked by vue-tsc
  test("keeps the constraints of a custom kind", () => {
    type DateOnly = ForSpec<ComplexModel, DateValue & { dateKind: "date" }>;
    expectTypeOf<"systemDateOnly">().toExtend<DateOnly>();
    expectTypeOf<"dateTime">().not.toExtend<DateOnly>();
  });

  test("instantiation budget", () => {
    const baseline = countInstantiations(
      "M extends Model ? 1 : M extends c.AnyArgCaller<any, infer A> ? A : K",
    );
    const forSpec = countInstantiations("ForSpec<M, K>");
    expect(forSpec - baseline).toBeLessThan(BUDGET);
  }, 120000);
});
