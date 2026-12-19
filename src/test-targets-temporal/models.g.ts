// Generated code from CreateVitestTargets. Do not edit directly.

import * as metadata from './metadata.g'
import { convertToModel, mapToModel, reactiveDataSource } from 'coalesce-vue/lib/model'
import type { Model, DataSource } from 'coalesce-vue/lib/model'
import type { ClassType } from 'coalesce-vue/lib/metadata'

export enum EnumPkId {
  Value0 = 0,
  Value1 = 1,
  Value10 = 10,
}


export enum Genders {
  NonSpecified = 0,
  Male = 1,
  Female = 2,
}


export enum Grade {
  Freshman = 9,
  Sophomore = 10,
  Junior = 11,
  Senior = 12,
}


export enum SkyConditions {
  Cloudy = 0,
  PartyCloudy = 1,
  Sunny = 2,
}


export enum Statuses {
  Open = 0,
  InProgress = 1,
  
  /** Closed with a solution. */
  Resolved = 2,
  
  /** Closed without any resolution. */
  ClosedNoSolution = 3,
  
  /** doc comment on enum member */
  Cancelled = 99,
}


export enum StringSerializedEnum {
  FirstValue = "FirstValue",
  SecondValue = "SecondValue",
  ThirdValue = "ThirdValue",
}


export enum Titles {
  Mr = 0,
  Ms = 1,
  Mrs = 2,
  Miss = 4,
}


export interface AbstractModel<TMeta extends ClassType = typeof metadata.AbstractModel | typeof metadata.AbstractImpl1 | typeof metadata.AbstractImpl2> extends Model<TMeta> {
  id: number | null
  discriminator: string | null
  abstractModelPeople: AbstractModelPerson[] | null
}
export class AbstractModel {
  
  /** Mutates the input object and its descendants into a valid AbstractModel implementation. */
  static convert(data?: Partial<AbstractModel>): AbstractModel {
    return convertToModel<AbstractModel>(data || {}, metadata.AbstractModel) 
  }
  
  /** Maps the input object and its descendants to a new, valid AbstractModel implementation. */
  static map(data?: Partial<AbstractModel>): AbstractModel {
    return mapToModel<AbstractModel>(data || {}, metadata.AbstractModel) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.AbstractModel || x?.$metadata.baseTypes?.includes(metadata.AbstractModel); }
  
  /** Instantiate a new AbstractModel, optionally basing it on the given data. */
  constructor(data?: Partial<AbstractModel> | {[k: string]: any}) {
    Object.assign(this, AbstractModel.map(data || {}));
  }
}
export namespace AbstractModel {
  export namespace DataSources {
    
    /** 
      An open generic data source constrained to AbstractModel.
      Should be discovered for AbstractModel itself and all derived types (AbstractImpl1, AbstractImpl2).
    */
    export class AbstractModelDataSource implements DataSource<typeof metadata.AbstractModel.dataSources.abstractModelDataSource> {
      readonly $metadata = metadata.AbstractModel.dataSources.abstractModelDataSource
    }
    
    /** 
      An open generic default data source constrained to AbstractModel.
      Should be the default data source for AbstractModel and all derived types.
    */
    export class DefaultAbstractModelDataSource implements DataSource<typeof metadata.AbstractModel.dataSources.defaultAbstractModelDataSource> {
      readonly $metadata = metadata.AbstractModel.dataSources.defaultAbstractModelDataSource
    }
    
    /** 
      A top-level open generic data source constrained to AbstractModel,
      discovered via [Coalesce] attribute. Should be available for AbstractModel
      itself and all derived types.
    */
    export class TopLevelAbstractModelDataSource implements DataSource<typeof metadata.AbstractModel.dataSources.topLevelAbstractModelDataSource> {
      readonly $metadata = metadata.AbstractModel.dataSources.topLevelAbstractModelDataSource
    }
  }
}


export interface AbstractImpl1 extends Model<typeof metadata.AbstractImpl1> {
  impl1OnlyField: string | null
  parentId: number | null
  parent: AbstractModel | null
  id: number | null
  discriminator: string | null
  abstractModelPeople: AbstractModelPerson[] | null
}
export class AbstractImpl1 {
  
  /** Mutates the input object and its descendants into a valid AbstractImpl1 implementation. */
  static convert(data?: Partial<AbstractImpl1>): AbstractImpl1 {
    return convertToModel<AbstractImpl1>(data || {}, metadata.AbstractImpl1) 
  }
  
  /** Maps the input object and its descendants to a new, valid AbstractImpl1 implementation. */
  static map(data?: Partial<AbstractImpl1>): AbstractImpl1 {
    return mapToModel<AbstractImpl1>(data || {}, metadata.AbstractImpl1) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.AbstractImpl1; }
  
  /** Instantiate a new AbstractImpl1, optionally basing it on the given data. */
  constructor(data?: Partial<AbstractImpl1> | {[k: string]: any}) {
    Object.assign(this, AbstractImpl1.map(data || {}));
  }
}
export namespace AbstractImpl1 {
  export namespace DataSources {
    
    /** Overrides the inherited open generic named "AbstractModelDataSource" for AbstractImpl1 only. */
    export class AbstractModelDataSource implements DataSource<typeof metadata.AbstractImpl1.dataSources.abstractModelDataSource> {
      readonly $metadata = metadata.AbstractImpl1.dataSources.abstractModelDataSource
    }
    
    /** Overrides the inherited open generic default data source for AbstractImpl1 only. */
    export class Impl1DefaultDataSource implements DataSource<typeof metadata.AbstractImpl1.dataSources.impl1DefaultDataSource> {
      readonly $metadata = metadata.AbstractImpl1.dataSources.impl1DefaultDataSource
    }
    
    /** 
      A top-level open generic data source constrained to AbstractModel,
      discovered via [Coalesce] attribute. Should be available for AbstractModel
      itself and all derived types.
    */
    export class TopLevelAbstractModelDataSource implements DataSource<typeof metadata.AbstractImpl1.dataSources.topLevelAbstractModelDataSource> {
      readonly $metadata = metadata.AbstractImpl1.dataSources.topLevelAbstractModelDataSource
    }
  }
}


export interface AbstractImpl2 extends Model<typeof metadata.AbstractImpl2> {
  impl2OnlyField: string | null
  id: number | null
  discriminator: string | null
  abstractModelPeople: AbstractModelPerson[] | null
}
export class AbstractImpl2 {
  
  /** Mutates the input object and its descendants into a valid AbstractImpl2 implementation. */
  static convert(data?: Partial<AbstractImpl2>): AbstractImpl2 {
    return convertToModel<AbstractImpl2>(data || {}, metadata.AbstractImpl2) 
  }
  
  /** Maps the input object and its descendants to a new, valid AbstractImpl2 implementation. */
  static map(data?: Partial<AbstractImpl2>): AbstractImpl2 {
    return mapToModel<AbstractImpl2>(data || {}, metadata.AbstractImpl2) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.AbstractImpl2; }
  
  /** Instantiate a new AbstractImpl2, optionally basing it on the given data. */
  constructor(data?: Partial<AbstractImpl2> | {[k: string]: any}) {
    Object.assign(this, AbstractImpl2.map(data || {}));
  }
}
export namespace AbstractImpl2 {
  export namespace DataSources {
    
    /** 
      An open generic data source constrained to AbstractModel.
      Should be discovered for AbstractModel itself and all derived types (AbstractImpl1, AbstractImpl2).
    */
    export class AbstractModelDataSource implements DataSource<typeof metadata.AbstractImpl2.dataSources.abstractModelDataSource> {
      readonly $metadata = metadata.AbstractImpl2.dataSources.abstractModelDataSource
    }
    
    /** 
      An open generic default data source constrained to AbstractModel.
      Should be the default data source for AbstractModel and all derived types.
    */
    export class DefaultAbstractModelDataSource implements DataSource<typeof metadata.AbstractImpl2.dataSources.defaultAbstractModelDataSource> {
      readonly $metadata = metadata.AbstractImpl2.dataSources.defaultAbstractModelDataSource
    }
    
    /** 
      A top-level open generic data source constrained to AbstractModel,
      discovered via [Coalesce] attribute. Should be available for AbstractModel
      itself and all derived types.
    */
    export class TopLevelAbstractModelDataSource implements DataSource<typeof metadata.AbstractImpl2.dataSources.topLevelAbstractModelDataSource> {
      readonly $metadata = metadata.AbstractImpl2.dataSources.topLevelAbstractModelDataSource
    }
  }
}


export interface AbstractModelPerson extends Model<typeof metadata.AbstractModelPerson> {
  id: number | null
  personId: number | null
  person: Person | null
  abstractModelId: number | null
  abstractModel: AbstractModel | null
}
export class AbstractModelPerson {
  
  /** Mutates the input object and its descendants into a valid AbstractModelPerson implementation. */
  static convert(data?: Partial<AbstractModelPerson>): AbstractModelPerson {
    return convertToModel<AbstractModelPerson>(data || {}, metadata.AbstractModelPerson) 
  }
  
  /** Maps the input object and its descendants to a new, valid AbstractModelPerson implementation. */
  static map(data?: Partial<AbstractModelPerson>): AbstractModelPerson {
    return mapToModel<AbstractModelPerson>(data || {}, metadata.AbstractModelPerson) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.AbstractModelPerson; }
  
  /** Instantiate a new AbstractModelPerson, optionally basing it on the given data. */
  constructor(data?: Partial<AbstractModelPerson> | {[k: string]: any}) {
    Object.assign(this, AbstractModelPerson.map(data || {}));
  }
}


export interface Advisor extends Model<typeof metadata.Advisor> {
  advisorId: number | null
  name: string | null
  students: Student[] | null
  
  /** A collection of models that doesn't function as a navigation property. */
  studentsNonNavigation: Student[] | null
  
  /** An object type property containing a model reference. */
  studentWrapperObject: StudentWrapper | null
}
export class Advisor {
  
  /** Mutates the input object and its descendants into a valid Advisor implementation. */
  static convert(data?: Partial<Advisor>): Advisor {
    return convertToModel<Advisor>(data || {}, metadata.Advisor) 
  }
  
  /** Maps the input object and its descendants to a new, valid Advisor implementation. */
  static map(data?: Partial<Advisor>): Advisor {
    return mapToModel<Advisor>(data || {}, metadata.Advisor) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Advisor; }
  
  /** Instantiate a new Advisor, optionally basing it on the given data. */
  constructor(data?: Partial<Advisor> | {[k: string]: any}) {
    Object.assign(this, Advisor.map(data || {}));
  }
}


export interface Case extends Model<typeof metadata.Case> {
  caseKey: number | null
  title: string | null
  description: string | null
  openedAt: Temporal.Instant | null
  assignedToId: number | null
  assignedTo: Person | null
  reportedById: number | null
  reportedBy: Person | null
  attachment: string | null
  status: Statuses | null
  caseProducts: CaseProduct[] | null
}
export class Case {
  
