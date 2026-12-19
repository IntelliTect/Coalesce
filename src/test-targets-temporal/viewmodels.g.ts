// Generated code from CreateVitestTargets. Do not edit directly.

import * as $metadata from './metadata.g'
import * as $models from './models.g'
import * as $apiClients from './api-clients.g'
import { ViewModel, ListViewModel, ViewModelCollection, ServiceViewModel, type DeepPartial, defineProps, createAbstractLoader } from 'coalesce-vue/lib/viewmodel'

export interface AbstractImpl1ViewModel extends $models.AbstractImpl1 {
  impl1OnlyField: string | null;
  parentId: number | null;
  get parent(): AbstractModelViewModel | null;
  set parent(value: AbstractModelViewModel | $models.AbstractModel | null);
  id: number | null;
  discriminator: string | null;
  get abstractModelPeople(): ViewModelCollection<AbstractModelPersonViewModel, $models.AbstractModelPerson>;
  set abstractModelPeople(value: (AbstractModelPersonViewModel | $models.AbstractModelPerson)[] | null);
}
export class AbstractImpl1ViewModel extends ViewModel<$models.AbstractImpl1, $apiClients.AbstractImpl1ApiClient, number> implements $models.AbstractImpl1  {
  static DataSources = $models.AbstractImpl1.DataSources;
  
  
  public addToAbstractModelPeople(initialData?: DeepPartial<$models.AbstractModelPerson> | null) {
    return this.$addChild('abstractModelPeople', initialData) as AbstractModelPersonViewModel
  }
  
  get people(): ReadonlyArray<PersonViewModel> {
    return (this.abstractModelPeople || []).map($ => $.person!).filter($ => $)
  }
  
  public get getId() {
    const getId = this.$apiClient.$makeCaller(
      this.$metadata.methods.getId,
      (c) => c.getId(this.$primaryKey),
      (c, args: {}) => c.getId(this.$primaryKey))
    
    Object.defineProperty(this, 'getId', {value: getId});
    return getId
  }
  
  constructor(initialData?: DeepPartial<$models.AbstractImpl1> | null) {
    super($metadata.AbstractImpl1, new $apiClients.AbstractImpl1ApiClient(), initialData)
  }
}
defineProps(AbstractImpl1ViewModel, $metadata.AbstractImpl1)

export class AbstractImpl1ListViewModel extends ListViewModel<$models.AbstractImpl1, $apiClients.AbstractImpl1ApiClient, AbstractImpl1ViewModel> {
  static DataSources = $models.AbstractImpl1.DataSources;
  
  public get getCount() {
    const getCount = this.$apiClient.$makeCaller(
      this.$metadata.methods.getCount,
      (c) => c.getCount(),
      (c, args: {}) => c.getCount())
    
    Object.defineProperty(this, 'getCount', {value: getCount});
    return getCount
  }
  
  public get echoAbstractModel() {
    const echoAbstractModel = this.$apiClient.$makeCaller(
      this.$metadata.methods.echoAbstractModel,
      (c, model?: $models.AbstractModel | null) => c.echoAbstractModel(model),
      (c, args: {model: $models.AbstractModel | null}) => c.echoAbstractModel(args.model))
    
    Object.defineProperty(this, 'echoAbstractModel', {value: echoAbstractModel});
    return echoAbstractModel
  }
  
  constructor() {
    super($metadata.AbstractImpl1, new $apiClients.AbstractImpl1ApiClient())
  }
}


export interface AbstractImpl2ViewModel extends $models.AbstractImpl2 {
  impl2OnlyField: string | null;
  id: number | null;
  discriminator: string | null;
  get abstractModelPeople(): ViewModelCollection<AbstractModelPersonViewModel, $models.AbstractModelPerson>;
  set abstractModelPeople(value: (AbstractModelPersonViewModel | $models.AbstractModelPerson)[] | null);
}
export class AbstractImpl2ViewModel extends ViewModel<$models.AbstractImpl2, $apiClients.AbstractImpl2ApiClient, number> implements $models.AbstractImpl2  {
  static DataSources = $models.AbstractImpl2.DataSources;
  
  
  public addToAbstractModelPeople(initialData?: DeepPartial<$models.AbstractModelPerson> | null) {
    return this.$addChild('abstractModelPeople', initialData) as AbstractModelPersonViewModel
  }
  
  get people(): ReadonlyArray<PersonViewModel> {
    return (this.abstractModelPeople || []).map($ => $.person!).filter($ => $)
  }
  
  public get getId() {
    const getId = this.$apiClient.$makeCaller(
      this.$metadata.methods.getId,
      (c) => c.getId(this.$primaryKey),
      (c, args: {}) => c.getId(this.$primaryKey))
    
    Object.defineProperty(this, 'getId', {value: getId});
    return getId
  }
  
  constructor(initialData?: DeepPartial<$models.AbstractImpl2> | null) {
    super($metadata.AbstractImpl2, new $apiClients.AbstractImpl2ApiClient(), initialData)
  }
}
defineProps(AbstractImpl2ViewModel, $metadata.AbstractImpl2)

export class AbstractImpl2ListViewModel extends ListViewModel<$models.AbstractImpl2, $apiClients.AbstractImpl2ApiClient, AbstractImpl2ViewModel> {
  static DataSources = $models.AbstractImpl2.DataSources;
  
  public get getCount() {
    const getCount = this.$apiClient.$makeCaller(
      this.$metadata.methods.getCount,
      (c) => c.getCount(),
      (c, args: {}) => c.getCount())
    
    Object.defineProperty(this, 'getCount', {value: getCount});
    return getCount
  }
  
  public get echoAbstractModel() {
    const echoAbstractModel = this.$apiClient.$makeCaller(
      this.$metadata.methods.echoAbstractModel,
      (c, model?: $models.AbstractModel | null) => c.echoAbstractModel(model),
      (c, args: {model: $models.AbstractModel | null}) => c.echoAbstractModel(args.model))
    
    Object.defineProperty(this, 'echoAbstractModel', {value: echoAbstractModel});
    return echoAbstractModel
  }
  
  constructor() {
    super($metadata.AbstractImpl2, new $apiClients.AbstractImpl2ApiClient())
  }
}


export type AbstractModelViewModel = AbstractImpl1ViewModel | AbstractImpl2ViewModel
export const AbstractModelViewModel = createAbstractLoader<AbstractModelViewModel>($apiClients.AbstractModelApiClient, { DataSources: $models.AbstractModel.DataSources })

export class AbstractModelListViewModel extends ListViewModel<$models.AbstractModel, $apiClients.AbstractModelApiClient, AbstractModelViewModel> {
  static DataSources = $models.AbstractModel.DataSources;
  
  public get getCount() {
    const getCount = this.$apiClient.$makeCaller(
      this.$metadata.methods.getCount,
      (c) => c.getCount(),
      (c, args: {}) => c.getCount())
    
    Object.defineProperty(this, 'getCount', {value: getCount});
    return getCount
  }
  
  public get echoAbstractModel() {
    const echoAbstractModel = this.$apiClient.$makeCaller(
      this.$metadata.methods.echoAbstractModel,
      (c, model?: $models.AbstractModel | null) => c.echoAbstractModel(model),
      (c, args: {model: $models.AbstractModel | null}) => c.echoAbstractModel(args.model))
    
    Object.defineProperty(this, 'echoAbstractModel', {value: echoAbstractModel});
    return echoAbstractModel
  }
  
  constructor() {
    super($metadata.AbstractModel, new $apiClients.AbstractModelApiClient())
  }
}


export interface AbstractModelPersonViewModel extends $models.AbstractModelPerson {
  id: number | null;
  personId: number | null;
  get person(): PersonViewModel | null;
  set person(value: PersonViewModel | $models.Person | null);
  abstractModelId: number | null;
  get abstractModel(): AbstractModelViewModel | null;
  set abstractModel(value: AbstractModelViewModel | $models.AbstractModel | null);
}
export class AbstractModelPersonViewModel extends ViewModel<$models.AbstractModelPerson, $apiClients.AbstractModelPersonApiClient, number> implements $models.AbstractModelPerson  {
  
  constructor(initialData?: DeepPartial<$models.AbstractModelPerson> | null) {
    super($metadata.AbstractModelPerson, new $apiClients.AbstractModelPersonApiClient(), initialData)
  }
}
defineProps(AbstractModelPersonViewModel, $metadata.AbstractModelPerson)

export class AbstractModelPersonListViewModel extends ListViewModel<$models.AbstractModelPerson, $apiClients.AbstractModelPersonApiClient, AbstractModelPersonViewModel> {
  
  constructor() {
    super($metadata.AbstractModelPerson, new $apiClients.AbstractModelPersonApiClient())
  }
}


export interface AdvisorViewModel extends $models.Advisor {
  advisorId: number | null;
  name: string | null;
  get students(): ViewModelCollection<StudentViewModel, $models.Student>;
  set students(value: (StudentViewModel | $models.Student)[] | null);
  
  /** A collection of models that doesn't function as a navigation property. */
  get studentsNonNavigation(): ViewModelCollection<StudentViewModel, $models.Student>;
  set studentsNonNavigation(value: (StudentViewModel | $models.Student)[] | null);
  
  /** An object type property containing a model reference. */
  studentWrapperObject: $models.StudentWrapper | null;
}
export class AdvisorViewModel extends ViewModel<$models.Advisor, $apiClients.AdvisorApiClient, number> implements $models.Advisor  {
  
  
  public addToStudents(initialData?: DeepPartial<$models.Student> | null) {
    return this.$addChild('students', initialData) as StudentViewModel
  }
  
  constructor(initialData?: DeepPartial<$models.Advisor> | null) {
    super($metadata.Advisor, new $apiClients.AdvisorApiClient(), initialData)
  }
}
defineProps(AdvisorViewModel, $metadata.Advisor)

export class AdvisorListViewModel extends ListViewModel<$models.Advisor, $apiClients.AdvisorApiClient, AdvisorViewModel> {
  
  constructor() {
    super($metadata.Advisor, new $apiClients.AdvisorApiClient())
  }
}


export interface CaseViewModel extends $models.Case {
  caseKey: number | null;
  title: string | null;
  description: string | null;
  openedAt: Temporal.Instant | null;
  assignedToId: number | null;
  get assignedTo(): PersonViewModel | null;
  set assignedTo(value: PersonViewModel | $models.Person | null);
  reportedById: number | null;
  get reportedBy(): PersonViewModel | null;
  set reportedBy(value: PersonViewModel | $models.Person | null);
  attachment: string | null;
  status: $models.Statuses | null;
  get caseProducts(): ViewModelCollection<CaseProductViewModel, $models.CaseProduct>;
  set caseProducts(value: (CaseProductViewModel | $models.CaseProduct)[] | null);
}
export class CaseViewModel extends ViewModel<$models.Case, $apiClients.CaseApiClient, number> implements $models.Case  {
  static DataSources = $models.Case.DataSources;
  
  
  public addToCaseProducts(initialData?: DeepPartial<$models.CaseProduct> | null) {
    return this.$addChild('caseProducts', initialData) as CaseProductViewModel
  }
  
  get products(): ReadonlyArray<ProductViewModel> {
    return (this.caseProducts || []).map($ => $.product!).filter($ => $)
  }
  
  public get methodWithJsReservedParamName() {
    const methodWithJsReservedParamName = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithJsReservedParamName,
      (c, case_?: $models.Case | null, function_?: string | null, var_?: number | null, async_?: boolean | null, await_?: string | null, arguments_?: string[] | null, implements_?: string | null, delete_?: boolean | null, true_?: boolean | null) => c.methodWithJsReservedParamName(this.$primaryKey, case_, function_, var_, async_, await_, arguments_, implements_, delete_, true_),
      (c, args: {case: $models.Case | null, function: string | null, var: number | null, async: boolean | null, await: string | null, arguments: string[] | null, implements: string | null, delete: boolean | null, true: boolean | null}) => c.methodWithJsReservedParamName(this.$primaryKey, args.case, args.function, args.var, args.async, args.await, args.arguments, args.implements, args.delete, args.true))
    
    Object.defineProperty(this, 'methodWithJsReservedParamName', {value: methodWithJsReservedParamName});
    return methodWithJsReservedParamName
  }
  
  constructor(initialData?: DeepPartial<$models.Case> | null) {
    super($metadata.Case, new $apiClients.CaseApiClient(), initialData)
  }
}
defineProps(CaseViewModel, $metadata.Case)

export class CaseListViewModel extends ListViewModel<$models.Case, $apiClients.CaseApiClient, CaseViewModel> {
  static DataSources = $models.Case.DataSources;
  
  constructor() {
    super($metadata.Case, new $apiClients.CaseApiClient())
  }
}


export interface CaseDtoStandaloneViewModel extends $models.CaseDtoStandalone {
  caseId: number | null;
  title: string | null;
}
export class CaseDtoStandaloneViewModel extends ViewModel<$models.CaseDtoStandalone, $apiClients.CaseDtoStandaloneApiClient, number> implements $models.CaseDtoStandalone  {
  
  constructor(initialData?: DeepPartial<$models.CaseDtoStandalone> | null) {
    super($metadata.CaseDtoStandalone, new $apiClients.CaseDtoStandaloneApiClient(), initialData)
    this.$saveMode = "whole"
  }
}
defineProps(CaseDtoStandaloneViewModel, $metadata.CaseDtoStandalone)

export class CaseDtoStandaloneListViewModel extends ListViewModel<$models.CaseDtoStandalone, $apiClients.CaseDtoStandaloneApiClient, CaseDtoStandaloneViewModel> {
  
  constructor() {
    super($metadata.CaseDtoStandalone, new $apiClients.CaseDtoStandaloneApiClient())
  }
}


export interface CaseProductViewModel extends $models.CaseProduct {
  caseProductId: number | null;
  caseId: number | null;
  get case(): CaseViewModel | null;
  set case(value: CaseViewModel | $models.Case | null);
  productId: number | null;
  get product(): ProductViewModel | null;
  set product(value: ProductViewModel | $models.Product | null);
  createdById: number | null;
  get createdBy(): PersonViewModel | null;
  set createdBy(value: PersonViewModel | $models.Person | null);
}
export class CaseProductViewModel extends ViewModel<$models.CaseProduct, $apiClients.CaseProductApiClient, number> implements $models.CaseProduct  {
  
  constructor(initialData?: DeepPartial<$models.CaseProduct> | null) {
    super($metadata.CaseProduct, new $apiClients.CaseProductApiClient(), initialData)
  }
}
defineProps(CaseProductViewModel, $metadata.CaseProduct)

export class CaseProductListViewModel extends ListViewModel<$models.CaseProduct, $apiClients.CaseProductApiClient, CaseProductViewModel> {
  
  constructor() {
    super($metadata.CaseProduct, new $apiClients.CaseProductApiClient())
  }
}


export interface CompanyViewModel extends $models.Company {
  companyId: number | null;
  name: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  phone: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  get employees(): ViewModelCollection<PersonViewModel, $models.Person>;
  set employees(value: (PersonViewModel | $models.Person)[] | null);
  altName: string | null;
}
export class CompanyViewModel extends ViewModel<$models.Company, $apiClients.CompanyApiClient, number> implements $models.Company  {
  
  
  public addToEmployees(initialData?: DeepPartial<$models.Person> | null) {
    return this.$addChild('employees', initialData) as PersonViewModel
  }
  
  constructor(initialData?: DeepPartial<$models.Company> | null) {
    super($metadata.Company, new $apiClients.CompanyApiClient(), initialData)
  }
}
defineProps(CompanyViewModel, $metadata.Company)

export class CompanyListViewModel extends ListViewModel<$models.Company, $apiClients.CompanyApiClient, CompanyViewModel> {
  
  constructor() {
    super($metadata.Company, new $apiClients.CompanyApiClient())
  }
}


export interface ComplexModelViewModel extends $models.ComplexModel {
  complexModelId: number | null;
  get tests(): ViewModelCollection<TestViewModel, $models.Test>;
  set tests(value: (TestViewModel | $models.Test)[] | null);
  
  /** 
    Test case for foreign keys without a reference navigation prop.
    This configuration *will* be picked up by EF conventions.
  */
  get childrenWithoutRefNavProp(): ViewModelCollection<ComplexModelDependentViewModel, $models.ComplexModelDependent>;
  set childrenWithoutRefNavProp(value: (ComplexModelDependentViewModel | $models.ComplexModelDependent)[] | null);
  get unmappedCollectionOfMappedModels(): ViewModelCollection<TestViewModel, $models.Test>;
  set unmappedCollectionOfMappedModels(value: (TestViewModel | $models.Test)[] | null);
  singleTestId: number | null;
  
  /** The active Test record for the model. */
  get singleTest(): TestViewModel | null;
  set singleTest(value: TestViewModel | $models.Test | null);
  enumPkId: $models.EnumPkId | null;
  get enumPk(): EnumPkViewModel | null;
  set enumPk(value: EnumPkViewModel | $models.EnumPk | null);
  dateTimeOffset: Temporal.Instant | null;
  dateTimeOffsetNullable: Temporal.Instant | null;
  dateTime: Temporal.PlainDateTime | null;
  dateTimeNullable: Temporal.PlainDateTime | null;
  systemDateOnly: Temporal.PlainDate | null;
  systemTimeOnly: Temporal.PlainTime | null;
  duration: Temporal.Duration | null;
  dateOnlyViaAttribute: Temporal.PlainDateTime | null;
  unmappedSettableString: string | null;
  adminReadableString: string | null;
  
  /** 
    This is a multiline string in an attribute.
    This is a second line in the string.
  */
  restrictedString: string | null;
  
  /** 
    This is a multiline string
     via explicit escaped newline
  */
  restrictInit: string | null;
  adminReadableReferenceNavigationId: number | null;
  get adminReadableReferenceNavigation(): ComplexModelViewModel | null;
  set adminReadableReferenceNavigation(value: ComplexModelViewModel | $models.ComplexModel | null);
  referenceNavigationId: number | null;
  get referenceNavigation(): ComplexModelViewModel | null;
  set referenceNavigation(value: ComplexModelViewModel | $models.ComplexModel | null);
  noAutoIncludeReferenceNavigationId: number | null;
  get noAutoIncludeReferenceNavigation(): ComplexModelViewModel | null;
  set noAutoIncludeReferenceNavigation(value: ComplexModelViewModel | $models.ComplexModel | null);
  noAutoIncludeByClassReferenceNavigationId: number | null;
  get noAutoIncludeByClassReferenceNavigation(): CompanyViewModel | null;
  set noAutoIncludeByClassReferenceNavigation(value: CompanyViewModel | $models.Company | null);
  name: string | null;
  isActive: boolean | null;
  byteArrayProp: string | null;
  string: string | null;
  stringWithDefault: string | null;
  intWithDefault: number | null;
  doubleWithDefault: number | null;
  enumWithDefault: $models.EnumPkId | null;
  color: string | null;
  stringSearchedEqualsInsensitive: string | null;
  stringSearchedEqualsNatural: string | null;
  int: number | null;
  intNullable: number | null;
  decimalNullable: number | null;
  long: number | null;
  guid: string | null;
  guidNullable: string | null;
  uri: string | null;
  intCollection: number[] | null;
  enumCollection: $models.Statuses[] | null;
  jsonObject: $models.WeatherData | null;
  jsonCollection: $models.WeatherData[] | null;
  nonNullNonZeroInt: number | null;
  clientValidationInt: number | null;
  clientValidationString: string | null;
  enumNullable: $models.Statuses | null;
  stringEnum: $models.StringSerializedEnum | null;
  stringEnumNullable: $models.StringSerializedEnum | null;
  readOnlyPrimitiveCollection: string[] | null;
  mutablePrimitiveCollection: string[] | null;
  primitiveEnumerable: string[] | null;
}
export class ComplexModelViewModel extends ViewModel<$models.ComplexModel, $apiClients.ComplexModelApiClient, number> implements $models.ComplexModel  {
  
  static magicNumber = 42
  static magicString = "42"
  static magicEnum = $models.EnumPkId.Value10
  
  
  public addToTests(initialData?: DeepPartial<$models.Test> | null) {
    return this.$addChild('tests', initialData) as TestViewModel
  }
  
  
  public addToChildrenWithoutRefNavProp(initialData?: DeepPartial<$models.ComplexModelDependent> | null) {
    return this.$addChild('childrenWithoutRefNavProp', initialData) as ComplexModelDependentViewModel
  }
  
  public get methodWithManyParams() {
    const methodWithManyParams = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithManyParams,
      (c, singleExternal?: $models.ExternalParent | null, collectionExternal?: $models.ExternalParent[] | null, file?: File | null, strParam?: string | null, stringsParam?: string[] | null, dateTime?: Temporal.PlainDateTime | null, integer?: number | null, boolParam?: boolean | null, enumParam?: $models.Statuses | null, enumsParam?: $models.Statuses[] | null, model?: $models.Test | null, modelCollection?: $models.Test[] | null, uri?: string | null, uris?: string[] | null) => c.methodWithManyParams(this.$primaryKey, singleExternal, collectionExternal, file, strParam, stringsParam, dateTime, integer, boolParam, enumParam, enumsParam, model, modelCollection, uri, uris),
      (c, args: {singleExternal: $models.ExternalParent | null, collectionExternal: $models.ExternalParent[] | null, file: File | null, strParam: string | null, stringsParam: string[] | null, dateTime: Temporal.PlainDateTime | null, integer: number | null, boolParam: boolean | null, enumParam: $models.Statuses | null, enumsParam: $models.Statuses[] | null, model: $models.Test | null, modelCollection: $models.Test[] | null, uri: string | null, uris: string[] | null}) => c.methodWithManyParams(this.$primaryKey, args.singleExternal, args.collectionExternal, args.file, args.strParam, args.stringsParam, args.dateTime, args.integer, args.boolParam, args.enumParam, args.enumsParam, args.model, args.modelCollection, args.uri, args.uris))
    