  /** Mutates the input object and its descendants into a valid Case implementation. */
  static convert(data?: Partial<Case>): Case {
    return convertToModel<Case>(data || {}, metadata.Case) 
  }
  
  /** Maps the input object and its descendants to a new, valid Case implementation. */
  static map(data?: Partial<Case>): Case {
    return mapToModel<Case>(data || {}, metadata.Case) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Case; }
  
  /** Instantiate a new Case, optionally basing it on the given data. */
  constructor(data?: Partial<Case> | {[k: string]: any}) {
    Object.assign(this, Case.map(data || {}));
  }
}
export namespace Case {
  export namespace DataSources {
    
    export class AllOpenCases implements DataSource<typeof metadata.Case.dataSources.allOpenCases> {
      readonly $metadata = metadata.Case.dataSources.allOpenCases
      minDate: Temporal.Instant | null = null
      
      constructor(params?: Omit<Partial<AllOpenCases>, '$metadata'>) {
        if (params) Object.assign(this, params);
        return reactiveDataSource(this);
      }
    }
    
    export class GenericCaseDataSource implements DataSource<typeof metadata.Case.dataSources.genericCaseDataSource> {
      readonly $metadata = metadata.Case.dataSources.genericCaseDataSource
    }
  }
}


export interface CaseDtoStandalone extends Model<typeof metadata.CaseDtoStandalone> {
  caseId: number | null
  title: string | null
}
export class CaseDtoStandalone {
  
  /** Mutates the input object and its descendants into a valid CaseDtoStandalone implementation. */
  static convert(data?: Partial<CaseDtoStandalone>): CaseDtoStandalone {
    return convertToModel<CaseDtoStandalone>(data || {}, metadata.CaseDtoStandalone) 
  }
  
  /** Maps the input object and its descendants to a new, valid CaseDtoStandalone implementation. */
  static map(data?: Partial<CaseDtoStandalone>): CaseDtoStandalone {
    return mapToModel<CaseDtoStandalone>(data || {}, metadata.CaseDtoStandalone) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.CaseDtoStandalone; }
  
  /** Instantiate a new CaseDtoStandalone, optionally basing it on the given data. */
  constructor(data?: Partial<CaseDtoStandalone> | {[k: string]: any}) {
    Object.assign(this, CaseDtoStandalone.map(data || {}));
  }
}


export interface CaseProduct extends Model<typeof metadata.CaseProduct> {
  caseProductId: number | null
  caseId: number | null
  case: Case | null
  productId: number | null
  product: Product | null
  createdById: number | null
  createdBy: Person | null
}
export class CaseProduct {
  
  /** Mutates the input object and its descendants into a valid CaseProduct implementation. */
  static convert(data?: Partial<CaseProduct>): CaseProduct {
    return convertToModel<CaseProduct>(data || {}, metadata.CaseProduct) 
  }
  
  /** Maps the input object and its descendants to a new, valid CaseProduct implementation. */
  static map(data?: Partial<CaseProduct>): CaseProduct {
    return mapToModel<CaseProduct>(data || {}, metadata.CaseProduct) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.CaseProduct; }
  
  /** Instantiate a new CaseProduct, optionally basing it on the given data. */
  constructor(data?: Partial<CaseProduct> | {[k: string]: any}) {
    Object.assign(this, CaseProduct.map(data || {}));
  }
}


export interface Company extends Model<typeof metadata.Company> {
  companyId: number | null
  name: string | null
  address1: string | null
  address2: string | null
  city: string | null
  state: string | null
  zipCode: string | null
  phone: string | null
  websiteUrl: string | null
  logoUrl: string | null
  employees: Person[] | null
  altName: string | null
}
export class Company {
  
  /** Mutates the input object and its descendants into a valid Company implementation. */
  static convert(data?: Partial<Company>): Company {
    return convertToModel<Company>(data || {}, metadata.Company) 
  }
  
  /** Maps the input object and its descendants to a new, valid Company implementation. */
  static map(data?: Partial<Company>): Company {
    return mapToModel<Company>(data || {}, metadata.Company) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Company; }
  
  /** Instantiate a new Company, optionally basing it on the given data. */
  constructor(data?: Partial<Company> | {[k: string]: any}) {
    Object.assign(this, Company.map(data || {}));
  }
}


export interface ComplexModel extends Model<typeof metadata.ComplexModel> {
  complexModelId: number | null
  tests: Test[] | null
  
  /** 
    Test case for foreign keys without a reference navigation prop.
    This configuration *will* be picked up by EF conventions.
  */
  childrenWithoutRefNavProp: ComplexModelDependent[] | null
  unmappedCollectionOfMappedModels: Test[] | null
  singleTestId: number | null
  
  /** The active Test record for the model. */
  singleTest: Test | null
  enumPkId: EnumPkId | null
  enumPk: EnumPk | null
  dateTimeOffset: Temporal.Instant | null
  dateTimeOffsetNullable: Temporal.Instant | null
  dateTime: Temporal.PlainDateTime | null
  dateTimeNullable: Temporal.PlainDateTime | null
  systemDateOnly: Temporal.PlainDate | null
  systemTimeOnly: Temporal.PlainTime | null
  duration: Temporal.Duration | null
  dateOnlyViaAttribute: Temporal.PlainDateTime | null
  unmappedSettableString: string | null
  adminReadableString: string | null
  
  /** 
    This is a multiline string in an attribute.
    This is a second line in the string.
  */
  restrictedString: string | null
  
  /** 
    This is a multiline string
     via explicit escaped newline
  */
  restrictInit: string | null
  adminReadableReferenceNavigationId: number | null
  adminReadableReferenceNavigation: ComplexModel | null
  referenceNavigationId: number | null
  referenceNavigation: ComplexModel | null
  noAutoIncludeReferenceNavigationId: number | null
  noAutoIncludeReferenceNavigation: ComplexModel | null
  noAutoIncludeByClassReferenceNavigationId: number | null
  noAutoIncludeByClassReferenceNavigation: Company | null
  name: string | null
  isActive: boolean | null
  byteArrayProp: string | null
  string: string | null
  stringWithDefault: string | null
  intWithDefault: number | null
  doubleWithDefault: number | null
  enumWithDefault: EnumPkId | null
  color: string | null
  stringSearchedEqualsInsensitive: string | null
  stringSearchedEqualsNatural: string | null
  int: number | null
  intNullable: number | null
  decimalNullable: number | null
  long: number | null
  guid: string | null
  guidNullable: string | null
  uri: string | null
  intCollection: number[] | null
  enumCollection: Statuses[] | null
  jsonObject: WeatherData | null
  jsonCollection: WeatherData[] | null
  nonNullNonZeroInt: number | null
  clientValidationInt: number | null
  clientValidationString: string | null
  enumNullable: Statuses | null
  stringEnum: StringSerializedEnum | null
  stringEnumNullable: StringSerializedEnum | null
  readOnlyPrimitiveCollection: string[] | null
  mutablePrimitiveCollection: string[] | null
  primitiveEnumerable: string[] | null
}
export class ComplexModel {
  
  static magicNumber = 42
  static magicString = "42"
  static magicEnum = EnumPkId.Value10
  
  /** Mutates the input object and its descendants into a valid ComplexModel implementation. */
  static convert(data?: Partial<ComplexModel>): ComplexModel {
    return convertToModel<ComplexModel>(data || {}, metadata.ComplexModel) 
  }
  
  /** Maps the input object and its descendants to a new, valid ComplexModel implementation. */
  static map(data?: Partial<ComplexModel>): ComplexModel {
    return mapToModel<ComplexModel>(data || {}, metadata.ComplexModel) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ComplexModel; }
  
  /** Instantiate a new ComplexModel, optionally basing it on the given data. */
  constructor(data?: Partial<ComplexModel> | {[k: string]: any}) {
    Object.assign(this, ComplexModel.map(data || {}));
  }
}


export interface ComplexModelDependent extends Model<typeof metadata.ComplexModelDependent> {
  id: number | null
  parentId: number | null
  name: string | null
}
export class ComplexModelDependent {
  
  /** Mutates the input object and its descendants into a valid ComplexModelDependent implementation. */
  static convert(data?: Partial<ComplexModelDependent>): ComplexModelDependent {
    return convertToModel<ComplexModelDependent>(data || {}, metadata.ComplexModelDependent) 
  }
  
  /** Maps the input object and its descendants to a new, valid ComplexModelDependent implementation. */
  static map(data?: Partial<ComplexModelDependent>): ComplexModelDependent {
    return mapToModel<ComplexModelDependent>(data || {}, metadata.ComplexModelDependent) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ComplexModelDependent; }
  
  /** Instantiate a new ComplexModelDependent, optionally basing it on the given data. */
  constructor(data?: Partial<ComplexModelDependent> | {[k: string]: any}) {
    Object.assign(this, ComplexModelDependent.map(data || {}));
  }
}


export interface Course extends Model<typeof metadata.Course> {
  courseId: number | null
  name: string | null
  studentId: number | null
  student: Student | null
}
export class Course {
  
  /** Mutates the input object and its descendants into a valid Course implementation. */
  static convert(data?: Partial<Course>): Course {
    return convertToModel<Course>(data || {}, metadata.Course) 
  }
  
  /** Maps the input object and its descendants to a new, valid Course implementation. */
  static map(data?: Partial<Course>): Course {
    return mapToModel<Course>(data || {}, metadata.Course) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Course; }
  
  /** Instantiate a new Course, optionally basing it on the given data. */
  constructor(data?: Partial<Course> | {[k: string]: any}) {
    Object.assign(this, Course.map(data || {}));
  }
}


export interface DateOnlyPk extends Model<typeof metadata.DateOnlyPk> {
  dateOnlyPkId: Temporal.PlainDate | null
  name: string | null
}
export class DateOnlyPk {
  
  /** Mutates the input object and its descendants into a valid DateOnlyPk implementation. */
  static convert(data?: Partial<DateOnlyPk>): DateOnlyPk {
    return convertToModel<DateOnlyPk>(data || {}, metadata.DateOnlyPk) 
  }
  
  /** Maps the input object and its descendants to a new, valid DateOnlyPk implementation. */
  static map(data?: Partial<DateOnlyPk>): DateOnlyPk {
    return mapToModel<DateOnlyPk>(data || {}, metadata.DateOnlyPk) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.DateOnlyPk; }
  
  /** Instantiate a new DateOnlyPk, optionally basing it on the given data. */
  constructor(data?: Partial<DateOnlyPk> | {[k: string]: any}) {
    Object.assign(this, DateOnlyPk.map(data || {}));
  }
}


export interface DateTimeOffsetPk extends Model<typeof metadata.DateTimeOffsetPk> {
  dateTimeOffsetPkId: Temporal.Instant | null
  name: string | null
}
export class DateTimeOffsetPk {
  