    Object.defineProperty(this, 'methodWithManyParams', {value: methodWithManyParams});
    return methodWithManyParams
  }
  
  public get methodWithOptionalParams() {
    const methodWithOptionalParams = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithOptionalParams,
      (c, requiredInt: number | null, plainInt?: number | null, nullableInt?: number | null, intWithDefault?: number | null, enumWithDefault?: $models.Statuses | null, stringWithDefault?: string | null, boolWithDefaultAttribute?: boolean | null, optionalObject?: $models.Test | null, optionalObjectCollection?: $models.Test[] | null) => c.methodWithOptionalParams(this.$primaryKey, requiredInt, plainInt, nullableInt, intWithDefault, enumWithDefault, stringWithDefault, boolWithDefaultAttribute, optionalObject, optionalObjectCollection),
      (c, args: {requiredInt: number | null, plainInt: number | null, nullableInt: number | null, intWithDefault: number | null, enumWithDefault: $models.Statuses | null, stringWithDefault: string | null, boolWithDefaultAttribute: boolean | null, optionalObject: $models.Test | null, optionalObjectCollection: $models.Test[] | null}) => c.methodWithOptionalParams(this.$primaryKey, args.requiredInt, args.plainInt, args.nullableInt, args.intWithDefault, args.enumWithDefault, args.stringWithDefault, args.boolWithDefaultAttribute, args.optionalObject, args.optionalObjectCollection))
    
    Object.defineProperty(this, 'methodWithOptionalParams', {value: methodWithOptionalParams});
    return methodWithOptionalParams
  }
  
  public get methodWithDuration() {
    const methodWithDuration = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithDuration,
      (c, duration: Temporal.Duration | null, durationWithDefault?: Temporal.Duration | null, durations?: Temporal.Duration[] | null) => c.methodWithDuration(this.$primaryKey, duration, durationWithDefault, durations),
      (c, args: {duration: Temporal.Duration | null, durationWithDefault: Temporal.Duration | null, durations: Temporal.Duration[] | null}) => c.methodWithDuration(this.$primaryKey, args.duration, args.durationWithDefault, args.durations))
    
    Object.defineProperty(this, 'methodWithDuration', {value: methodWithDuration});
    return methodWithDuration
  }
  
  public get methodWithRequiredAfterOptional() {
    const methodWithRequiredAfterOptional = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithRequiredAfterOptional,
      (c, optionalInt: number | null, singleExternal: $models.ExternalParent | null) => c.methodWithRequiredAfterOptional(this.$primaryKey, optionalInt, singleExternal),
      (c, args: {optionalInt: number | null, singleExternal: $models.ExternalParent | null}) => c.methodWithRequiredAfterOptional(this.$primaryKey, args.optionalInt, args.singleExternal))
    
    Object.defineProperty(this, 'methodWithRequiredAfterOptional', {value: methodWithRequiredAfterOptional});
    return methodWithRequiredAfterOptional
  }
  
  public get instanceGetMethodWithObjParam() {
    const instanceGetMethodWithObjParam = this.$apiClient.$makeCaller(
      this.$metadata.methods.instanceGetMethodWithObjParam,
      (c, obj?: $models.ExternalParent | null) => c.instanceGetMethodWithObjParam(this.$primaryKey, obj),
      (c, args: {obj: $models.ExternalParent | null}) => c.instanceGetMethodWithObjParam(this.$primaryKey, args.obj))
    
    Object.defineProperty(this, 'instanceGetMethodWithObjParam', {value: instanceGetMethodWithObjParam});
    return instanceGetMethodWithObjParam
  }
  
  public get methodWithExternalTypesWithSinglePurpose() {
    const methodWithExternalTypesWithSinglePurpose = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithExternalTypesWithSinglePurpose,
      (c, single?: $models.ExternalParentAsInputOnly | null, collection?: $models.ExternalParentAsInputOnly[] | null) => c.methodWithExternalTypesWithSinglePurpose(this.$primaryKey, single, collection),
      (c, args: {single: $models.ExternalParentAsInputOnly | null, collection: $models.ExternalParentAsInputOnly[] | null}) => c.methodWithExternalTypesWithSinglePurpose(this.$primaryKey, args.single, args.collection))
    
    Object.defineProperty(this, 'methodWithExternalTypesWithSinglePurpose', {value: methodWithExternalTypesWithSinglePurpose});
    return methodWithExternalTypesWithSinglePurpose
  }
  
  public get methodWithOutputOnlyExternalType() {
    const methodWithOutputOnlyExternalType = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithOutputOnlyExternalType,
      (c) => c.methodWithOutputOnlyExternalType(this.$primaryKey),
      (c, args: {}) => c.methodWithOutputOnlyExternalType(this.$primaryKey))
    
    Object.defineProperty(this, 'methodWithOutputOnlyExternalType', {value: methodWithOutputOnlyExternalType});
    return methodWithOutputOnlyExternalType
  }
  
  public get methodWithNodaTime() {
    const methodWithNodaTime = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithNodaTime,
      (c, values?: $models.NodaTimeValues | null, instant?: Temporal.Instant | null) => c.methodWithNodaTime(this.$primaryKey, values, instant),
      (c, args: {values: $models.NodaTimeValues | null, instant: Temporal.Instant | null}) => c.methodWithNodaTime(this.$primaryKey, args.values, args.instant))
    
    Object.defineProperty(this, 'methodWithNodaTime', {value: methodWithNodaTime});
    return methodWithNodaTime
  }
  
  public get methodWithOutputOnlyExternalType2() {
    const methodWithOutputOnlyExternalType2 = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithOutputOnlyExternalType2,
      (c) => c.methodWithOutputOnlyExternalType2(this.$primaryKey),
      (c, args: {}) => c.methodWithOutputOnlyExternalType2(this.$primaryKey))
    
    Object.defineProperty(this, 'methodWithOutputOnlyExternalType2', {value: methodWithOutputOnlyExternalType2});
    return methodWithOutputOnlyExternalType2
  }
  
  public get methodWithOutputOnlyExternalType3() {
    const methodWithOutputOnlyExternalType3 = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithOutputOnlyExternalType3,
      (c) => c.methodWithOutputOnlyExternalType3(this.$primaryKey),
      (c, args: {}) => c.methodWithOutputOnlyExternalType3(this.$primaryKey))
    
    Object.defineProperty(this, 'methodWithOutputOnlyExternalType3', {value: methodWithOutputOnlyExternalType3});
    return methodWithOutputOnlyExternalType3
  }
  
  public get methodWithInputOutputOnlyExternalTypeWithRequiredNonscalarProp() {
    const methodWithInputOutputOnlyExternalTypeWithRequiredNonscalarProp = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithInputOutputOnlyExternalTypeWithRequiredNonscalarProp,
      (c, i?: $models.InputOutputOnlyExternalTypeWithRequiredNonscalarProp | null) => c.methodWithInputOutputOnlyExternalTypeWithRequiredNonscalarProp(this.$primaryKey, i),
      (c, args: {i: $models.InputOutputOnlyExternalTypeWithRequiredNonscalarProp | null}) => c.methodWithInputOutputOnlyExternalTypeWithRequiredNonscalarProp(this.$primaryKey, args.i))
    
    Object.defineProperty(this, 'methodWithInputOutputOnlyExternalTypeWithRequiredNonscalarProp', {value: methodWithInputOutputOnlyExternalTypeWithRequiredNonscalarProp});
    return methodWithInputOutputOnlyExternalTypeWithRequiredNonscalarProp
  }
  
  public get methodWithSingleFileParameter() {
    const methodWithSingleFileParameter = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithSingleFileParameter,
      (c, file?: File | null) => c.methodWithSingleFileParameter(this.$primaryKey, file),
      (c, args: {file: File | null}) => c.methodWithSingleFileParameter(this.$primaryKey, args.file))
    
    Object.defineProperty(this, 'methodWithSingleFileParameter', {value: methodWithSingleFileParameter});
    return methodWithSingleFileParameter
  }
  
  public get methodWithMultiFileParameter() {
    const methodWithMultiFileParameter = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithMultiFileParameter,
      (c, files?: File[] | null) => c.methodWithMultiFileParameter(this.$primaryKey, files),
      (c, args: {files: File[] | null}) => c.methodWithMultiFileParameter(this.$primaryKey, args.files))
    
    Object.defineProperty(this, 'methodWithMultiFileParameter', {value: methodWithMultiFileParameter});
    return methodWithMultiFileParameter
  }
  
  public get methodWithMultiFileParameterConcrete() {
    const methodWithMultiFileParameterConcrete = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithMultiFileParameterConcrete,
      (c, files?: File[] | null) => c.methodWithMultiFileParameterConcrete(this.$primaryKey, files),
      (c, args: {files: File[] | null}) => c.methodWithMultiFileParameterConcrete(this.$primaryKey, args.files))
    
    Object.defineProperty(this, 'methodWithMultiFileParameterConcrete', {value: methodWithMultiFileParameterConcrete});
    return methodWithMultiFileParameterConcrete
  }
  
  public get methodWithMultiFileParameterConcreteParam() {
    const methodWithMultiFileParameterConcreteParam = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithMultiFileParameterConcreteParam,
      (c, files?: File[] | null) => c.methodWithMultiFileParameterConcreteParam(this.$primaryKey, files),
      (c, args: {files: File[] | null}) => c.methodWithMultiFileParameterConcreteParam(this.$primaryKey, args.files))
    
    Object.defineProperty(this, 'methodWithMultiFileParameterConcreteParam', {value: methodWithMultiFileParameterConcreteParam});
    return methodWithMultiFileParameterConcreteParam
  }
  
  public get methodWithMultiFileParameterList() {
    const methodWithMultiFileParameterList = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithMultiFileParameterList,
      (c, files?: File[] | null) => c.methodWithMultiFileParameterList(this.$primaryKey, files),
      (c, args: {files: File[] | null}) => c.methodWithMultiFileParameterList(this.$primaryKey, args.files))
    
    Object.defineProperty(this, 'methodWithMultiFileParameterList', {value: methodWithMultiFileParameterList});
    return methodWithMultiFileParameterList
  }
  
  public get methodWithMultiFileParameterListConcrete() {
    const methodWithMultiFileParameterListConcrete = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithMultiFileParameterListConcrete,
      (c, files?: File[] | null) => c.methodWithMultiFileParameterListConcrete(this.$primaryKey, files),
      (c, args: {files: File[] | null}) => c.methodWithMultiFileParameterListConcrete(this.$primaryKey, args.files))
    
    Object.defineProperty(this, 'methodWithMultiFileParameterListConcrete', {value: methodWithMultiFileParameterListConcrete});
    return methodWithMultiFileParameterListConcrete
  }
  
  public get methodWithMultiFileParameterListConcreteParam() {
    const methodWithMultiFileParameterListConcreteParam = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithMultiFileParameterListConcreteParam,
      (c, files?: File[] | null) => c.methodWithMultiFileParameterListConcreteParam(this.$primaryKey, files),
      (c, args: {files: File[] | null}) => c.methodWithMultiFileParameterListConcreteParam(this.$primaryKey, args.files))
    
    Object.defineProperty(this, 'methodWithMultiFileParameterListConcreteParam', {value: methodWithMultiFileParameterListConcreteParam});
    return methodWithMultiFileParameterListConcreteParam
  }
  
  public get methodWithDictionariesType() {
    const methodWithDictionariesType = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithDictionariesType,
      (c, values?: $models.Dictionaries | null) => c.methodWithDictionariesType(this.$primaryKey, values),
      (c, args: {values: $models.Dictionaries | null}) => c.methodWithDictionariesType(this.$primaryKey, args.values))
    
    Object.defineProperty(this, 'methodWithDictionariesType', {value: methodWithDictionariesType});
    return methodWithDictionariesType
  }
  
  public get downloadAttachment() {
    const downloadAttachment = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachment,
      (c) => c.downloadAttachment(this.$primaryKey),
      (c, args: {}) => c.downloadAttachment(this.$primaryKey))
    
    Object.defineProperty(this, 'downloadAttachment', {value: downloadAttachment});
    return downloadAttachment
  }
  
  public get downloadAttachment_VaryByteArray() {
    const downloadAttachment_VaryByteArray = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachment_VaryByteArray,
      (c) => c.downloadAttachment_VaryByteArray(this.$primaryKey, this.byteArrayProp),
      (c, args: {}) => c.downloadAttachment_VaryByteArray(this.$primaryKey, this.byteArrayProp))
    
    Object.defineProperty(this, 'downloadAttachment_VaryByteArray', {value: downloadAttachment_VaryByteArray});
    return downloadAttachment_VaryByteArray
  }
  
  public get downloadAttachment_VaryDate() {
    const downloadAttachment_VaryDate = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachment_VaryDate,
      (c) => c.downloadAttachment_VaryDate(this.$primaryKey, this.dateTimeOffset),
      (c, args: {}) => c.downloadAttachment_VaryDate(this.$primaryKey, this.dateTimeOffset))
    
    Object.defineProperty(this, 'downloadAttachment_VaryDate', {value: downloadAttachment_VaryDate});
    return downloadAttachment_VaryDate
  }
  
  public get downloadAttachment_VaryString() {
    const downloadAttachment_VaryString = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachment_VaryString,
      (c) => c.downloadAttachment_VaryString(this.$primaryKey, this.name),
      (c, args: {}) => c.downloadAttachment_VaryString(this.$primaryKey, this.name))
    
    Object.defineProperty(this, 'downloadAttachment_VaryString', {value: downloadAttachment_VaryString});
    return downloadAttachment_VaryString
  }
  
  public get downloadAttachment_VaryStringCustomCache() {
    const downloadAttachment_VaryStringCustomCache = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachment_VaryStringCustomCache,
      (c) => c.downloadAttachment_VaryStringCustomCache(this.$primaryKey, this.name),
      (c, args: {}) => c.downloadAttachment_VaryStringCustomCache(this.$primaryKey, this.name))
    
    Object.defineProperty(this, 'downloadAttachment_VaryStringCustomCache', {value: downloadAttachment_VaryStringCustomCache});
    return downloadAttachment_VaryStringCustomCache
  }
  
  public get downloadAttachment_VaryStringNoCache() {
    const downloadAttachment_VaryStringNoCache = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachment_VaryStringNoCache,
      (c) => c.downloadAttachment_VaryStringNoCache(this.$primaryKey, this.name),
      (c, args: {}) => c.downloadAttachment_VaryStringNoCache(this.$primaryKey, this.name))
    
    Object.defineProperty(this, 'downloadAttachment_VaryStringNoCache', {value: downloadAttachment_VaryStringNoCache});
    return downloadAttachment_VaryStringNoCache
  }
  
  public get downloadAttachment_VaryInt() {
    const downloadAttachment_VaryInt = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachment_VaryInt,
      (c) => c.downloadAttachment_VaryInt(this.$primaryKey, this.int),
      (c, args: {}) => c.downloadAttachment_VaryInt(this.$primaryKey, this.int))
    
    Object.defineProperty(this, 'downloadAttachment_VaryInt', {value: downloadAttachment_VaryInt});
    return downloadAttachment_VaryInt
  }
  
  public get downloadAttachment_VaryGuid() {
    const downloadAttachment_VaryGuid = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachment_VaryGuid,
      (c) => c.downloadAttachment_VaryGuid(this.$primaryKey, this.guid),
      (c, args: {}) => c.downloadAttachment_VaryGuid(this.$primaryKey, this.guid))
    
    Object.defineProperty(this, 'downloadAttachment_VaryGuid', {value: downloadAttachment_VaryGuid});
    return downloadAttachment_VaryGuid
  }
  
  public get downloadAttachmentItemResult() {
    const downloadAttachmentItemResult = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachmentItemResult,
      (c) => c.downloadAttachmentItemResult(this.$primaryKey),
      (c, args: {}) => c.downloadAttachmentItemResult(this.$primaryKey))
    
    Object.defineProperty(this, 'downloadAttachmentItemResult', {value: downloadAttachmentItemResult});
    return downloadAttachmentItemResult
  }
  
  public get downloadAttachmentSlow() {
    const downloadAttachmentSlow = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachmentSlow,
      (c) => c.downloadAttachmentSlow(this.$primaryKey),
      (c, args: {}) => c.downloadAttachmentSlow(this.$primaryKey))
    
    Object.defineProperty(this, 'downloadAttachmentSlow', {value: downloadAttachmentSlow});
    return downloadAttachmentSlow
  }
  
  public get downloadAttachmentFails() {
    const downloadAttachmentFails = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachmentFails,
      (c) => c.downloadAttachmentFails(this.$primaryKey),
      (c, args: {}) => c.downloadAttachmentFails(this.$primaryKey))
    
    Object.defineProperty(this, 'downloadAttachmentFails', {value: downloadAttachmentFails});
    return downloadAttachmentFails
  }
  
  public get returnsListResult() {
    const returnsListResult = this.$apiClient.$makeCaller(
      this.$metadata.methods.returnsListResult,
      (c) => c.returnsListResult(this.$primaryKey),
      (c, args: {}) => c.returnsListResult(this.$primaryKey))
    
    Object.defineProperty(this, 'returnsListResult', {value: returnsListResult});
    return returnsListResult
  }
  
  public get methodWithOptionalCancellationToken() {
    const methodWithOptionalCancellationToken = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithOptionalCancellationToken,
      (c, q?: string | null) => c.methodWithOptionalCancellationToken(this.$primaryKey, q),
      (c, args: {q: string | null}) => c.methodWithOptionalCancellationToken(this.$primaryKey, args.q))
    
    Object.defineProperty(this, 'methodWithOptionalCancellationToken', {value: methodWithOptionalCancellationToken});
    return methodWithOptionalCancellationToken
  }
  
  public get postWithImplicitDiParameters() {
    const postWithImplicitDiParameters = this.$apiClient.$makeCaller(
      this.$metadata.methods.postWithImplicitDiParameters,
      (c, input?: $models.ExternalTypeWithDtoProp | null) => c.postWithImplicitDiParameters(this.$primaryKey, input),
      (c, args: {input: $models.ExternalTypeWithDtoProp | null}) => c.postWithImplicitDiParameters(this.$primaryKey, args.input))
    
    Object.defineProperty(this, 'postWithImplicitDiParameters', {value: postWithImplicitDiParameters});
    return postWithImplicitDiParameters
  }
  
  public get methodWithOptionalEnumParam() {
    const methodWithOptionalEnumParam = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithOptionalEnumParam,
      (c, status?: $models.Statuses | null) => c.methodWithOptionalEnumParam(this.$primaryKey, status),
      (c, args: {status: $models.Statuses | null}) => c.methodWithOptionalEnumParam(this.$primaryKey, args.status))
    
    Object.defineProperty(this, 'methodWithOptionalEnumParam', {value: methodWithOptionalEnumParam});
    return methodWithOptionalEnumParam
  }
  
  public get externalTypeWithDtoProp() {
    const externalTypeWithDtoProp = this.$apiClient.$makeCaller(
      this.$metadata.methods.externalTypeWithDtoProp,
      (c, input?: $models.ExternalTypeWithDtoProp | null) => c.externalTypeWithDtoProp(this.$primaryKey, input),
      (c, args: {input: $models.ExternalTypeWithDtoProp | null}) => c.externalTypeWithDtoProp(this.$primaryKey, args.input))
    
    Object.defineProperty(this, 'externalTypeWithDtoProp', {value: externalTypeWithDtoProp});
    return externalTypeWithDtoProp
  }
  
  public get customDto() {
    const customDto = this.$apiClient.$makeCaller(
      this.$metadata.methods.customDto,
      (c, input?: $models.CaseDtoStandalone | null) => c.customDto(this.$primaryKey, input),
      (c, args: {input: $models.CaseDtoStandalone | null}) => c.customDto(this.$primaryKey, args.input))
    
    Object.defineProperty(this, 'customDto', {value: customDto});
    return customDto
  }
  
  public get sameMethodNameAsMethodOnDifferentType() {
    const sameMethodNameAsMethodOnDifferentType = this.$apiClient.$makeCaller(
      this.$metadata.methods.sameMethodNameAsMethodOnDifferentType,
      (c, input?: $models.CaseDtoStandalone | null) => c.sameMethodNameAsMethodOnDifferentType(this.$primaryKey, input),
      (c, args: {input: $models.CaseDtoStandalone | null}) => c.sameMethodNameAsMethodOnDifferentType(this.$primaryKey, args.input))
    
    Object.defineProperty(this, 'sameMethodNameAsMethodOnDifferentType', {value: sameMethodNameAsMethodOnDifferentType});
    return sameMethodNameAsMethodOnDifferentType
  }
  
  public get methodWithPositionRecord() {
    const methodWithPositionRecord = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithPositionRecord,
      (c, rec?: $models.PositionalRecord | null) => c.methodWithPositionRecord(this.$primaryKey, rec),
      (c, args: {rec: $models.PositionalRecord | null}) => c.methodWithPositionRecord(this.$primaryKey, args.rec))
    
    Object.defineProperty(this, 'methodWithPositionRecord', {value: methodWithPositionRecord});
    return methodWithPositionRecord
  }
  
  public get methodWithInitRecord() {
    const methodWithInitRecord = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithInitRecord,
      (c, rec?: $models.InitRecordWithDefaultCtor | null) => c.methodWithInitRecord(this.$primaryKey, rec),
      (c, args: {rec: $models.InitRecordWithDefaultCtor | null}) => c.methodWithInitRecord(this.$primaryKey, args.rec))
    
    Object.defineProperty(this, 'methodWithInitRecord', {value: methodWithInitRecord});
    return methodWithInitRecord
  }
  
  public get methodWithValidationExplicitOff() {
    const methodWithValidationExplicitOff = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithValidationExplicitOff,
      (c, target: $models.ValidationTarget | null) => c.methodWithValidationExplicitOff(this.$primaryKey, target),
      (c, args: {target: $models.ValidationTarget | null}) => c.methodWithValidationExplicitOff(this.$primaryKey, args.target))
    
    Object.defineProperty(this, 'methodWithValidationExplicitOff', {value: methodWithValidationExplicitOff});
    return methodWithValidationExplicitOff
  }
  
  public get methodWithValidationExplicitOn() {
    const methodWithValidationExplicitOn = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithValidationExplicitOn,
      (c, target: $models.ValidationTarget | null) => c.methodWithValidationExplicitOn(this.$primaryKey, target),
      (c, args: {target: $models.ValidationTarget | null}) => c.methodWithValidationExplicitOn(this.$primaryKey, args.target))
    
    Object.defineProperty(this, 'methodWithValidationExplicitOn', {value: methodWithValidationExplicitOn});
    return methodWithValidationExplicitOn
  }
  
  constructor(initialData?: DeepPartial<$models.ComplexModel> | null) {
    super($metadata.ComplexModel, new $apiClients.ComplexModelApiClient(), initialData)
  }
}
defineProps(ComplexModelViewModel, $metadata.ComplexModel)

export class ComplexModelListViewModel extends ListViewModel<$models.ComplexModel, $apiClients.ComplexModelApiClient, ComplexModelViewModel> {
  
  static magicNumber = 42
  static magicString = "42"
  static magicEnum = $models.EnumPkId.Value10
  
  public get methodWithStringArrayParameterAndReturn() {
    const methodWithStringArrayParameterAndReturn = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithStringArrayParameterAndReturn,
      (c, strings?: string[] | null) => c.methodWithStringArrayParameterAndReturn(strings),
      (c, args: {strings: string[] | null}) => c.methodWithStringArrayParameterAndReturn(args.strings))
    
    Object.defineProperty(this, 'methodWithStringArrayParameterAndReturn', {value: methodWithStringArrayParameterAndReturn});
    return methodWithStringArrayParameterAndReturn
  }
  
  public get getMethodWithOptionalCollection() {
    const getMethodWithOptionalCollection = this.$apiClient.$makeCaller(
      this.$metadata.methods.getMethodWithOptionalCollection,
      (c, ids?: number[] | null) => c.getMethodWithOptionalCollection(ids),
      (c, args: {ids: number[] | null}) => c.getMethodWithOptionalCollection(args.ids))
    
    Object.defineProperty(this, 'getMethodWithOptionalCollection', {value: getMethodWithOptionalCollection});
    return getMethodWithOptionalCollection
  }
  
  public get downloadAttachmentStatic() {
    const downloadAttachmentStatic = this.$apiClient.$makeCaller(
      this.$metadata.methods.downloadAttachmentStatic,
      (c) => c.downloadAttachmentStatic(),
      (c, args: {}) => c.downloadAttachmentStatic())
    
    Object.defineProperty(this, 'downloadAttachmentStatic', {value: downloadAttachmentStatic});
    return downloadAttachmentStatic
  }
  
  public get hasTopLevelParamWithSameNameAsObjectProp() {
    const hasTopLevelParamWithSameNameAsObjectProp = this.$apiClient.$makeCaller(
      this.$metadata.methods.hasTopLevelParamWithSameNameAsObjectProp,
      (c, complexModelId?: number | null, model?: $models.ComplexModel | null) => c.hasTopLevelParamWithSameNameAsObjectProp(complexModelId, model),
      (c, args: {complexModelId: number | null, model: $models.ComplexModel | null}) => c.hasTopLevelParamWithSameNameAsObjectProp(args.complexModelId, args.model))
    
    Object.defineProperty(this, 'hasTopLevelParamWithSameNameAsObjectProp', {value: hasTopLevelParamWithSameNameAsObjectProp});
    return hasTopLevelParamWithSameNameAsObjectProp
  }
  
  constructor() {
    super($metadata.ComplexModel, new $apiClients.ComplexModelApiClient())
  }
}


export interface ComplexModelDependentViewModel extends $models.ComplexModelDependent {
  id: number | null;
  parentId: number | null;
  name: string | null;
}
export class ComplexModelDependentViewModel extends ViewModel<$models.ComplexModelDependent, $apiClients.ComplexModelDependentApiClient, number> implements $models.ComplexModelDependent  {
  