  /** Mutates the input object and its descendants into a valid DateTimeOffsetPk implementation. */
  static convert(data?: Partial<DateTimeOffsetPk>): DateTimeOffsetPk {
    return convertToModel<DateTimeOffsetPk>(data || {}, metadata.DateTimeOffsetPk) 
  }
  
  /** Maps the input object and its descendants to a new, valid DateTimeOffsetPk implementation. */
  static map(data?: Partial<DateTimeOffsetPk>): DateTimeOffsetPk {
    return mapToModel<DateTimeOffsetPk>(data || {}, metadata.DateTimeOffsetPk) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.DateTimeOffsetPk; }
  
  /** Instantiate a new DateTimeOffsetPk, optionally basing it on the given data. */
  constructor(data?: Partial<DateTimeOffsetPk> | {[k: string]: any}) {
    Object.assign(this, DateTimeOffsetPk.map(data || {}));
  }
}


export interface DateTimePk extends Model<typeof metadata.DateTimePk> {
  dateTimePkId: Temporal.PlainDateTime | null
  name: string | null
}
export class DateTimePk {
  
  /** Mutates the input object and its descendants into a valid DateTimePk implementation. */
  static convert(data?: Partial<DateTimePk>): DateTimePk {
    return convertToModel<DateTimePk>(data || {}, metadata.DateTimePk) 
  }
  
  /** Maps the input object and its descendants to a new, valid DateTimePk implementation. */
  static map(data?: Partial<DateTimePk>): DateTimePk {
    return mapToModel<DateTimePk>(data || {}, metadata.DateTimePk) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.DateTimePk; }
  
  /** Instantiate a new DateTimePk, optionally basing it on the given data. */
  constructor(data?: Partial<DateTimePk> | {[k: string]: any}) {
    Object.assign(this, DateTimePk.map(data || {}));
  }
}


export interface EnumPk extends Model<typeof metadata.EnumPk> {
  enumPkId: EnumPkId | null
  name: string | null
}
export class EnumPk {
  
  /** Mutates the input object and its descendants into a valid EnumPk implementation. */
  static convert(data?: Partial<EnumPk>): EnumPk {
    return convertToModel<EnumPk>(data || {}, metadata.EnumPk) 
  }
  
  /** Maps the input object and its descendants to a new, valid EnumPk implementation. */
  static map(data?: Partial<EnumPk>): EnumPk {
    return mapToModel<EnumPk>(data || {}, metadata.EnumPk) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.EnumPk; }
  
  /** Instantiate a new EnumPk, optionally basing it on the given data. */
  constructor(data?: Partial<EnumPk> | {[k: string]: any}) {
    Object.assign(this, EnumPk.map(data || {}));
  }
}


export interface MultipleParents extends Model<typeof metadata.MultipleParents> {
  id: number | null
  parent1Id: number | null
  parent1: Parent1 | null
  parent2Id: number | null
  parent2: Parent2 | null
}
export class MultipleParents {
  
  /** Mutates the input object and its descendants into a valid MultipleParents implementation. */
  static convert(data?: Partial<MultipleParents>): MultipleParents {
    return convertToModel<MultipleParents>(data || {}, metadata.MultipleParents) 
  }
  
  /** Maps the input object and its descendants to a new, valid MultipleParents implementation. */
  static map(data?: Partial<MultipleParents>): MultipleParents {
    return mapToModel<MultipleParents>(data || {}, metadata.MultipleParents) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.MultipleParents; }
  
  /** Instantiate a new MultipleParents, optionally basing it on the given data. */
  constructor(data?: Partial<MultipleParents> | {[k: string]: any}) {
    Object.assign(this, MultipleParents.map(data || {}));
  }
}


export interface OneToOneManyChildren extends Model<typeof metadata.OneToOneManyChildren> {
  id: number | null
  oneToOneParentId: number | null
  oneToOneParent: OneToOneParent | null
}
export class OneToOneManyChildren {
  
  /** Mutates the input object and its descendants into a valid OneToOneManyChildren implementation. */
  static convert(data?: Partial<OneToOneManyChildren>): OneToOneManyChildren {
    return convertToModel<OneToOneManyChildren>(data || {}, metadata.OneToOneManyChildren) 
  }
  
  /** Maps the input object and its descendants to a new, valid OneToOneManyChildren implementation. */
  static map(data?: Partial<OneToOneManyChildren>): OneToOneManyChildren {
    return mapToModel<OneToOneManyChildren>(data || {}, metadata.OneToOneManyChildren) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.OneToOneManyChildren; }
  
  /** Instantiate a new OneToOneManyChildren, optionally basing it on the given data. */
  constructor(data?: Partial<OneToOneManyChildren> | {[k: string]: any}) {
    Object.assign(this, OneToOneManyChildren.map(data || {}));
  }
}


export interface OneToOneParent extends Model<typeof metadata.OneToOneParent> {
  id: number | null
  sharedKeyChild1: OneToOneSharedKeyChild1 | null
  sharedKeyChild2: OneToOneSharedKeyChild2 | null
  separateKeyChild: OneToOneSeparateKeyChild | null
  separateKeyChildNoIp: OneToOneSeparateKeyChild | null
  manyChildren: OneToOneManyChildren[] | null
}
export class OneToOneParent {
  
  /** Mutates the input object and its descendants into a valid OneToOneParent implementation. */
  static convert(data?: Partial<OneToOneParent>): OneToOneParent {
    return convertToModel<OneToOneParent>(data || {}, metadata.OneToOneParent) 
  }
  
  /** Maps the input object and its descendants to a new, valid OneToOneParent implementation. */
  static map(data?: Partial<OneToOneParent>): OneToOneParent {
    return mapToModel<OneToOneParent>(data || {}, metadata.OneToOneParent) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.OneToOneParent; }
  
  /** Instantiate a new OneToOneParent, optionally basing it on the given data. */
  constructor(data?: Partial<OneToOneParent> | {[k: string]: any}) {
    Object.assign(this, OneToOneParent.map(data || {}));
  }
}


export interface OneToOneSeparateKeyChild extends Model<typeof metadata.OneToOneSeparateKeyChild> {
  id: number | null
  parentId: number | null
  parent: OneToOneParent | null
}
export class OneToOneSeparateKeyChild {
  
  /** Mutates the input object and its descendants into a valid OneToOneSeparateKeyChild implementation. */
  static convert(data?: Partial<OneToOneSeparateKeyChild>): OneToOneSeparateKeyChild {
    return convertToModel<OneToOneSeparateKeyChild>(data || {}, metadata.OneToOneSeparateKeyChild) 
  }
  
  /** Maps the input object and its descendants to a new, valid OneToOneSeparateKeyChild implementation. */
  static map(data?: Partial<OneToOneSeparateKeyChild>): OneToOneSeparateKeyChild {
    return mapToModel<OneToOneSeparateKeyChild>(data || {}, metadata.OneToOneSeparateKeyChild) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.OneToOneSeparateKeyChild; }
  
  /** Instantiate a new OneToOneSeparateKeyChild, optionally basing it on the given data. */
  constructor(data?: Partial<OneToOneSeparateKeyChild> | {[k: string]: any}) {
    Object.assign(this, OneToOneSeparateKeyChild.map(data || {}));
  }
}


export interface OneToOneSharedKeyChild1 extends Model<typeof metadata.OneToOneSharedKeyChild1> {
  parentId: number | null
  parent: OneToOneParent | null
}
export class OneToOneSharedKeyChild1 {
  
  /** Mutates the input object and its descendants into a valid OneToOneSharedKeyChild1 implementation. */
  static convert(data?: Partial<OneToOneSharedKeyChild1>): OneToOneSharedKeyChild1 {
    return convertToModel<OneToOneSharedKeyChild1>(data || {}, metadata.OneToOneSharedKeyChild1) 
  }
  
  /** Maps the input object and its descendants to a new, valid OneToOneSharedKeyChild1 implementation. */
  static map(data?: Partial<OneToOneSharedKeyChild1>): OneToOneSharedKeyChild1 {
    return mapToModel<OneToOneSharedKeyChild1>(data || {}, metadata.OneToOneSharedKeyChild1) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.OneToOneSharedKeyChild1; }
  
  /** Instantiate a new OneToOneSharedKeyChild1, optionally basing it on the given data. */
  constructor(data?: Partial<OneToOneSharedKeyChild1> | {[k: string]: any}) {
    Object.assign(this, OneToOneSharedKeyChild1.map(data || {}));
  }
}


export interface OneToOneSharedKeyChild2 extends Model<typeof metadata.OneToOneSharedKeyChild2> {
  parentId: number | null
  parent: OneToOneParent | null
}
export class OneToOneSharedKeyChild2 {
  
  /** Mutates the input object and its descendants into a valid OneToOneSharedKeyChild2 implementation. */
  static convert(data?: Partial<OneToOneSharedKeyChild2>): OneToOneSharedKeyChild2 {
    return convertToModel<OneToOneSharedKeyChild2>(data || {}, metadata.OneToOneSharedKeyChild2) 
  }
  
  /** Maps the input object and its descendants to a new, valid OneToOneSharedKeyChild2 implementation. */
  static map(data?: Partial<OneToOneSharedKeyChild2>): OneToOneSharedKeyChild2 {
    return mapToModel<OneToOneSharedKeyChild2>(data || {}, metadata.OneToOneSharedKeyChild2) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.OneToOneSharedKeyChild2; }
  
  /** Instantiate a new OneToOneSharedKeyChild2, optionally basing it on the given data. */
  constructor(data?: Partial<OneToOneSharedKeyChild2> | {[k: string]: any}) {
    Object.assign(this, OneToOneSharedKeyChild2.map(data || {}));
  }
}


export interface Parent1 extends Model<typeof metadata.Parent1> {
  id: number | null
  children: MultipleParents[] | null
}
export class Parent1 {
  
  /** Mutates the input object and its descendants into a valid Parent1 implementation. */
  static convert(data?: Partial<Parent1>): Parent1 {
    return convertToModel<Parent1>(data || {}, metadata.Parent1) 
  }
  
  /** Maps the input object and its descendants to a new, valid Parent1 implementation. */
  static map(data?: Partial<Parent1>): Parent1 {
    return mapToModel<Parent1>(data || {}, metadata.Parent1) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Parent1; }
  
  /** Instantiate a new Parent1, optionally basing it on the given data. */
  constructor(data?: Partial<Parent1> | {[k: string]: any}) {
    Object.assign(this, Parent1.map(data || {}));
  }
}


export interface Parent2 extends Model<typeof metadata.Parent2> {
  id: number | null
  children: MultipleParents[] | null
}
export class Parent2 {
  
  /** Mutates the input object and its descendants into a valid Parent2 implementation. */
  static convert(data?: Partial<Parent2>): Parent2 {
    return convertToModel<Parent2>(data || {}, metadata.Parent2) 
  }
  