  public get sameMethodNameAsMethodOnDifferentType() {
    const sameMethodNameAsMethodOnDifferentType = this.$apiClient.$makeCaller(
      this.$metadata.methods.sameMethodNameAsMethodOnDifferentType,
      (c, input?: $models.CaseDtoStandalone | null) => c.sameMethodNameAsMethodOnDifferentType(this.$primaryKey, input),
      (c, args: {input: $models.CaseDtoStandalone | null}) => c.sameMethodNameAsMethodOnDifferentType(this.$primaryKey, args.input))
    
    Object.defineProperty(this, 'sameMethodNameAsMethodOnDifferentType', {value: sameMethodNameAsMethodOnDifferentType});
    return sameMethodNameAsMethodOnDifferentType
  }
  
  constructor(initialData?: DeepPartial<$models.ComplexModelDependent> | null) {
    super($metadata.ComplexModelDependent, new $apiClients.ComplexModelDependentApiClient(), initialData)
  }
}
defineProps(ComplexModelDependentViewModel, $metadata.ComplexModelDependent)

export class ComplexModelDependentListViewModel extends ListViewModel<$models.ComplexModelDependent, $apiClients.ComplexModelDependentApiClient, ComplexModelDependentViewModel> {
  
  constructor() {
    super($metadata.ComplexModelDependent, new $apiClients.ComplexModelDependentApiClient())
  }
}


export interface CourseViewModel extends $models.Course {
  courseId: number | null;
  name: string | null;
  studentId: number | null;
  get student(): StudentViewModel | null;
  set student(value: StudentViewModel | $models.Student | null);
}
export class CourseViewModel extends ViewModel<$models.Course, $apiClients.CourseApiClient, number> implements $models.Course  {
  
  constructor(initialData?: DeepPartial<$models.Course> | null) {
    super($metadata.Course, new $apiClients.CourseApiClient(), initialData)
  }
}
defineProps(CourseViewModel, $metadata.Course)

export class CourseListViewModel extends ListViewModel<$models.Course, $apiClients.CourseApiClient, CourseViewModel> {
  
  constructor() {
    super($metadata.Course, new $apiClients.CourseApiClient())
  }
}


export interface DateOnlyPkViewModel extends $models.DateOnlyPk {
  dateOnlyPkId: Temporal.PlainDate | null;
  name: string | null;
}
export class DateOnlyPkViewModel extends ViewModel<$models.DateOnlyPk, $apiClients.DateOnlyPkApiClient, Temporal.PlainDate> implements $models.DateOnlyPk  {
  
  constructor(initialData?: DeepPartial<$models.DateOnlyPk> | null) {
    super($metadata.DateOnlyPk, new $apiClients.DateOnlyPkApiClient(), initialData)
  }
}
defineProps(DateOnlyPkViewModel, $metadata.DateOnlyPk)

export class DateOnlyPkListViewModel extends ListViewModel<$models.DateOnlyPk, $apiClients.DateOnlyPkApiClient, DateOnlyPkViewModel> {
  
  constructor() {
    super($metadata.DateOnlyPk, new $apiClients.DateOnlyPkApiClient())
  }
}


export interface DateTimeOffsetPkViewModel extends $models.DateTimeOffsetPk {
  dateTimeOffsetPkId: Temporal.Instant | null;
  name: string | null;
}
export class DateTimeOffsetPkViewModel extends ViewModel<$models.DateTimeOffsetPk, $apiClients.DateTimeOffsetPkApiClient, Temporal.Instant> implements $models.DateTimeOffsetPk  {
  
  constructor(initialData?: DeepPartial<$models.DateTimeOffsetPk> | null) {
    super($metadata.DateTimeOffsetPk, new $apiClients.DateTimeOffsetPkApiClient(), initialData)
  }
}
defineProps(DateTimeOffsetPkViewModel, $metadata.DateTimeOffsetPk)

export class DateTimeOffsetPkListViewModel extends ListViewModel<$models.DateTimeOffsetPk, $apiClients.DateTimeOffsetPkApiClient, DateTimeOffsetPkViewModel> {
  
  constructor() {
    super($metadata.DateTimeOffsetPk, new $apiClients.DateTimeOffsetPkApiClient())
  }
}


export interface DateTimePkViewModel extends $models.DateTimePk {
  dateTimePkId: Temporal.PlainDateTime | null;
  name: string | null;
}
export class DateTimePkViewModel extends ViewModel<$models.DateTimePk, $apiClients.DateTimePkApiClient, Temporal.PlainDateTime> implements $models.DateTimePk  {
  
  constructor(initialData?: DeepPartial<$models.DateTimePk> | null) {
    super($metadata.DateTimePk, new $apiClients.DateTimePkApiClient(), initialData)
  }
}
defineProps(DateTimePkViewModel, $metadata.DateTimePk)

export class DateTimePkListViewModel extends ListViewModel<$models.DateTimePk, $apiClients.DateTimePkApiClient, DateTimePkViewModel> {
  
  constructor() {
    super($metadata.DateTimePk, new $apiClients.DateTimePkApiClient())
  }
}


export interface EnumPkViewModel extends $models.EnumPk {
  enumPkId: $models.EnumPkId | null;
  name: string | null;
}
export class EnumPkViewModel extends ViewModel<$models.EnumPk, $apiClients.EnumPkApiClient, $models.EnumPkId> implements $models.EnumPk  {
  
  constructor(initialData?: DeepPartial<$models.EnumPk> | null) {
    super($metadata.EnumPk, new $apiClients.EnumPkApiClient(), initialData)
  }
}
defineProps(EnumPkViewModel, $metadata.EnumPk)

export class EnumPkListViewModel extends ListViewModel<$models.EnumPk, $apiClients.EnumPkApiClient, EnumPkViewModel> {
  
  constructor() {
    super($metadata.EnumPk, new $apiClients.EnumPkApiClient())
  }
}


export interface MultipleParentsViewModel extends $models.MultipleParents {
  id: number | null;
  parent1Id: number | null;
  get parent1(): Parent1ViewModel | null;
  set parent1(value: Parent1ViewModel | $models.Parent1 | null);
  parent2Id: number | null;
  get parent2(): Parent2ViewModel | null;
  set parent2(value: Parent2ViewModel | $models.Parent2 | null);
}
export class MultipleParentsViewModel extends ViewModel<$models.MultipleParents, $apiClients.MultipleParentsApiClient, number> implements $models.MultipleParents  {
  
  constructor(initialData?: DeepPartial<$models.MultipleParents> | null) {
    super($metadata.MultipleParents, new $apiClients.MultipleParentsApiClient(), initialData)
  }
}
defineProps(MultipleParentsViewModel, $metadata.MultipleParents)

export class MultipleParentsListViewModel extends ListViewModel<$models.MultipleParents, $apiClients.MultipleParentsApiClient, MultipleParentsViewModel> {
  
  constructor() {
    super($metadata.MultipleParents, new $apiClients.MultipleParentsApiClient())
  }
}


export interface OneToOneManyChildrenViewModel extends $models.OneToOneManyChildren {
  id: number | null;
  oneToOneParentId: number | null;
  get oneToOneParent(): OneToOneParentViewModel | null;
  set oneToOneParent(value: OneToOneParentViewModel | $models.OneToOneParent | null);
}
export class OneToOneManyChildrenViewModel extends ViewModel<$models.OneToOneManyChildren, $apiClients.OneToOneManyChildrenApiClient, number> implements $models.OneToOneManyChildren  {
  
  constructor(initialData?: DeepPartial<$models.OneToOneManyChildren> | null) {
    super($metadata.OneToOneManyChildren, new $apiClients.OneToOneManyChildrenApiClient(), initialData)
  }
}
defineProps(OneToOneManyChildrenViewModel, $metadata.OneToOneManyChildren)

export class OneToOneManyChildrenListViewModel extends ListViewModel<$models.OneToOneManyChildren, $apiClients.OneToOneManyChildrenApiClient, OneToOneManyChildrenViewModel> {
  
  constructor() {
    super($metadata.OneToOneManyChildren, new $apiClients.OneToOneManyChildrenApiClient())
  }
}


export interface OneToOneParentViewModel extends $models.OneToOneParent {
  id: number | null;
  get sharedKeyChild1(): OneToOneSharedKeyChild1ViewModel | null;
  set sharedKeyChild1(value: OneToOneSharedKeyChild1ViewModel | $models.OneToOneSharedKeyChild1 | null);
  get sharedKeyChild2(): OneToOneSharedKeyChild2ViewModel | null;
  set sharedKeyChild2(value: OneToOneSharedKeyChild2ViewModel | $models.OneToOneSharedKeyChild2 | null);
  get separateKeyChild(): OneToOneSeparateKeyChildViewModel | null;
  set separateKeyChild(value: OneToOneSeparateKeyChildViewModel | $models.OneToOneSeparateKeyChild | null);
  get separateKeyChildNoIp(): OneToOneSeparateKeyChildViewModel | null;
  set separateKeyChildNoIp(value: OneToOneSeparateKeyChildViewModel | $models.OneToOneSeparateKeyChild | null);
  get manyChildren(): ViewModelCollection<OneToOneManyChildrenViewModel, $models.OneToOneManyChildren>;
  set manyChildren(value: (OneToOneManyChildrenViewModel | $models.OneToOneManyChildren)[] | null);
}
export class OneToOneParentViewModel extends ViewModel<$models.OneToOneParent, $apiClients.OneToOneParentApiClient, number> implements $models.OneToOneParent  {
  
  
  public addToManyChildren(initialData?: DeepPartial<$models.OneToOneManyChildren> | null) {
    return this.$addChild('manyChildren', initialData) as OneToOneManyChildrenViewModel
  }
  
  constructor(initialData?: DeepPartial<$models.OneToOneParent> | null) {
    super($metadata.OneToOneParent, new $apiClients.OneToOneParentApiClient(), initialData)
  }
}
defineProps(OneToOneParentViewModel, $metadata.OneToOneParent)

export class OneToOneParentListViewModel extends ListViewModel<$models.OneToOneParent, $apiClients.OneToOneParentApiClient, OneToOneParentViewModel> {
  
  constructor() {
    super($metadata.OneToOneParent, new $apiClients.OneToOneParentApiClient())
  }
}


export interface OneToOneSeparateKeyChildViewModel extends $models.OneToOneSeparateKeyChild {
  id: number | null;
  parentId: number | null;
  get parent(): OneToOneParentViewModel | null;
  set parent(value: OneToOneParentViewModel | $models.OneToOneParent | null);
}
export class OneToOneSeparateKeyChildViewModel extends ViewModel<$models.OneToOneSeparateKeyChild, $apiClients.OneToOneSeparateKeyChildApiClient, number> implements $models.OneToOneSeparateKeyChild  {
  
  constructor(initialData?: DeepPartial<$models.OneToOneSeparateKeyChild> | null) {
    super($metadata.OneToOneSeparateKeyChild, new $apiClients.OneToOneSeparateKeyChildApiClient(), initialData)
  }
}
defineProps(OneToOneSeparateKeyChildViewModel, $metadata.OneToOneSeparateKeyChild)

export class OneToOneSeparateKeyChildListViewModel extends ListViewModel<$models.OneToOneSeparateKeyChild, $apiClients.OneToOneSeparateKeyChildApiClient, OneToOneSeparateKeyChildViewModel> {
  
  constructor() {
    super($metadata.OneToOneSeparateKeyChild, new $apiClients.OneToOneSeparateKeyChildApiClient())
  }
}


export interface OneToOneSharedKeyChild1ViewModel extends $models.OneToOneSharedKeyChild1 {
  parentId: number | null;
  get parent(): OneToOneParentViewModel | null;
  set parent(value: OneToOneParentViewModel | $models.OneToOneParent | null);
}
export class OneToOneSharedKeyChild1ViewModel extends ViewModel<$models.OneToOneSharedKeyChild1, $apiClients.OneToOneSharedKeyChild1ApiClient, number> implements $models.OneToOneSharedKeyChild1  {
  
  constructor(initialData?: DeepPartial<$models.OneToOneSharedKeyChild1> | null) {
    super($metadata.OneToOneSharedKeyChild1, new $apiClients.OneToOneSharedKeyChild1ApiClient(), initialData)
  }
}
defineProps(OneToOneSharedKeyChild1ViewModel, $metadata.OneToOneSharedKeyChild1)

export class OneToOneSharedKeyChild1ListViewModel extends ListViewModel<$models.OneToOneSharedKeyChild1, $apiClients.OneToOneSharedKeyChild1ApiClient, OneToOneSharedKeyChild1ViewModel> {
  
  constructor() {
    super($metadata.OneToOneSharedKeyChild1, new $apiClients.OneToOneSharedKeyChild1ApiClient())
  }
}


export interface OneToOneSharedKeyChild2ViewModel extends $models.OneToOneSharedKeyChild2 {
  parentId: number | null;
  get parent(): OneToOneParentViewModel | null;
  set parent(value: OneToOneParentViewModel | $models.OneToOneParent | null);
}
export class OneToOneSharedKeyChild2ViewModel extends ViewModel<$models.OneToOneSharedKeyChild2, $apiClients.OneToOneSharedKeyChild2ApiClient, number> implements $models.OneToOneSharedKeyChild2  {
  
  constructor(initialData?: DeepPartial<$models.OneToOneSharedKeyChild2> | null) {
    super($metadata.OneToOneSharedKeyChild2, new $apiClients.OneToOneSharedKeyChild2ApiClient(), initialData)
  }
}
defineProps(OneToOneSharedKeyChild2ViewModel, $metadata.OneToOneSharedKeyChild2)

export class OneToOneSharedKeyChild2ListViewModel extends ListViewModel<$models.OneToOneSharedKeyChild2, $apiClients.OneToOneSharedKeyChild2ApiClient, OneToOneSharedKeyChild2ViewModel> {
  
  constructor() {
    super($metadata.OneToOneSharedKeyChild2, new $apiClients.OneToOneSharedKeyChild2ApiClient())
  }
}


export interface Parent1ViewModel extends $models.Parent1 {
  id: number | null;
  get children(): ViewModelCollection<MultipleParentsViewModel, $models.MultipleParents>;
  set children(value: (MultipleParentsViewModel | $models.MultipleParents)[] | null);
}
export class Parent1ViewModel extends ViewModel<$models.Parent1, $apiClients.Parent1ApiClient, number> implements $models.Parent1  {
  
  
  public addToChildren(initialData?: DeepPartial<$models.MultipleParents> | null) {
    return this.$addChild('children', initialData) as MultipleParentsViewModel
  }
  
  constructor(initialData?: DeepPartial<$models.Parent1> | null) {
    super($metadata.Parent1, new $apiClients.Parent1ApiClient(), initialData)
  }
}
defineProps(Parent1ViewModel, $metadata.Parent1)

export class Parent1ListViewModel extends ListViewModel<$models.Parent1, $apiClients.Parent1ApiClient, Parent1ViewModel> {
  
  constructor() {
    super($metadata.Parent1, new $apiClients.Parent1ApiClient())
  }
}


export interface Parent2ViewModel extends $models.Parent2 {
  id: number | null;
  get children(): ViewModelCollection<MultipleParentsViewModel, $models.MultipleParents>;
  set children(value: (MultipleParentsViewModel | $models.MultipleParents)[] | null);
}
export class Parent2ViewModel extends ViewModel<$models.Parent2, $apiClients.Parent2ApiClient, number> implements $models.Parent2  {
  
  
  public addToChildren(initialData?: DeepPartial<$models.MultipleParents> | null) {
    return this.$addChild('children', initialData) as MultipleParentsViewModel
  }
  
  constructor(initialData?: DeepPartial<$models.Parent2> | null) {
    super($metadata.Parent2, new $apiClients.Parent2ApiClient(), initialData)
  }
}
defineProps(Parent2ViewModel, $metadata.Parent2)

export class Parent2ListViewModel extends ListViewModel<$models.Parent2, $apiClients.Parent2ApiClient, Parent2ViewModel> {
  
  constructor() {
    super($metadata.Parent2, new $apiClients.Parent2ApiClient())
  }
}


export interface PersonViewModel extends $models.Person {
  
  /** ID for the person object. */
  personId: number | null;
  
  /** Title of the person, Mr. Mrs, etc. */
  title: $models.Titles | null;
  
  /** First name of the person. */
  firstName: string | null;
  
  /** Last name of the person */
  lastName: string | null;
  
  /** Email address of the person */
  email: string | null;
  secretPhrase: string | null;
  
  /** Genetic Gender of the person. */
  gender: $models.Genders | null;
  
  /** List of cases assigned to the person */
  get casesAssigned(): ViewModelCollection<CaseViewModel, $models.Case>;
  set casesAssigned(value: (CaseViewModel | $models.Case)[] | null);
  
  /** List of cases reported by the person. */
  get casesReported(): ViewModelCollection<CaseViewModel, $models.Case>;
  set casesReported(value: (CaseViewModel | $models.Case)[] | null);
  birthDate: Temporal.PlainDateTime | null;
  
  /** 
    Calculated name of the person. eg., Mr. Michael Stokesbary.
    A concatenation of Title, FirstName, and LastName.
  */
  name: string | null;
  
  /** Company ID this person is employed by */
  companyId: number | null;
  
  /** Company loaded from the Company ID */
  get company(): CompanyViewModel | null;
  set company(value: CompanyViewModel | $models.Company | null);
  get siblingRelationships(): ViewModelCollection<SiblingViewModel, $models.Sibling>;
  set siblingRelationships(value: (SiblingViewModel | $models.Sibling)[] | null);
}
export class PersonViewModel extends ViewModel<$models.Person, $apiClients.PersonApiClient, number> implements $models.Person  {
  static DataSources = $models.Person.DataSources;
  
  
  public addToCasesAssigned(initialData?: DeepPartial<$models.Case> | null) {
    return this.$addChild('casesAssigned', initialData) as CaseViewModel
  }
  
  
  public addToCasesReported(initialData?: DeepPartial<$models.Case> | null) {
    return this.$addChild('casesReported', initialData) as CaseViewModel
  }
  
  
  public addToSiblingRelationships(initialData?: DeepPartial<$models.Sibling> | null) {
    return this.$addChild('siblingRelationships', initialData) as SiblingViewModel
  }
  
  get siblings(): ReadonlyArray<PersonViewModel> {
    return (this.siblingRelationships || []).map($ => $.personTwo!).filter($ => $)
  }
  
  /** Sets the FirstName to the given text. */
  public get rename() {
    const rename = this.$apiClient.$makeCaller(
      this.$metadata.methods.rename,
      (c, name?: string | null) => c.rename(this.$primaryKey, name),
      (c, args: {name: string | null}) => c.rename(this.$primaryKey, args.name))
    
    Object.defineProperty(this, 'rename', {value: rename});
    return rename
  }
  
  /** Returns the user name in format "Last, First" */
  public get fullNameAndAge() {
    const fullNameAndAge = this.$apiClient.$makeCaller(
      this.$metadata.methods.fullNameAndAge,
      (c, age?: number | null) => c.fullNameAndAge(this.$primaryKey, age),
      (c, args: {age: number | null}) => c.fullNameAndAge(this.$primaryKey, args.age))
    
    Object.defineProperty(this, 'fullNameAndAge', {value: fullNameAndAge});
    return fullNameAndAge
  }
  
  /** Removes spaces from the name and puts in dashes */
  public get changeSpacesToDashesInName() {
    const changeSpacesToDashesInName = this.$apiClient.$makeCaller(
      this.$metadata.methods.changeSpacesToDashesInName,
      (c) => c.changeSpacesToDashesInName(this.$primaryKey),
      (c, args: {}) => c.changeSpacesToDashesInName(this.$primaryKey))
    
    Object.defineProperty(this, 'changeSpacesToDashesInName', {value: changeSpacesToDashesInName});
    return changeSpacesToDashesInName
  }
  
  constructor(initialData?: DeepPartial<$models.Person> | null) {
    super($metadata.Person, new $apiClients.PersonApiClient(), initialData)
  }
}
defineProps(PersonViewModel, $metadata.Person)

export class PersonListViewModel extends ListViewModel<$models.Person, $apiClients.PersonApiClient, PersonViewModel> {
  static DataSources = $models.Person.DataSources;
  
  /** 
    Adds two numbers.
    
    This comment also includes multiple lines so I can test multi-line xmldoc comments.
  */
  public get add() {
    const add = this.$apiClient.$makeCaller(
      this.$metadata.methods.add,
      (c, numberOne?: number | null, numberTwo?: number | null) => c.add(numberOne, numberTwo),
      (c, args: {numberOne: number | null, numberTwo: number | null}) => c.add(args.numberOne, args.numberTwo))
    
    Object.defineProperty(this, 'add', {value: add});
    return add
  }
  
  /** Returns the user name */
  public get getUser() {
    const getUser = this.$apiClient.$makeCaller(
      this.$metadata.methods.getUser,
      (c) => c.getUser(),
      (c, args: {}) => c.getUser())
    
    Object.defineProperty(this, 'getUser', {value: getUser});
    return getUser
  }
  
  /** Returns the user name */
  public get getUserPublic() {
    const getUserPublic = this.$apiClient.$makeCaller(
      this.$metadata.methods.getUserPublic,
      (c) => c.getUserPublic(),
      (c, args: {}) => c.getUserPublic())
    
    Object.defineProperty(this, 'getUserPublic', {value: getUserPublic});
    return getUserPublic
  }
  
  /** Gets all the first names starting with the characters. */
  public get namesStartingWith() {
    const namesStartingWith = this.$apiClient.$makeCaller(
      this.$metadata.methods.namesStartingWith,
      (c, characters?: string | null) => c.namesStartingWith(characters),
      (c, args: {characters: string | null}) => c.namesStartingWith(args.characters))
    
    Object.defineProperty(this, 'namesStartingWith', {value: namesStartingWith});
    return namesStartingWith
  }
  
  public get methodWithExplicitlyInjectedDataSource() {
    const methodWithExplicitlyInjectedDataSource = this.$apiClient.$makeCaller(
      this.$metadata.methods.methodWithExplicitlyInjectedDataSource,
      (c) => c.methodWithExplicitlyInjectedDataSource(),
      (c, args: {}) => c.methodWithExplicitlyInjectedDataSource())
    
    Object.defineProperty(this, 'methodWithExplicitlyInjectedDataSource', {value: methodWithExplicitlyInjectedDataSource});
    return methodWithExplicitlyInjectedDataSource
  }
  
  constructor() {
    super($metadata.Person, new $apiClients.PersonApiClient())
  }
}


export interface ProductViewModel extends $models.Product {
  productId: number | null;
  name: string | null;
  uniqueId1: string | null;
  uniqueId2: string | null;
}
export class ProductViewModel extends ViewModel<$models.Product, $apiClients.ProductApiClient, number> implements $models.Product  {
  
  constructor(initialData?: DeepPartial<$models.Product> | null) {
    super($metadata.Product, new $apiClients.ProductApiClient(), initialData)
  }
}
defineProps(ProductViewModel, $metadata.Product)

export class ProductListViewModel extends ListViewModel<$models.Product, $apiClients.ProductApiClient, ProductViewModel> {
  
  constructor() {
    super($metadata.Product, new $apiClients.ProductApiClient())
  }
}


export interface ReadOnlyEntityUsedAsMethodInputViewModel extends $models.ReadOnlyEntityUsedAsMethodInput {
  id: number | null;
  name: string | null;
}
export class ReadOnlyEntityUsedAsMethodInputViewModel extends ViewModel<$models.ReadOnlyEntityUsedAsMethodInput, $apiClients.ReadOnlyEntityUsedAsMethodInputApiClient, number> implements $models.ReadOnlyEntityUsedAsMethodInput  {
  
  constructor(initialData?: DeepPartial<$models.ReadOnlyEntityUsedAsMethodInput> | null) {
    super($metadata.ReadOnlyEntityUsedAsMethodInput, new $apiClients.ReadOnlyEntityUsedAsMethodInputApiClient(), initialData)
  }
}
defineProps(ReadOnlyEntityUsedAsMethodInputViewModel, $metadata.ReadOnlyEntityUsedAsMethodInput)