  /** Maps the input object and its descendants to a new, valid Parent2 implementation. */
  static map(data?: Partial<Parent2>): Parent2 {
    return mapToModel<Parent2>(data || {}, metadata.Parent2) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Parent2; }
  
  /** Instantiate a new Parent2, optionally basing it on the given data. */
  constructor(data?: Partial<Parent2> | {[k: string]: any}) {
    Object.assign(this, Parent2.map(data || {}));
  }
}


export interface Person extends Model<typeof metadata.Person> {
  
  /** ID for the person object. */
  personId: number | null
  
  /** Title of the person, Mr. Mrs, etc. */
  title: Titles | null
  
  /** First name of the person. */
  firstName: string | null
  
  /** Last name of the person */
  lastName: string | null
  
  /** Email address of the person */
  email: string | null
  secretPhrase: string | null
  
  /** Genetic Gender of the person. */
  gender: Genders | null
  
  /** List of cases assigned to the person */
  casesAssigned: Case[] | null
  
  /** List of cases reported by the person. */
  casesReported: Case[] | null
  birthDate: Temporal.PlainDateTime | null
  
  /** 
    Calculated name of the person. eg., Mr. Michael Stokesbary.
    A concatenation of Title, FirstName, and LastName.
  */
  name: string | null
  
  /** Company ID this person is employed by */
  companyId: number | null
  
  /** Company loaded from the Company ID */
  company: Company | null
  siblingRelationships: Sibling[] | null
}
export class Person {
  
  /** Mutates the input object and its descendants into a valid Person implementation. */
  static convert(data?: Partial<Person>): Person {
    return convertToModel<Person>(data || {}, metadata.Person) 
  }
  
  /** Maps the input object and its descendants to a new, valid Person implementation. */
  static map(data?: Partial<Person>): Person {
    return mapToModel<Person>(data || {}, metadata.Person) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Person; }
  
  /** Instantiate a new Person, optionally basing it on the given data. */
  constructor(data?: Partial<Person> | {[k: string]: any}) {
    Object.assign(this, Person.map(data || {}));
  }
}
export namespace Person {
  export namespace DataSources {
    
    /** People whose last name starts with B or c */
    export class BorCPeople implements DataSource<typeof metadata.Person.dataSources.borCPeople> {
      readonly $metadata = metadata.Person.dataSources.borCPeople
    }
    
    export class NamesStartingWithAWithCases implements DataSource<typeof metadata.Person.dataSources.namesStartingWithAWithCases> {
      readonly $metadata = metadata.Person.dataSources.namesStartingWithAWithCases
      allowedStatuses: Statuses[] | null = null
      hasEmail: boolean | null = null
      
      constructor(params?: Omit<Partial<NamesStartingWithAWithCases>, '$metadata'>) {
        if (params) Object.assign(this, params);
        return reactiveDataSource(this);
      }
    }
    
    export class ParameterTestsSource implements DataSource<typeof metadata.Person.dataSources.parameterTestsSource> {
      readonly $metadata = metadata.Person.dataSources.parameterTestsSource
      personCriterion: PersonCriteria | null = null
      personCriteriaArray: PersonCriteria[] | null = null
      personCriteriaList: PersonCriteria[] | null = null
      personCriteriaICollection: PersonCriteria[] | null = null
      intArray: number[] | null = null
      intList: number[] | null = null
      intICollection: number[] | null = null
      bytes: string | null = null
      
      constructor(params?: Omit<Partial<ParameterTestsSource>, '$metadata'>) {
        if (params) Object.assign(this, params);
        return reactiveDataSource(this);
      }
    }
    
    export class ParameterTestsSourceSubclass implements DataSource<typeof metadata.Person.dataSources.parameterTestsSourceSubclass> {
      readonly $metadata = metadata.Person.dataSources.parameterTestsSourceSubclass
      personCriterion: PersonCriteria | null = null
      personCriteriaArray: PersonCriteria[] | null = null
      personCriteriaList: PersonCriteria[] | null = null
      personCriteriaICollection: PersonCriteria[] | null = null
      intArray: number[] | null = null
      intList: number[] | null = null
      intICollection: number[] | null = null
      bytes: string | null = null
      
      constructor(params?: Omit<Partial<ParameterTestsSourceSubclass>, '$metadata'>) {
        if (params) Object.assign(this, params);
        return reactiveDataSource(this);
      }
    }
    
    export class WithoutCases implements DataSource<typeof metadata.Person.dataSources.withoutCases> {
      readonly $metadata = metadata.Person.dataSources.withoutCases
      
      static magicNumber = 42
    }
  }
}


export interface Product extends Model<typeof metadata.Product> {
  productId: number | null
  name: string | null
  uniqueId1: string | null
  uniqueId2: string | null
}
export class Product {
  
  /** Mutates the input object and its descendants into a valid Product implementation. */
  static convert(data?: Partial<Product>): Product {
    return convertToModel<Product>(data || {}, metadata.Product) 
  }
  
  /** Maps the input object and its descendants to a new, valid Product implementation. */
  static map(data?: Partial<Product>): Product {
    return mapToModel<Product>(data || {}, metadata.Product) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Product; }
  
  /** Instantiate a new Product, optionally basing it on the given data. */
  constructor(data?: Partial<Product> | {[k: string]: any}) {
    Object.assign(this, Product.map(data || {}));
  }
}


export interface ReadOnlyEntityUsedAsMethodInput extends Model<typeof metadata.ReadOnlyEntityUsedAsMethodInput> {
  id: number | null
  name: string | null
}
export class ReadOnlyEntityUsedAsMethodInput {
  
  /** Mutates the input object and its descendants into a valid ReadOnlyEntityUsedAsMethodInput implementation. */
  static convert(data?: Partial<ReadOnlyEntityUsedAsMethodInput>): ReadOnlyEntityUsedAsMethodInput {
    return convertToModel<ReadOnlyEntityUsedAsMethodInput>(data || {}, metadata.ReadOnlyEntityUsedAsMethodInput) 
  }
  
  /** Maps the input object and its descendants to a new, valid ReadOnlyEntityUsedAsMethodInput implementation. */
  static map(data?: Partial<ReadOnlyEntityUsedAsMethodInput>): ReadOnlyEntityUsedAsMethodInput {
    return mapToModel<ReadOnlyEntityUsedAsMethodInput>(data || {}, metadata.ReadOnlyEntityUsedAsMethodInput) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ReadOnlyEntityUsedAsMethodInput; }
  
  /** Instantiate a new ReadOnlyEntityUsedAsMethodInput, optionally basing it on the given data. */
  constructor(data?: Partial<ReadOnlyEntityUsedAsMethodInput> | {[k: string]: any}) {
    Object.assign(this, ReadOnlyEntityUsedAsMethodInput.map(data || {}));
  }
}


export interface RecursiveHierarchy extends Model<typeof metadata.RecursiveHierarchy> {
  id: number | null
  name: string | null
  parentId: number | null
  parent: RecursiveHierarchy | null
  children: RecursiveHierarchy[] | null
}
export class RecursiveHierarchy {
  
  /** Mutates the input object and its descendants into a valid RecursiveHierarchy implementation. */
  static convert(data?: Partial<RecursiveHierarchy>): RecursiveHierarchy {
    return convertToModel<RecursiveHierarchy>(data || {}, metadata.RecursiveHierarchy) 
  }
  
  /** Maps the input object and its descendants to a new, valid RecursiveHierarchy implementation. */
  static map(data?: Partial<RecursiveHierarchy>): RecursiveHierarchy {
    return mapToModel<RecursiveHierarchy>(data || {}, metadata.RecursiveHierarchy) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.RecursiveHierarchy; }
  
  /** Instantiate a new RecursiveHierarchy, optionally basing it on the given data. */
  constructor(data?: Partial<RecursiveHierarchy> | {[k: string]: any}) {
    Object.assign(this, RecursiveHierarchy.map(data || {}));
  }
}


export interface RequiredAndInitModel extends Model<typeof metadata.RequiredAndInitModel> {
  id: number | null
  requiredRef: string | null
  requiredValue: number | null
  requiredInitRef: string | null
  requiredInitValue: number | null
  initRef: string | null
  initValue: number | null
  nullableInitValue: number | null
}
export class RequiredAndInitModel {
  
  /** Mutates the input object and its descendants into a valid RequiredAndInitModel implementation. */
  static convert(data?: Partial<RequiredAndInitModel>): RequiredAndInitModel {
    return convertToModel<RequiredAndInitModel>(data || {}, metadata.RequiredAndInitModel) 
  }
  
  /** Maps the input object and its descendants to a new, valid RequiredAndInitModel implementation. */
  static map(data?: Partial<RequiredAndInitModel>): RequiredAndInitModel {
    return mapToModel<RequiredAndInitModel>(data || {}, metadata.RequiredAndInitModel) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.RequiredAndInitModel; }
  
  /** Instantiate a new RequiredAndInitModel, optionally basing it on the given data. */
  constructor(data?: Partial<RequiredAndInitModel> | {[k: string]: any}) {
    Object.assign(this, RequiredAndInitModel.map(data || {}));
  }
}


export interface RequiredInternalUseModel extends Model<typeof metadata.RequiredInternalUseModel> {
  id: number | null
}
export class RequiredInternalUseModel {
  
  /** Mutates the input object and its descendants into a valid RequiredInternalUseModel implementation. */
  static convert(data?: Partial<RequiredInternalUseModel>): RequiredInternalUseModel {
    return convertToModel<RequiredInternalUseModel>(data || {}, metadata.RequiredInternalUseModel) 
  }
  
  /** Maps the input object and its descendants to a new, valid RequiredInternalUseModel implementation. */
  static map(data?: Partial<RequiredInternalUseModel>): RequiredInternalUseModel {
    return mapToModel<RequiredInternalUseModel>(data || {}, metadata.RequiredInternalUseModel) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.RequiredInternalUseModel; }
  
  /** Instantiate a new RequiredInternalUseModel, optionally basing it on the given data. */
  constructor(data?: Partial<RequiredInternalUseModel> | {[k: string]: any}) {
    Object.assign(this, RequiredInternalUseModel.map(data || {}));
  }
}


export interface SelfOwnedTenant extends Model<typeof metadata.SelfOwnedTenant> {
  id: number | null
  tenantId: number | null
  ownerTenant: SelfOwnedTenant | null
}
export class SelfOwnedTenant {
  
  /** Mutates the input object and its descendants into a valid SelfOwnedTenant implementation. */
  static convert(data?: Partial<SelfOwnedTenant>): SelfOwnedTenant {
    return convertToModel<SelfOwnedTenant>(data || {}, metadata.SelfOwnedTenant) 
  }
  
  /** Maps the input object and its descendants to a new, valid SelfOwnedTenant implementation. */
  static map(data?: Partial<SelfOwnedTenant>): SelfOwnedTenant {
    return mapToModel<SelfOwnedTenant>(data || {}, metadata.SelfOwnedTenant) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.SelfOwnedTenant; }
  