export class ReadOnlyEntityUsedAsMethodInputListViewModel extends ListViewModel<$models.ReadOnlyEntityUsedAsMethodInput, $apiClients.ReadOnlyEntityUsedAsMethodInputApiClient, ReadOnlyEntityUsedAsMethodInputViewModel> {
  
  public get staticCreate() {
    const staticCreate = this.$apiClient.$makeCaller(
      this.$metadata.methods.staticCreate,
      (c, foo?: $models.ReadOnlyEntityUsedAsMethodInput | null) => c.staticCreate(foo),
      (c, args: {foo: $models.ReadOnlyEntityUsedAsMethodInput | null}) => c.staticCreate(args.foo))
    
    Object.defineProperty(this, 'staticCreate', {value: staticCreate});
    return staticCreate
  }
  
  constructor() {
    super($metadata.ReadOnlyEntityUsedAsMethodInput, new $apiClients.ReadOnlyEntityUsedAsMethodInputApiClient())
  }
}


export interface RecursiveHierarchyViewModel extends $models.RecursiveHierarchy {
  id: number | null;
  name: string | null;
  parentId: number | null;
  get parent(): RecursiveHierarchyViewModel | null;
  set parent(value: RecursiveHierarchyViewModel | $models.RecursiveHierarchy | null);
  get children(): ViewModelCollection<RecursiveHierarchyViewModel, $models.RecursiveHierarchy>;
  set children(value: (RecursiveHierarchyViewModel | $models.RecursiveHierarchy)[] | null);
}
export class RecursiveHierarchyViewModel extends ViewModel<$models.RecursiveHierarchy, $apiClients.RecursiveHierarchyApiClient, number> implements $models.RecursiveHierarchy  {
  
  
  public addToChildren(initialData?: DeepPartial<$models.RecursiveHierarchy> | null) {
    return this.$addChild('children', initialData) as RecursiveHierarchyViewModel
  }
  
  constructor(initialData?: DeepPartial<$models.RecursiveHierarchy> | null) {
    super($metadata.RecursiveHierarchy, new $apiClients.RecursiveHierarchyApiClient(), initialData)
  }
}
defineProps(RecursiveHierarchyViewModel, $metadata.RecursiveHierarchy)

export class RecursiveHierarchyListViewModel extends ListViewModel<$models.RecursiveHierarchy, $apiClients.RecursiveHierarchyApiClient, RecursiveHierarchyViewModel> {
  
  constructor() {
    super($metadata.RecursiveHierarchy, new $apiClients.RecursiveHierarchyApiClient())
  }
}


export interface RequiredAndInitModelViewModel extends $models.RequiredAndInitModel {
  id: number | null;
  requiredRef: string | null;
  requiredValue: number | null;
  requiredInitRef: string | null;
  requiredInitValue: number | null;
  initRef: string | null;
  initValue: number | null;
  nullableInitValue: number | null;
}
export class RequiredAndInitModelViewModel extends ViewModel<$models.RequiredAndInitModel, $apiClients.RequiredAndInitModelApiClient, number> implements $models.RequiredAndInitModel  {
  
  constructor(initialData?: DeepPartial<$models.RequiredAndInitModel> | null) {
    super($metadata.RequiredAndInitModel, new $apiClients.RequiredAndInitModelApiClient(), initialData)
  }
}
defineProps(RequiredAndInitModelViewModel, $metadata.RequiredAndInitModel)

export class RequiredAndInitModelListViewModel extends ListViewModel<$models.RequiredAndInitModel, $apiClients.RequiredAndInitModelApiClient, RequiredAndInitModelViewModel> {
  
  constructor() {
    super($metadata.RequiredAndInitModel, new $apiClients.RequiredAndInitModelApiClient())
  }
}


export interface RequiredInternalUseModelViewModel extends $models.RequiredInternalUseModel {
  id: number | null;
}
export class RequiredInternalUseModelViewModel extends ViewModel<$models.RequiredInternalUseModel, $apiClients.RequiredInternalUseModelApiClient, number> implements $models.RequiredInternalUseModel  {
  
  constructor(initialData?: DeepPartial<$models.RequiredInternalUseModel> | null) {
    super($metadata.RequiredInternalUseModel, new $apiClients.RequiredInternalUseModelApiClient(), initialData)
  }
}
defineProps(RequiredInternalUseModelViewModel, $metadata.RequiredInternalUseModel)

export class RequiredInternalUseModelListViewModel extends ListViewModel<$models.RequiredInternalUseModel, $apiClients.RequiredInternalUseModelApiClient, RequiredInternalUseModelViewModel> {
  
  constructor() {
    super($metadata.RequiredInternalUseModel, new $apiClients.RequiredInternalUseModelApiClient())
  }
}


export interface SelfOwnedTenantViewModel extends $models.SelfOwnedTenant {
  id: number | null;
  tenantId: number | null;
  get ownerTenant(): SelfOwnedTenantViewModel | null;
  set ownerTenant(value: SelfOwnedTenantViewModel | $models.SelfOwnedTenant | null);
}
export class SelfOwnedTenantViewModel extends ViewModel<$models.SelfOwnedTenant, $apiClients.SelfOwnedTenantApiClient, number> implements $models.SelfOwnedTenant  {
  
  constructor(initialData?: DeepPartial<$models.SelfOwnedTenant> | null) {
    super($metadata.SelfOwnedTenant, new $apiClients.SelfOwnedTenantApiClient(), initialData)
  }
}
defineProps(SelfOwnedTenantViewModel, $metadata.SelfOwnedTenant)

export class SelfOwnedTenantListViewModel extends ListViewModel<$models.SelfOwnedTenant, $apiClients.SelfOwnedTenantApiClient, SelfOwnedTenantViewModel> {
  
  constructor() {
    super($metadata.SelfOwnedTenant, new $apiClients.SelfOwnedTenantApiClient())
  }
}


export interface SelfOwnedTenantConsumerViewModel extends $models.SelfOwnedTenantConsumer {
  id: number | null;
  tenantId: number | null;
  get ownerTenant(): SelfOwnedTenantViewModel | null;
  set ownerTenant(value: SelfOwnedTenantViewModel | $models.SelfOwnedTenant | null);
}
export class SelfOwnedTenantConsumerViewModel extends ViewModel<$models.SelfOwnedTenantConsumer, $apiClients.SelfOwnedTenantConsumerApiClient, number> implements $models.SelfOwnedTenantConsumer  {
  
  constructor(initialData?: DeepPartial<$models.SelfOwnedTenantConsumer> | null) {
    super($metadata.SelfOwnedTenantConsumer, new $apiClients.SelfOwnedTenantConsumerApiClient(), initialData)
  }
}
defineProps(SelfOwnedTenantConsumerViewModel, $metadata.SelfOwnedTenantConsumer)

export class SelfOwnedTenantConsumerListViewModel extends ListViewModel<$models.SelfOwnedTenantConsumer, $apiClients.SelfOwnedTenantConsumerApiClient, SelfOwnedTenantConsumerViewModel> {
  
  constructor() {
    super($metadata.SelfOwnedTenantConsumer, new $apiClients.SelfOwnedTenantConsumerApiClient())
  }
}


export interface SiblingViewModel extends $models.Sibling {
  siblingId: number | null;
  personId: number | null;
  get person(): PersonViewModel | null;
  set person(value: PersonViewModel | $models.Person | null);
  personTwoId: number | null;
  get personTwo(): PersonViewModel | null;
  set personTwo(value: PersonViewModel | $models.Person | null);
}
export class SiblingViewModel extends ViewModel<$models.Sibling, $apiClients.SiblingApiClient, number> implements $models.Sibling  {
  
  constructor(initialData?: DeepPartial<$models.Sibling> | null) {
    super($metadata.Sibling, new $apiClients.SiblingApiClient(), initialData)
  }
}
defineProps(SiblingViewModel, $metadata.Sibling)

export class SiblingListViewModel extends ListViewModel<$models.Sibling, $apiClients.SiblingApiClient, SiblingViewModel> {
  
  constructor() {
    super($metadata.Sibling, new $apiClients.SiblingApiClient())
  }
}


export interface StandaloneReadonlyViewModel extends $models.StandaloneReadonly {
  id: number | null;
  name: string | null;
  description: string | null;
}
export class StandaloneReadonlyViewModel extends ViewModel<$models.StandaloneReadonly, $apiClients.StandaloneReadonlyApiClient, number> implements $models.StandaloneReadonly  {
  static DataSources = $models.StandaloneReadonly.DataSources;
  
  public get instanceMethod() {
    const instanceMethod = this.$apiClient.$makeCaller(
      this.$metadata.methods.instanceMethod,
      (c) => c.instanceMethod(this.$primaryKey),
      (c, args: {}) => c.instanceMethod(this.$primaryKey))
    
    Object.defineProperty(this, 'instanceMethod', {value: instanceMethod});
    return instanceMethod
  }
  
  constructor(initialData?: DeepPartial<$models.StandaloneReadonly> | null) {
    super($metadata.StandaloneReadonly, new $apiClients.StandaloneReadonlyApiClient(), initialData)
  }
}
defineProps(StandaloneReadonlyViewModel, $metadata.StandaloneReadonly)

export class StandaloneReadonlyListViewModel extends ListViewModel<$models.StandaloneReadonly, $apiClients.StandaloneReadonlyApiClient, StandaloneReadonlyViewModel> {
  static DataSources = $models.StandaloneReadonly.DataSources;
  
  public get staticMethod() {
    const staticMethod = this.$apiClient.$makeCaller(
      this.$metadata.methods.staticMethod,
      (c) => c.staticMethod(),
      (c, args: {}) => c.staticMethod())
    
    Object.defineProperty(this, 'staticMethod', {value: staticMethod});
    return staticMethod
  }
  
  constructor() {
    super($metadata.StandaloneReadonly, new $apiClients.StandaloneReadonlyApiClient())
  }
}


export interface StandaloneReadWriteViewModel extends $models.StandaloneReadWrite {
  id: number | null;
  name: string | null;
  date: Temporal.Instant | null;
}
export class StandaloneReadWriteViewModel extends ViewModel<$models.StandaloneReadWrite, $apiClients.StandaloneReadWriteApiClient, number> implements $models.StandaloneReadWrite  {
  static DataSources = $models.StandaloneReadWrite.DataSources;
  
  constructor(initialData?: DeepPartial<$models.StandaloneReadWrite> | null) {
    super($metadata.StandaloneReadWrite, new $apiClients.StandaloneReadWriteApiClient(), initialData)
  }
}
defineProps(StandaloneReadWriteViewModel, $metadata.StandaloneReadWrite)

export class StandaloneReadWriteListViewModel extends ListViewModel<$models.StandaloneReadWrite, $apiClients.StandaloneReadWriteApiClient, StandaloneReadWriteViewModel> {
  static DataSources = $models.StandaloneReadWrite.DataSources;
  
  constructor() {
    super($metadata.StandaloneReadWrite, new $apiClients.StandaloneReadWriteApiClient())
  }
}


export interface StringIdentityViewModel extends $models.StringIdentity {
  stringIdentityId: string | null;
  parentId: string | null;
  get parent(): StringIdentityViewModel | null;
  set parent(value: StringIdentityViewModel | $models.StringIdentity | null);
  parentReqId: string | null;
  get parentReq(): StringIdentityViewModel | null;
  set parentReq(value: StringIdentityViewModel | $models.StringIdentity | null);
  get children(): ViewModelCollection<StringIdentityViewModel, $models.StringIdentity>;
  set children(value: (StringIdentityViewModel | $models.StringIdentity)[] | null);
}
export class StringIdentityViewModel extends ViewModel<$models.StringIdentity, $apiClients.StringIdentityApiClient, string> implements $models.StringIdentity  {
  
  
  public addToChildren(initialData?: DeepPartial<$models.StringIdentity> | null) {
    return this.$addChild('children', initialData) as StringIdentityViewModel
  }
  
  constructor(initialData?: DeepPartial<$models.StringIdentity> | null) {
    super($metadata.StringIdentity, new $apiClients.StringIdentityApiClient(), initialData)
  }
}
defineProps(StringIdentityViewModel, $metadata.StringIdentity)

export class StringIdentityListViewModel extends ListViewModel<$models.StringIdentity, $apiClients.StringIdentityApiClient, StringIdentityViewModel> {
  
  constructor() {
    super($metadata.StringIdentity, new $apiClients.StringIdentityApiClient())
  }
}


export interface StudentViewModel extends $models.Student {
  studentId: number | null;
  name: string | null;
  isEnrolled: boolean | null;
  birthDate: Temporal.PlainDateTime | null;
  get courses(): ViewModelCollection<CourseViewModel, $models.Course>;
  set courses(value: (CourseViewModel | $models.Course)[] | null);
  get currentCourse(): CourseViewModel | null;
  set currentCourse(value: CourseViewModel | $models.Course | null);
  currentCourseId: number | null;
  grade: $models.Grade | null;
  get advisor(): AdvisorViewModel | null;
  set advisor(value: AdvisorViewModel | $models.Advisor | null);
  studentAdvisorId: number | null;
}
export class StudentViewModel extends ViewModel<$models.Student, $apiClients.StudentApiClient, number> implements $models.Student  {
  
  
  public addToCourses(initialData?: DeepPartial<$models.Course> | null) {
    return this.$addChild('courses', initialData) as CourseViewModel
  }
  
  constructor(initialData?: DeepPartial<$models.Student> | null) {
    super($metadata.Student, new $apiClients.StudentApiClient(), initialData)
  }
}
defineProps(StudentViewModel, $metadata.Student)

export class StudentListViewModel extends ListViewModel<$models.Student, $apiClients.StudentApiClient, StudentViewModel> {
  
  constructor() {
    super($metadata.Student, new $apiClients.StudentApiClient())
  }
}


export interface SuppressedDefaultOrderingViewModel extends $models.SuppressedDefaultOrdering {
  id: number | null;
  name: string | null;
}
export class SuppressedDefaultOrderingViewModel extends ViewModel<$models.SuppressedDefaultOrdering, $apiClients.SuppressedDefaultOrderingApiClient, number> implements $models.SuppressedDefaultOrdering  {
  
  constructor(initialData?: DeepPartial<$models.SuppressedDefaultOrdering> | null) {
    super($metadata.SuppressedDefaultOrdering, new $apiClients.SuppressedDefaultOrderingApiClient(), initialData)
  }
}
defineProps(SuppressedDefaultOrderingViewModel, $metadata.SuppressedDefaultOrdering)

export class SuppressedDefaultOrderingListViewModel extends ListViewModel<$models.SuppressedDefaultOrdering, $apiClients.SuppressedDefaultOrderingApiClient, SuppressedDefaultOrderingViewModel> {
  
  constructor() {
    super($metadata.SuppressedDefaultOrdering, new $apiClients.SuppressedDefaultOrderingApiClient())
  }
}


export interface TestViewModel extends $models.Test {
  testId: number | null;
  complexModelId: number | null;
  get complexModel(): ComplexModelViewModel | null;
  set complexModel(value: ComplexModelViewModel | $models.ComplexModel | null);
  testName: string | null;
}
export class TestViewModel extends ViewModel<$models.Test, $apiClients.TestApiClient, number> implements $models.Test  {
  
  constructor(initialData?: DeepPartial<$models.Test> | null) {
    super($metadata.Test, new $apiClients.TestApiClient(), initialData)
  }
}
defineProps(TestViewModel, $metadata.Test)

export class TestListViewModel extends ListViewModel<$models.Test, $apiClients.TestApiClient, TestViewModel> {
  
  constructor() {
    super($metadata.Test, new $apiClients.TestApiClient())
  }
}


export interface TimeOnlyPkViewModel extends $models.TimeOnlyPk {
  timeOnlyPkId: Temporal.PlainTime | null;
  name: string | null;
}
export class TimeOnlyPkViewModel extends ViewModel<$models.TimeOnlyPk, $apiClients.TimeOnlyPkApiClient, Temporal.PlainTime> implements $models.TimeOnlyPk  {
  
  constructor(initialData?: DeepPartial<$models.TimeOnlyPk> | null) {
    super($metadata.TimeOnlyPk, new $apiClients.TimeOnlyPkApiClient(), initialData)
  }
}
defineProps(TimeOnlyPkViewModel, $metadata.TimeOnlyPk)

export class TimeOnlyPkListViewModel extends ListViewModel<$models.TimeOnlyPk, $apiClients.TimeOnlyPkApiClient, TimeOnlyPkViewModel> {
  
  constructor() {
    super($metadata.TimeOnlyPk, new $apiClients.TimeOnlyPkApiClient())
  }
}


export interface ZipCodeViewModel extends $models.ZipCode {
  zip: string | null;
  state: string | null;
}
export class ZipCodeViewModel extends ViewModel<$models.ZipCode, $apiClients.ZipCodeApiClient, string> implements $models.ZipCode  {
  
  constructor(initialData?: DeepPartial<$models.ZipCode> | null) {
    super($metadata.ZipCode, new $apiClients.ZipCodeApiClient(), initialData)
  }
}
defineProps(ZipCodeViewModel, $metadata.ZipCode)

export class ZipCodeListViewModel extends ListViewModel<$models.ZipCode, $apiClients.ZipCodeApiClient, ZipCodeViewModel> {
  
  constructor() {
    super($metadata.ZipCode, new $apiClients.ZipCodeApiClient())
  }
}


export class WeatherServiceViewModel extends ServiceViewModel<typeof $metadata.WeatherService, $apiClients.WeatherServiceApiClient> {
  
  static magicNumber = 42
  
  public get getWeather() {
    const getWeather = this.$apiClient.$makeCaller(
      this.$metadata.methods.getWeather,
      (c, location: $models.Location | null, dateTime?: Temporal.Instant | null, conditions?: $models.SkyConditions | null) => c.getWeather(location, dateTime, conditions),
      (c, args: {location: $models.Location | null, dateTime: Temporal.Instant | null, conditions: $models.SkyConditions | null}) => c.getWeather(args.location, args.dateTime, args.conditions))
    
    Object.defineProperty(this, 'getWeather', {value: getWeather});
    return getWeather
  }
  
  public get fileUploadDownload() {
    const fileUploadDownload = this.$apiClient.$makeCaller(
      this.$metadata.methods.fileUploadDownload,
      (c, file: File | null) => c.fileUploadDownload(file),
      (c, args: {file: File | null}) => c.fileUploadDownload(args.file))
    
    Object.defineProperty(this, 'fileUploadDownload', {value: fileUploadDownload});
    return fileUploadDownload
  }
  
  constructor() {
    super($metadata.WeatherService, new $apiClients.WeatherServiceApiClient())
  }
}


const viewModelTypeLookup = {
  AbstractImpl1: AbstractImpl1ViewModel,
  AbstractImpl2: AbstractImpl2ViewModel,
  AbstractModelPerson: AbstractModelPersonViewModel,
  Advisor: AdvisorViewModel,
  Case: CaseViewModel,
  CaseDtoStandalone: CaseDtoStandaloneViewModel,
  CaseProduct: CaseProductViewModel,
  Company: CompanyViewModel,
  ComplexModel: ComplexModelViewModel,
  ComplexModelDependent: ComplexModelDependentViewModel,
  Course: CourseViewModel,
  DateOnlyPk: DateOnlyPkViewModel,
  DateTimeOffsetPk: DateTimeOffsetPkViewModel,
  DateTimePk: DateTimePkViewModel,
  EnumPk: EnumPkViewModel,
  MultipleParents: MultipleParentsViewModel,
  OneToOneManyChildren: OneToOneManyChildrenViewModel,
  OneToOneParent: OneToOneParentViewModel,
  OneToOneSeparateKeyChild: OneToOneSeparateKeyChildViewModel,
  OneToOneSharedKeyChild1: OneToOneSharedKeyChild1ViewModel,
  OneToOneSharedKeyChild2: OneToOneSharedKeyChild2ViewModel,
  Parent1: Parent1ViewModel,
  Parent2: Parent2ViewModel,
  Person: PersonViewModel,
  Product: ProductViewModel,
  ReadOnlyEntityUsedAsMethodInput: ReadOnlyEntityUsedAsMethodInputViewModel,
  RecursiveHierarchy: RecursiveHierarchyViewModel,
  RequiredAndInitModel: RequiredAndInitModelViewModel,
  RequiredInternalUseModel: RequiredInternalUseModelViewModel,
  SelfOwnedTenant: SelfOwnedTenantViewModel,
  SelfOwnedTenantConsumer: SelfOwnedTenantConsumerViewModel,
  Sibling: SiblingViewModel,
  StandaloneReadonly: StandaloneReadonlyViewModel,
  StandaloneReadWrite: StandaloneReadWriteViewModel,
  StringIdentity: StringIdentityViewModel,
  Student: StudentViewModel,
  SuppressedDefaultOrdering: SuppressedDefaultOrderingViewModel,
  Test: TestViewModel,
  TimeOnlyPk: TimeOnlyPkViewModel,
  ZipCode: ZipCodeViewModel,
}
ViewModel.typeLookup = viewModelTypeLookup;

type _VmLookup = typeof viewModelTypeLookup;
declare module 'coalesce-vue/lib/viewmodel' {
  interface ViewModelTypeLookup extends _VmLookup {}
}

const listViewModelTypeLookup = ListViewModel.typeLookup = {
  AbstractImpl1: AbstractImpl1ListViewModel,
  AbstractImpl2: AbstractImpl2ListViewModel,
  AbstractModel: AbstractModelListViewModel,
  AbstractModelPerson: AbstractModelPersonListViewModel,
  Advisor: AdvisorListViewModel,
  Case: CaseListViewModel,
  CaseDtoStandalone: CaseDtoStandaloneListViewModel,
  CaseProduct: CaseProductListViewModel,
  Company: CompanyListViewModel,
  ComplexModel: ComplexModelListViewModel,
  ComplexModelDependent: ComplexModelDependentListViewModel,
  Course: CourseListViewModel,
  DateOnlyPk: DateOnlyPkListViewModel,
  DateTimeOffsetPk: DateTimeOffsetPkListViewModel,
  DateTimePk: DateTimePkListViewModel,
  EnumPk: EnumPkListViewModel,
  MultipleParents: MultipleParentsListViewModel,
  OneToOneManyChildren: OneToOneManyChildrenListViewModel,
  OneToOneParent: OneToOneParentListViewModel,
  OneToOneSeparateKeyChild: OneToOneSeparateKeyChildListViewModel,
  OneToOneSharedKeyChild1: OneToOneSharedKeyChild1ListViewModel,
  OneToOneSharedKeyChild2: OneToOneSharedKeyChild2ListViewModel,
  Parent1: Parent1ListViewModel,
  Parent2: Parent2ListViewModel,
  Person: PersonListViewModel,
  Product: ProductListViewModel,
  ReadOnlyEntityUsedAsMethodInput: ReadOnlyEntityUsedAsMethodInputListViewModel,
  RecursiveHierarchy: RecursiveHierarchyListViewModel,
  RequiredAndInitModel: RequiredAndInitModelListViewModel,
  RequiredInternalUseModel: RequiredInternalUseModelListViewModel,
  SelfOwnedTenant: SelfOwnedTenantListViewModel,
  SelfOwnedTenantConsumer: SelfOwnedTenantConsumerListViewModel,
  Sibling: SiblingListViewModel,
  StandaloneReadonly: StandaloneReadonlyListViewModel,
  StandaloneReadWrite: StandaloneReadWriteListViewModel,
  StringIdentity: StringIdentityListViewModel,
  Student: StudentListViewModel,
  SuppressedDefaultOrdering: SuppressedDefaultOrderingListViewModel,
  Test: TestListViewModel,
  TimeOnlyPk: TimeOnlyPkListViewModel,
  ZipCode: ZipCodeListViewModel,
}
const serviceViewModelTypeLookup = ServiceViewModel.typeLookup = {
  WeatherService: WeatherServiceViewModel,
}