  /** Instantiate a new SelfOwnedTenant, optionally basing it on the given data. */
  constructor(data?: Partial<SelfOwnedTenant> | {[k: string]: any}) {
    Object.assign(this, SelfOwnedTenant.map(data || {}));
  }
}


export interface SelfOwnedTenantConsumer extends Model<typeof metadata.SelfOwnedTenantConsumer> {
  id: number | null
  tenantId: number | null
  ownerTenant: SelfOwnedTenant | null
}
export class SelfOwnedTenantConsumer {
  
  /** Mutates the input object and its descendants into a valid SelfOwnedTenantConsumer implementation. */
  static convert(data?: Partial<SelfOwnedTenantConsumer>): SelfOwnedTenantConsumer {
    return convertToModel<SelfOwnedTenantConsumer>(data || {}, metadata.SelfOwnedTenantConsumer) 
  }
  
  /** Maps the input object and its descendants to a new, valid SelfOwnedTenantConsumer implementation. */
  static map(data?: Partial<SelfOwnedTenantConsumer>): SelfOwnedTenantConsumer {
    return mapToModel<SelfOwnedTenantConsumer>(data || {}, metadata.SelfOwnedTenantConsumer) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.SelfOwnedTenantConsumer; }
  
  /** Instantiate a new SelfOwnedTenantConsumer, optionally basing it on the given data. */
  constructor(data?: Partial<SelfOwnedTenantConsumer> | {[k: string]: any}) {
    Object.assign(this, SelfOwnedTenantConsumer.map(data || {}));
  }
}


export interface Sibling extends Model<typeof metadata.Sibling> {
  siblingId: number | null
  personId: number | null
  person: Person | null
  personTwoId: number | null
  personTwo: Person | null
}
export class Sibling {
  
  /** Mutates the input object and its descendants into a valid Sibling implementation. */
  static convert(data?: Partial<Sibling>): Sibling {
    return convertToModel<Sibling>(data || {}, metadata.Sibling) 
  }
  
  /** Maps the input object and its descendants to a new, valid Sibling implementation. */
  static map(data?: Partial<Sibling>): Sibling {
    return mapToModel<Sibling>(data || {}, metadata.Sibling) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Sibling; }
  
  /** Instantiate a new Sibling, optionally basing it on the given data. */
  constructor(data?: Partial<Sibling> | {[k: string]: any}) {
    Object.assign(this, Sibling.map(data || {}));
  }
}


export interface StringIdentity extends Model<typeof metadata.StringIdentity> {
  stringIdentityId: string | null
  parentId: string | null
  parent: StringIdentity | null
  parentReqId: string | null
  parentReq: StringIdentity | null
  children: StringIdentity[] | null
}
export class StringIdentity {
  
  /** Mutates the input object and its descendants into a valid StringIdentity implementation. */
  static convert(data?: Partial<StringIdentity>): StringIdentity {
    return convertToModel<StringIdentity>(data || {}, metadata.StringIdentity) 
  }
  
  /** Maps the input object and its descendants to a new, valid StringIdentity implementation. */
  static map(data?: Partial<StringIdentity>): StringIdentity {
    return mapToModel<StringIdentity>(data || {}, metadata.StringIdentity) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.StringIdentity; }
  
  /** Instantiate a new StringIdentity, optionally basing it on the given data. */
  constructor(data?: Partial<StringIdentity> | {[k: string]: any}) {
    Object.assign(this, StringIdentity.map(data || {}));
  }
}


export interface Student extends Model<typeof metadata.Student> {
  studentId: number | null
  name: string | null
  isEnrolled: boolean | null
  birthDate: Temporal.PlainDateTime | null
  courses: Course[] | null
  currentCourse: Course | null
  currentCourseId: number | null
  grade: Grade | null
  advisor: Advisor | null
  studentAdvisorId: number | null
}
export class Student {
  
  /** Mutates the input object and its descendants into a valid Student implementation. */
  static convert(data?: Partial<Student>): Student {
    return convertToModel<Student>(data || {}, metadata.Student) 
  }
  
  /** Maps the input object and its descendants to a new, valid Student implementation. */
  static map(data?: Partial<Student>): Student {
    return mapToModel<Student>(data || {}, metadata.Student) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Student; }
  
  /** Instantiate a new Student, optionally basing it on the given data. */
  constructor(data?: Partial<Student> | {[k: string]: any}) {
    Object.assign(this, Student.map(data || {}));
  }
}


export interface SuppressedDefaultOrdering extends Model<typeof metadata.SuppressedDefaultOrdering> {
  id: number | null
  name: string | null
}
export class SuppressedDefaultOrdering {
  
  /** Mutates the input object and its descendants into a valid SuppressedDefaultOrdering implementation. */
  static convert(data?: Partial<SuppressedDefaultOrdering>): SuppressedDefaultOrdering {
    return convertToModel<SuppressedDefaultOrdering>(data || {}, metadata.SuppressedDefaultOrdering) 
  }
  
  /** Maps the input object and its descendants to a new, valid SuppressedDefaultOrdering implementation. */
  static map(data?: Partial<SuppressedDefaultOrdering>): SuppressedDefaultOrdering {
    return mapToModel<SuppressedDefaultOrdering>(data || {}, metadata.SuppressedDefaultOrdering) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.SuppressedDefaultOrdering; }
  
  /** Instantiate a new SuppressedDefaultOrdering, optionally basing it on the given data. */
  constructor(data?: Partial<SuppressedDefaultOrdering> | {[k: string]: any}) {
    Object.assign(this, SuppressedDefaultOrdering.map(data || {}));
  }
}


export interface Test extends Model<typeof metadata.Test> {
  testId: number | null
  complexModelId: number | null
  complexModel: ComplexModel | null
  testName: string | null
}
export class Test {
  
  /** Mutates the input object and its descendants into a valid Test implementation. */
  static convert(data?: Partial<Test>): Test {
    return convertToModel<Test>(data || {}, metadata.Test) 
  }
  
  /** Maps the input object and its descendants to a new, valid Test implementation. */
  static map(data?: Partial<Test>): Test {
    return mapToModel<Test>(data || {}, metadata.Test) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Test; }
  
  /** Instantiate a new Test, optionally basing it on the given data. */
  constructor(data?: Partial<Test> | {[k: string]: any}) {
    Object.assign(this, Test.map(data || {}));
  }
}


export interface TimeOnlyPk extends Model<typeof metadata.TimeOnlyPk> {
  timeOnlyPkId: Temporal.PlainTime | null
  name: string | null
}
export class TimeOnlyPk {
  
  /** Mutates the input object and its descendants into a valid TimeOnlyPk implementation. */
  static convert(data?: Partial<TimeOnlyPk>): TimeOnlyPk {
    return convertToModel<TimeOnlyPk>(data || {}, metadata.TimeOnlyPk) 
  }
  
  /** Maps the input object and its descendants to a new, valid TimeOnlyPk implementation. */
  static map(data?: Partial<TimeOnlyPk>): TimeOnlyPk {
    return mapToModel<TimeOnlyPk>(data || {}, metadata.TimeOnlyPk) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.TimeOnlyPk; }
  
  /** Instantiate a new TimeOnlyPk, optionally basing it on the given data. */
  constructor(data?: Partial<TimeOnlyPk> | {[k: string]: any}) {
    Object.assign(this, TimeOnlyPk.map(data || {}));
  }
}


export interface ZipCode extends Model<typeof metadata.ZipCode> {
  zip: string | null
  state: string | null
}
export class ZipCode {
  
  /** Mutates the input object and its descendants into a valid ZipCode implementation. */
  static convert(data?: Partial<ZipCode>): ZipCode {
    return convertToModel<ZipCode>(data || {}, metadata.ZipCode) 
  }
  
  /** Maps the input object and its descendants to a new, valid ZipCode implementation. */
  static map(data?: Partial<ZipCode>): ZipCode {
    return mapToModel<ZipCode>(data || {}, metadata.ZipCode) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ZipCode; }
  
  /** Instantiate a new ZipCode, optionally basing it on the given data. */
  constructor(data?: Partial<ZipCode> | {[k: string]: any}) {
    Object.assign(this, ZipCode.map(data || {}));
  }
}


export interface Dictionaries extends Model<typeof metadata.Dictionaries> {
  stringIntDict: Record<string, unknown> | null
  stringStringDict: Record<string, unknown> | null
  stringDoubleDict: Record<string, unknown> | null
  stringObjectDict: Record<string, unknown> | null
  nullableDict: Record<string, unknown> | null
  intStringDict: unknown | null
}
export class Dictionaries {
  
  /** Mutates the input object and its descendants into a valid Dictionaries implementation. */
  static convert(data?: Partial<Dictionaries>): Dictionaries {
    return convertToModel<Dictionaries>(data || {}, metadata.Dictionaries) 
  }
  
  /** Maps the input object and its descendants to a new, valid Dictionaries implementation. */
  static map(data?: Partial<Dictionaries>): Dictionaries {
    return mapToModel<Dictionaries>(data || {}, metadata.Dictionaries) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Dictionaries; }
  
  /** Instantiate a new Dictionaries, optionally basing it on the given data. */
  constructor(data?: Partial<Dictionaries> | {[k: string]: any}) {
    Object.assign(this, Dictionaries.map(data || {}));
  }
}


export interface ExternalChild extends Model<typeof metadata.ExternalChild> {
  value: string | null
}
export class ExternalChild {
  
  /** Mutates the input object and its descendants into a valid ExternalChild implementation. */
  static convert(data?: Partial<ExternalChild>): ExternalChild {
    return convertToModel<ExternalChild>(data || {}, metadata.ExternalChild) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalChild implementation. */
  static map(data?: Partial<ExternalChild>): ExternalChild {
    return mapToModel<ExternalChild>(data || {}, metadata.ExternalChild) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalChild; }
  
  /** Instantiate a new ExternalChild, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalChild> | {[k: string]: any}) {
    Object.assign(this, ExternalChild.map(data || {}));
  }
}


export interface ExternalChildAsInputOnly extends Model<typeof metadata.ExternalChildAsInputOnly> {
  value: string | null
  recursive: ExternalParentAsInputOnly | null
}
export class ExternalChildAsInputOnly {
  
  /** Mutates the input object and its descendants into a valid ExternalChildAsInputOnly implementation. */
  static convert(data?: Partial<ExternalChildAsInputOnly>): ExternalChildAsInputOnly {
    return convertToModel<ExternalChildAsInputOnly>(data || {}, metadata.ExternalChildAsInputOnly) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalChildAsInputOnly implementation. */
  static map(data?: Partial<ExternalChildAsInputOnly>): ExternalChildAsInputOnly {
    return mapToModel<ExternalChildAsInputOnly>(data || {}, metadata.ExternalChildAsInputOnly) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalChildAsInputOnly; }
  
  /** Instantiate a new ExternalChildAsInputOnly, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalChildAsInputOnly> | {[k: string]: any}) {
    Object.assign(this, ExternalChildAsInputOnly.map(data || {}));
  }
}


export interface ExternalChildAsOutputOnly extends Model<typeof metadata.ExternalChildAsOutputOnly> {
  value: string | null
  recursive: ExternalParentAsOutputOnly | null
}
export class ExternalChildAsOutputOnly {
  
  /** Mutates the input object and its descendants into a valid ExternalChildAsOutputOnly implementation. */
  static convert(data?: Partial<ExternalChildAsOutputOnly>): ExternalChildAsOutputOnly {
    return convertToModel<ExternalChildAsOutputOnly>(data || {}, metadata.ExternalChildAsOutputOnly) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalChildAsOutputOnly implementation. */
  static map(data?: Partial<ExternalChildAsOutputOnly>): ExternalChildAsOutputOnly {
    return mapToModel<ExternalChildAsOutputOnly>(data || {}, metadata.ExternalChildAsOutputOnly) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalChildAsOutputOnly; }
  
  /** Instantiate a new ExternalChildAsOutputOnly, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalChildAsOutputOnly> | {[k: string]: any}) {
    Object.assign(this, ExternalChildAsOutputOnly.map(data || {}));
  }
}


export interface ExternalParent extends Model<typeof metadata.ExternalParent> {
  valueArray: number[] | null
  valueNullableArray: number[] | null
  valueArrayNullable: number[] | null
  valueICollection: number[] | null
  valueNullableICollection: number[] | null
  valueICollectionNullable: number[] | null
  valueList: number[] | null
  stringICollection: string[] | null
  stringList: string[] | null
  refArray: ExternalChild[] | null
  refNullableArray: ExternalChild[] | null
  refArrayNullable: ExternalChild[] | null
  refICollection: ExternalChild[] | null
  refNullableICollection: ExternalChild[] | null
  refICollectionNullable: ExternalChild[] | null
  refList: ExternalChild[] | null
  refNullableList: ExternalChild[] | null
  refListNullable: ExternalChild[] | null
}
export class ExternalParent {
  
  /** Mutates the input object and its descendants into a valid ExternalParent implementation. */
  static convert(data?: Partial<ExternalParent>): ExternalParent {
    return convertToModel<ExternalParent>(data || {}, metadata.ExternalParent) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalParent implementation. */
  static map(data?: Partial<ExternalParent>): ExternalParent {
    return mapToModel<ExternalParent>(data || {}, metadata.ExternalParent) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalParent; }
  
  /** Instantiate a new ExternalParent, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalParent> | {[k: string]: any}) {
    Object.assign(this, ExternalParent.map(data || {}));
  }
}


export interface ExternalParentAsInputOnly extends Model<typeof metadata.ExternalParentAsInputOnly> {
  child: ExternalChildAsInputOnly | null
}
export class ExternalParentAsInputOnly {
  
  /** Mutates the input object and its descendants into a valid ExternalParentAsInputOnly implementation. */
  static convert(data?: Partial<ExternalParentAsInputOnly>): ExternalParentAsInputOnly {
    return convertToModel<ExternalParentAsInputOnly>(data || {}, metadata.ExternalParentAsInputOnly) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalParentAsInputOnly implementation. */
  static map(data?: Partial<ExternalParentAsInputOnly>): ExternalParentAsInputOnly {
    return mapToModel<ExternalParentAsInputOnly>(data || {}, metadata.ExternalParentAsInputOnly) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalParentAsInputOnly; }
  
  /** Instantiate a new ExternalParentAsInputOnly, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalParentAsInputOnly> | {[k: string]: any}) {
    Object.assign(this, ExternalParentAsInputOnly.map(data || {}));
  }
}


export interface ExternalParentAsOutputOnly extends Model<typeof metadata.ExternalParentAsOutputOnly> {
  child: ExternalChildAsOutputOnly | null
}
export class ExternalParentAsOutputOnly {
  
  /** Mutates the input object and its descendants into a valid ExternalParentAsOutputOnly implementation. */
  static convert(data?: Partial<ExternalParentAsOutputOnly>): ExternalParentAsOutputOnly {
    return convertToModel<ExternalParentAsOutputOnly>(data || {}, metadata.ExternalParentAsOutputOnly) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalParentAsOutputOnly implementation. */
  static map(data?: Partial<ExternalParentAsOutputOnly>): ExternalParentAsOutputOnly {
    return mapToModel<ExternalParentAsOutputOnly>(data || {}, metadata.ExternalParentAsOutputOnly) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalParentAsOutputOnly; }
  
  /** Instantiate a new ExternalParentAsOutputOnly, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalParentAsOutputOnly> | {[k: string]: any}) {
    Object.assign(this, ExternalParentAsOutputOnly.map(data || {}));
  }
}


export interface ExternalPolyBase<TMeta extends ClassType = typeof metadata.ExternalPolyBase | typeof metadata.ExternalPolyImplA | typeof metadata.ExternalPolyImplB> extends Model<TMeta> {
  baseField: string | null
}
export class ExternalPolyBase {
  
  /** Mutates the input object and its descendants into a valid ExternalPolyBase implementation. */
  static convert(data?: Partial<ExternalPolyBase>): ExternalPolyBase {
    return convertToModel<ExternalPolyBase>(data || {}, metadata.ExternalPolyBase) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalPolyBase implementation. */
  static map(data?: Partial<ExternalPolyBase>): ExternalPolyBase {
    return mapToModel<ExternalPolyBase>(data || {}, metadata.ExternalPolyBase) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalPolyBase || x?.$metadata.baseTypes?.includes(metadata.ExternalPolyBase); }
  
  /** Instantiate a new ExternalPolyBase, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalPolyBase> | {[k: string]: any}) {
    Object.assign(this, ExternalPolyBase.map(data || {}));
  }
}


export interface ExternalPolyHolder extends Model<typeof metadata.ExternalPolyHolder> {
  polyChild: ExternalPolyBase | null
  polyChildren: ExternalPolyBase[] | null
}
export class ExternalPolyHolder {
  
  /** Mutates the input object and its descendants into a valid ExternalPolyHolder implementation. */
  static convert(data?: Partial<ExternalPolyHolder>): ExternalPolyHolder {
    return convertToModel<ExternalPolyHolder>(data || {}, metadata.ExternalPolyHolder) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalPolyHolder implementation. */
  static map(data?: Partial<ExternalPolyHolder>): ExternalPolyHolder {
    return mapToModel<ExternalPolyHolder>(data || {}, metadata.ExternalPolyHolder) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalPolyHolder; }
  
  /** Instantiate a new ExternalPolyHolder, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalPolyHolder> | {[k: string]: any}) {
    Object.assign(this, ExternalPolyHolder.map(data || {}));
  }
}


export interface ExternalPolyImplA extends Model<typeof metadata.ExternalPolyImplA> {
  aField: string | null
  baseField: string | null
}
export class ExternalPolyImplA {
  
  /** Mutates the input object and its descendants into a valid ExternalPolyImplA implementation. */
  static convert(data?: Partial<ExternalPolyImplA>): ExternalPolyImplA {
    return convertToModel<ExternalPolyImplA>(data || {}, metadata.ExternalPolyImplA) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalPolyImplA implementation. */
  static map(data?: Partial<ExternalPolyImplA>): ExternalPolyImplA {
    return mapToModel<ExternalPolyImplA>(data || {}, metadata.ExternalPolyImplA) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalPolyImplA; }
  
  /** Instantiate a new ExternalPolyImplA, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalPolyImplA> | {[k: string]: any}) {
    Object.assign(this, ExternalPolyImplA.map(data || {}));
  }
}


export interface ExternalPolyImplB extends Model<typeof metadata.ExternalPolyImplB> {
  bField: string | null
  baseField: string | null
}
export class ExternalPolyImplB {
  
  /** Mutates the input object and its descendants into a valid ExternalPolyImplB implementation. */
  static convert(data?: Partial<ExternalPolyImplB>): ExternalPolyImplB {
    return convertToModel<ExternalPolyImplB>(data || {}, metadata.ExternalPolyImplB) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalPolyImplB implementation. */
  static map(data?: Partial<ExternalPolyImplB>): ExternalPolyImplB {
    return mapToModel<ExternalPolyImplB>(data || {}, metadata.ExternalPolyImplB) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalPolyImplB; }
  
  /** Instantiate a new ExternalPolyImplB, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalPolyImplB> | {[k: string]: any}) {
    Object.assign(this, ExternalPolyImplB.map(data || {}));
  }
}


export interface ExternalTypeWithDtoProp extends Model<typeof metadata.ExternalTypeWithDtoProp> {
  case: CaseDtoStandalone | null
  cases: CaseDtoStandalone[] | null
  casesList: CaseDtoStandalone[] | null
  casesArray: CaseDtoStandalone[] | null
}
export class ExternalTypeWithDtoProp {
  
  /** Mutates the input object and its descendants into a valid ExternalTypeWithDtoProp implementation. */
  static convert(data?: Partial<ExternalTypeWithDtoProp>): ExternalTypeWithDtoProp {
    return convertToModel<ExternalTypeWithDtoProp>(data || {}, metadata.ExternalTypeWithDtoProp) 
  }
  
  /** Maps the input object and its descendants to a new, valid ExternalTypeWithDtoProp implementation. */
  static map(data?: Partial<ExternalTypeWithDtoProp>): ExternalTypeWithDtoProp {
    return mapToModel<ExternalTypeWithDtoProp>(data || {}, metadata.ExternalTypeWithDtoProp) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ExternalTypeWithDtoProp; }
  
  /** Instantiate a new ExternalTypeWithDtoProp, optionally basing it on the given data. */
  constructor(data?: Partial<ExternalTypeWithDtoProp> | {[k: string]: any}) {
    Object.assign(this, ExternalTypeWithDtoProp.map(data || {}));
  }
}


export interface InitRecordWithDefaultCtor extends Model<typeof metadata.InitRecordWithDefaultCtor> {
  string: string | null
  num: number | null
  nestedRecord: PositionalRecord | null
}
export class InitRecordWithDefaultCtor {
  
  /** Mutates the input object and its descendants into a valid InitRecordWithDefaultCtor implementation. */
  static convert(data?: Partial<InitRecordWithDefaultCtor>): InitRecordWithDefaultCtor {
    return convertToModel<InitRecordWithDefaultCtor>(data || {}, metadata.InitRecordWithDefaultCtor) 
  }
  
  /** Maps the input object and its descendants to a new, valid InitRecordWithDefaultCtor implementation. */
  static map(data?: Partial<InitRecordWithDefaultCtor>): InitRecordWithDefaultCtor {
    return mapToModel<InitRecordWithDefaultCtor>(data || {}, metadata.InitRecordWithDefaultCtor) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.InitRecordWithDefaultCtor; }
  
  /** Instantiate a new InitRecordWithDefaultCtor, optionally basing it on the given data. */
  constructor(data?: Partial<InitRecordWithDefaultCtor> | {[k: string]: any}) {
    Object.assign(this, InitRecordWithDefaultCtor.map(data || {}));
  }
}


export interface InputOutputOnlyExternalTypeWithRequiredNonscalarProp extends Model<typeof metadata.InputOutputOnlyExternalTypeWithRequiredNonscalarProp> {
  id: number | null
  externalChild: ExternalChild | null
}
export class InputOutputOnlyExternalTypeWithRequiredNonscalarProp {
  
  /** Mutates the input object and its descendants into a valid InputOutputOnlyExternalTypeWithRequiredNonscalarProp implementation. */
  static convert(data?: Partial<InputOutputOnlyExternalTypeWithRequiredNonscalarProp>): InputOutputOnlyExternalTypeWithRequiredNonscalarProp {
    return convertToModel<InputOutputOnlyExternalTypeWithRequiredNonscalarProp>(data || {}, metadata.InputOutputOnlyExternalTypeWithRequiredNonscalarProp) 
  }
  
  /** Maps the input object and its descendants to a new, valid InputOutputOnlyExternalTypeWithRequiredNonscalarProp implementation. */
  static map(data?: Partial<InputOutputOnlyExternalTypeWithRequiredNonscalarProp>): InputOutputOnlyExternalTypeWithRequiredNonscalarProp {
    return mapToModel<InputOutputOnlyExternalTypeWithRequiredNonscalarProp>(data || {}, metadata.InputOutputOnlyExternalTypeWithRequiredNonscalarProp) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.InputOutputOnlyExternalTypeWithRequiredNonscalarProp; }
  
  /** Instantiate a new InputOutputOnlyExternalTypeWithRequiredNonscalarProp, optionally basing it on the given data. */
  constructor(data?: Partial<InputOutputOnlyExternalTypeWithRequiredNonscalarProp> | {[k: string]: any}) {
    Object.assign(this, InputOutputOnlyExternalTypeWithRequiredNonscalarProp.map(data || {}));
  }
}


export interface Location extends Model<typeof metadata.Location> {
  city: string | null
  state: string | null
  zip: string | null
}
export class Location {
  
  /** Mutates the input object and its descendants into a valid Location implementation. */
  static convert(data?: Partial<Location>): Location {
    return convertToModel<Location>(data || {}, metadata.Location) 
  }
  
  /** Maps the input object and its descendants to a new, valid Location implementation. */
  static map(data?: Partial<Location>): Location {
    return mapToModel<Location>(data || {}, metadata.Location) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.Location; }
  
  /** Instantiate a new Location, optionally basing it on the given data. */
  constructor(data?: Partial<Location> | {[k: string]: any}) {
    Object.assign(this, Location.map(data || {}));
  }
}


export interface NodaTimeValues extends Model<typeof metadata.NodaTimeValues> {
  instant: Temporal.Instant | null
  instantNullable: Temporal.Instant | null
  localDateTime: Temporal.PlainDateTime | null
  localDate: Temporal.PlainDate | null
  localTime: Temporal.PlainTime | null
  localDateTimeDateOnly: Temporal.PlainDateTime | null
  offsetDateTime: unknown | null
  zonedDateTime: unknown | null
  period: unknown | null
}
export class NodaTimeValues {
  
  /** Mutates the input object and its descendants into a valid NodaTimeValues implementation. */
  static convert(data?: Partial<NodaTimeValues>): NodaTimeValues {
    return convertToModel<NodaTimeValues>(data || {}, metadata.NodaTimeValues) 
  }
  
  /** Maps the input object and its descendants to a new, valid NodaTimeValues implementation. */
  static map(data?: Partial<NodaTimeValues>): NodaTimeValues {
    return mapToModel<NodaTimeValues>(data || {}, metadata.NodaTimeValues) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.NodaTimeValues; }
  
  /** Instantiate a new NodaTimeValues, optionally basing it on the given data. */
  constructor(data?: Partial<NodaTimeValues> | {[k: string]: any}) {
    Object.assign(this, NodaTimeValues.map(data || {}));
  }
}


export interface OutputOnlyExternalTypeWithoutDefaultCtor extends Model<typeof metadata.OutputOnlyExternalTypeWithoutDefaultCtor> {
  bar: string | null
  baz: string | null
}
export class OutputOnlyExternalTypeWithoutDefaultCtor {
  
  /** Mutates the input object and its descendants into a valid OutputOnlyExternalTypeWithoutDefaultCtor implementation. */
  static convert(data?: Partial<OutputOnlyExternalTypeWithoutDefaultCtor>): OutputOnlyExternalTypeWithoutDefaultCtor {
    return convertToModel<OutputOnlyExternalTypeWithoutDefaultCtor>(data || {}, metadata.OutputOnlyExternalTypeWithoutDefaultCtor) 
  }
  
  /** Maps the input object and its descendants to a new, valid OutputOnlyExternalTypeWithoutDefaultCtor implementation. */
  static map(data?: Partial<OutputOnlyExternalTypeWithoutDefaultCtor>): OutputOnlyExternalTypeWithoutDefaultCtor {
    return mapToModel<OutputOnlyExternalTypeWithoutDefaultCtor>(data || {}, metadata.OutputOnlyExternalTypeWithoutDefaultCtor) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.OutputOnlyExternalTypeWithoutDefaultCtor; }
  
  /** Instantiate a new OutputOnlyExternalTypeWithoutDefaultCtor, optionally basing it on the given data. */
  constructor(data?: Partial<OutputOnlyExternalTypeWithoutDefaultCtor> | {[k: string]: any}) {
    Object.assign(this, OutputOnlyExternalTypeWithoutDefaultCtor.map(data || {}));
  }
}


export interface OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties extends Model<typeof metadata.OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties> {
  message: string | null
}
export class OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties {
  
  /** Mutates the input object and its descendants into a valid OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties implementation. */
  static convert(data?: Partial<OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties>): OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties {
    return convertToModel<OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties>(data || {}, metadata.OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties) 
  }
  
  /** Maps the input object and its descendants to a new, valid OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties implementation. */
  static map(data?: Partial<OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties>): OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties {
    return mapToModel<OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties>(data || {}, metadata.OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties; }
  
  /** Instantiate a new OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties, optionally basing it on the given data. */
  constructor(data?: Partial<OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties> | {[k: string]: any}) {
    Object.assign(this, OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties.map(data || {}));
  }
}


export interface OutputOnlyExternalTypeWithRequiredEntityProp extends Model<typeof metadata.OutputOnlyExternalTypeWithRequiredEntityProp> {
  id: number | null
  entity: ComplexModel | null
}
export class OutputOnlyExternalTypeWithRequiredEntityProp {
  
  /** Mutates the input object and its descendants into a valid OutputOnlyExternalTypeWithRequiredEntityProp implementation. */
  static convert(data?: Partial<OutputOnlyExternalTypeWithRequiredEntityProp>): OutputOnlyExternalTypeWithRequiredEntityProp {
    return convertToModel<OutputOnlyExternalTypeWithRequiredEntityProp>(data || {}, metadata.OutputOnlyExternalTypeWithRequiredEntityProp) 
  }
  
  /** Maps the input object and its descendants to a new, valid OutputOnlyExternalTypeWithRequiredEntityProp implementation. */
  static map(data?: Partial<OutputOnlyExternalTypeWithRequiredEntityProp>): OutputOnlyExternalTypeWithRequiredEntityProp {
    return mapToModel<OutputOnlyExternalTypeWithRequiredEntityProp>(data || {}, metadata.OutputOnlyExternalTypeWithRequiredEntityProp) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.OutputOnlyExternalTypeWithRequiredEntityProp; }
  
  /** Instantiate a new OutputOnlyExternalTypeWithRequiredEntityProp, optionally basing it on the given data. */
  constructor(data?: Partial<OutputOnlyExternalTypeWithRequiredEntityProp> | {[k: string]: any}) {
    Object.assign(this, OutputOnlyExternalTypeWithRequiredEntityProp.map(data || {}));
  }
}


export interface PersonCriteria extends Model<typeof metadata.PersonCriteria> {
  personIds: number[] | null
  name: string | null
  subCriteria: PersonCriteria[] | null
  gender: Genders | null
  date: Temporal.Instant | null
  adminOnly: string | null
}
export class PersonCriteria {
  
  /** Mutates the input object and its descendants into a valid PersonCriteria implementation. */
  static convert(data?: Partial<PersonCriteria>): PersonCriteria {
    return convertToModel<PersonCriteria>(data || {}, metadata.PersonCriteria) 
  }
  
  /** Maps the input object and its descendants to a new, valid PersonCriteria implementation. */
  static map(data?: Partial<PersonCriteria>): PersonCriteria {
    return mapToModel<PersonCriteria>(data || {}, metadata.PersonCriteria) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.PersonCriteria; }
  
  /** Instantiate a new PersonCriteria, optionally basing it on the given data. */
  constructor(data?: Partial<PersonCriteria> | {[k: string]: any}) {
    Object.assign(this, PersonCriteria.map(data || {}));
  }
}


export interface PositionalRecord extends Model<typeof metadata.PositionalRecord> {
  string: string | null
  num: number | null
  date: Temporal.PlainDateTime | null
}
export class PositionalRecord {
  
  /** Mutates the input object and its descendants into a valid PositionalRecord implementation. */
  static convert(data?: Partial<PositionalRecord>): PositionalRecord {
    return convertToModel<PositionalRecord>(data || {}, metadata.PositionalRecord) 
  }
  
  /** Maps the input object and its descendants to a new, valid PositionalRecord implementation. */
  static map(data?: Partial<PositionalRecord>): PositionalRecord {
    return mapToModel<PositionalRecord>(data || {}, metadata.PositionalRecord) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.PositionalRecord; }
  
  /** Instantiate a new PositionalRecord, optionally basing it on the given data. */
  constructor(data?: Partial<PositionalRecord> | {[k: string]: any}) {
    Object.assign(this, PositionalRecord.map(data || {}));
  }
}


export interface SimpleModelTarget extends Model<typeof metadata.SimpleModelTarget> {
  id: number | null
  name: string | null
  createdDate: Temporal.PlainDateTime | null
}
export class SimpleModelTarget {
  
  /** Mutates the input object and its descendants into a valid SimpleModelTarget implementation. */
  static convert(data?: Partial<SimpleModelTarget>): SimpleModelTarget {
    return convertToModel<SimpleModelTarget>(data || {}, metadata.SimpleModelTarget) 
  }
  
  /** Maps the input object and its descendants to a new, valid SimpleModelTarget implementation. */
  static map(data?: Partial<SimpleModelTarget>): SimpleModelTarget {
    return mapToModel<SimpleModelTarget>(data || {}, metadata.SimpleModelTarget) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.SimpleModelTarget; }
  
  /** Instantiate a new SimpleModelTarget, optionally basing it on the given data. */
  constructor(data?: Partial<SimpleModelTarget> | {[k: string]: any}) {
    Object.assign(this, SimpleModelTarget.map(data || {}));
  }
}


export interface StandaloneReadonly extends Model<typeof metadata.StandaloneReadonly> {
  id: number | null
  name: string | null
  description: string | null
}
export class StandaloneReadonly {
  
  /** Mutates the input object and its descendants into a valid StandaloneReadonly implementation. */
  static convert(data?: Partial<StandaloneReadonly>): StandaloneReadonly {
    return convertToModel<StandaloneReadonly>(data || {}, metadata.StandaloneReadonly) 
  }
  
  /** Maps the input object and its descendants to a new, valid StandaloneReadonly implementation. */
  static map(data?: Partial<StandaloneReadonly>): StandaloneReadonly {
    return mapToModel<StandaloneReadonly>(data || {}, metadata.StandaloneReadonly) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.StandaloneReadonly; }
  
  /** Instantiate a new StandaloneReadonly, optionally basing it on the given data. */
  constructor(data?: Partial<StandaloneReadonly> | {[k: string]: any}) {
    Object.assign(this, StandaloneReadonly.map(data || {}));
  }
}
export namespace StandaloneReadonly {
  export namespace DataSources {
    
    export class DefaultSource implements DataSource<typeof metadata.StandaloneReadonly.dataSources.defaultSource> {
      readonly $metadata = metadata.StandaloneReadonly.dataSources.defaultSource
    }
  }
}


export interface StandaloneReadWrite extends Model<typeof metadata.StandaloneReadWrite> {
  id: number | null
  name: string | null
  date: Temporal.Instant | null
}
export class StandaloneReadWrite {
  
  /** Mutates the input object and its descendants into a valid StandaloneReadWrite implementation. */
  static convert(data?: Partial<StandaloneReadWrite>): StandaloneReadWrite {
    return convertToModel<StandaloneReadWrite>(data || {}, metadata.StandaloneReadWrite) 
  }
  
  /** Maps the input object and its descendants to a new, valid StandaloneReadWrite implementation. */
  static map(data?: Partial<StandaloneReadWrite>): StandaloneReadWrite {
    return mapToModel<StandaloneReadWrite>(data || {}, metadata.StandaloneReadWrite) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.StandaloneReadWrite; }
  
  /** Instantiate a new StandaloneReadWrite, optionally basing it on the given data. */
  constructor(data?: Partial<StandaloneReadWrite> | {[k: string]: any}) {
    Object.assign(this, StandaloneReadWrite.map(data || {}));
  }
}
export namespace StandaloneReadWrite {
  export namespace DataSources {
    
    export class DefaultSource implements DataSource<typeof metadata.StandaloneReadWrite.dataSources.defaultSource> {
      readonly $metadata = metadata.StandaloneReadWrite.dataSources.defaultSource
    }
  }
}


export interface StudentWrapper extends Model<typeof metadata.StudentWrapper> {
  name: string | null
  student: Student | null
}
export class StudentWrapper {
  
  /** Mutates the input object and its descendants into a valid StudentWrapper implementation. */
  static convert(data?: Partial<StudentWrapper>): StudentWrapper {
    return convertToModel<StudentWrapper>(data || {}, metadata.StudentWrapper) 
  }
  
  /** Maps the input object and its descendants to a new, valid StudentWrapper implementation. */
  static map(data?: Partial<StudentWrapper>): StudentWrapper {
    return mapToModel<StudentWrapper>(data || {}, metadata.StudentWrapper) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.StudentWrapper; }
  
  /** Instantiate a new StudentWrapper, optionally basing it on the given data. */
  constructor(data?: Partial<StudentWrapper> | {[k: string]: any}) {
    Object.assign(this, StudentWrapper.map(data || {}));
  }
}


export interface ValidationTarget extends Model<typeof metadata.ValidationTarget> {
  id: number | null
  productId: string | null
  email: string | null
  number: number | null
  optionalChild: ValidationTargetChild | null
  requiredChild: ValidationTargetChild | null
  nonInputtableNonNullableChild: ValidationTargetChild | null
}
export class ValidationTarget {
  
  /** Mutates the input object and its descendants into a valid ValidationTarget implementation. */
  static convert(data?: Partial<ValidationTarget>): ValidationTarget {
    return convertToModel<ValidationTarget>(data || {}, metadata.ValidationTarget) 
  }
  
  /** Maps the input object and its descendants to a new, valid ValidationTarget implementation. */
  static map(data?: Partial<ValidationTarget>): ValidationTarget {
    return mapToModel<ValidationTarget>(data || {}, metadata.ValidationTarget) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ValidationTarget; }
  
  /** Instantiate a new ValidationTarget, optionally basing it on the given data. */
  constructor(data?: Partial<ValidationTarget> | {[k: string]: any}) {
    Object.assign(this, ValidationTarget.map(data || {}));
  }
}


export interface ValidationTargetChild extends Model<typeof metadata.ValidationTargetChild> {
  string: string | null
  requiredVal: string | null
}
export class ValidationTargetChild {
  
  /** Mutates the input object and its descendants into a valid ValidationTargetChild implementation. */
  static convert(data?: Partial<ValidationTargetChild>): ValidationTargetChild {
    return convertToModel<ValidationTargetChild>(data || {}, metadata.ValidationTargetChild) 
  }
  
  /** Maps the input object and its descendants to a new, valid ValidationTargetChild implementation. */
  static map(data?: Partial<ValidationTargetChild>): ValidationTargetChild {
    return mapToModel<ValidationTargetChild>(data || {}, metadata.ValidationTargetChild) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.ValidationTargetChild; }
  
  /** Instantiate a new ValidationTargetChild, optionally basing it on the given data. */
  constructor(data?: Partial<ValidationTargetChild> | {[k: string]: any}) {
    Object.assign(this, ValidationTargetChild.map(data || {}));
  }
}


export interface WeatherData extends Model<typeof metadata.WeatherData> {
  tempFahrenheit: number | null
  humidity: number | null
  location: Location | null
}
export class WeatherData {
  
  /** Mutates the input object and its descendants into a valid WeatherData implementation. */
  static convert(data?: Partial<WeatherData>): WeatherData {
    return convertToModel<WeatherData>(data || {}, metadata.WeatherData) 
  }
  
  /** Maps the input object and its descendants to a new, valid WeatherData implementation. */
  static map(data?: Partial<WeatherData>): WeatherData {
    return mapToModel<WeatherData>(data || {}, metadata.WeatherData) 
  }
  
  static [Symbol.hasInstance](x: any) { return x?.$metadata === metadata.WeatherData; }
  
  /** Instantiate a new WeatherData, optionally basing it on the given data. */
  constructor(data?: Partial<WeatherData> | {[k: string]: any}) {
    Object.assign(this, WeatherData.map(data || {}));
  }
}


declare module "coalesce-vue/lib/model" {
  interface EnumTypeLookup {
    EnumPkId: EnumPkId
    Genders: Genders
    Grade: Grade
    SkyConditions: SkyConditions
    Statuses: Statuses
    StringSerializedEnum: StringSerializedEnum
    Titles: Titles
  }
  interface ModelTypeLookup {
    AbstractImpl1: AbstractImpl1
    AbstractImpl2: AbstractImpl2
    AbstractModel: AbstractModel
    AbstractModelPerson: AbstractModelPerson
    Advisor: Advisor
    Case: Case
    CaseDtoStandalone: CaseDtoStandalone
    CaseProduct: CaseProduct
    Company: Company
    ComplexModel: ComplexModel
    ComplexModelDependent: ComplexModelDependent
    Course: Course
    DateOnlyPk: DateOnlyPk
    DateTimeOffsetPk: DateTimeOffsetPk
    DateTimePk: DateTimePk
    Dictionaries: Dictionaries
    EnumPk: EnumPk
    ExternalChild: ExternalChild
    ExternalChildAsInputOnly: ExternalChildAsInputOnly
    ExternalChildAsOutputOnly: ExternalChildAsOutputOnly
    ExternalParent: ExternalParent
    ExternalParentAsInputOnly: ExternalParentAsInputOnly
    ExternalParentAsOutputOnly: ExternalParentAsOutputOnly
    ExternalPolyBase: ExternalPolyBase
    ExternalPolyHolder: ExternalPolyHolder
    ExternalPolyImplA: ExternalPolyImplA
    ExternalPolyImplB: ExternalPolyImplB
    ExternalTypeWithDtoProp: ExternalTypeWithDtoProp
    InitRecordWithDefaultCtor: InitRecordWithDefaultCtor
    InputOutputOnlyExternalTypeWithRequiredNonscalarProp: InputOutputOnlyExternalTypeWithRequiredNonscalarProp
    Location: Location
    MultipleParents: MultipleParents
    NodaTimeValues: NodaTimeValues
    OneToOneManyChildren: OneToOneManyChildren
    OneToOneParent: OneToOneParent
    OneToOneSeparateKeyChild: OneToOneSeparateKeyChild
    OneToOneSharedKeyChild1: OneToOneSharedKeyChild1
    OneToOneSharedKeyChild2: OneToOneSharedKeyChild2
    OutputOnlyExternalTypeWithoutDefaultCtor: OutputOnlyExternalTypeWithoutDefaultCtor
    OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties: OutputOnlyExternalTypeWithoutDefaultCtorWithInputMappableProperties
    OutputOnlyExternalTypeWithRequiredEntityProp: OutputOnlyExternalTypeWithRequiredEntityProp
    Parent1: Parent1
    Parent2: Parent2
    Person: Person
    PersonCriteria: PersonCriteria
    PositionalRecord: PositionalRecord
    Product: Product
    ReadOnlyEntityUsedAsMethodInput: ReadOnlyEntityUsedAsMethodInput
    RecursiveHierarchy: RecursiveHierarchy
    RequiredAndInitModel: RequiredAndInitModel
    RequiredInternalUseModel: RequiredInternalUseModel
    SelfOwnedTenant: SelfOwnedTenant
    SelfOwnedTenantConsumer: SelfOwnedTenantConsumer
    Sibling: Sibling
    SimpleModelTarget: SimpleModelTarget
    StandaloneReadonly: StandaloneReadonly
    StandaloneReadWrite: StandaloneReadWrite
    StringIdentity: StringIdentity
    Student: Student
    StudentWrapper: StudentWrapper
    SuppressedDefaultOrdering: SuppressedDefaultOrdering
    Test: Test
    TimeOnlyPk: TimeOnlyPk
    ValidationTarget: ValidationTarget
    ValidationTargetChild: ValidationTargetChild
    WeatherData: WeatherData
    ZipCode: ZipCode
  }
}
