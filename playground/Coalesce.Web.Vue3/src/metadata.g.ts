// Generated code - do not edit directly. Generated with: pnpm coalesce

import { getEnumMeta, solidify } from 'coalesce-vue/lib/metadata'
import type {
  Domain, ModelType, ObjectType, HiddenAreas, BehaviorFlags, 
  PrimitiveProperty, ForeignKeyProperty, PrimaryKeyProperty,
  ModelCollectionNavigationProperty, ModelReferenceNavigationProperty
} from 'coalesce-vue/lib/metadata'


const domain: Domain = { enums: {}, types: {}, services: {} }
export const AuditEntryState = domain.enums.AuditEntryState = {
  name: "AuditEntryState" as const,
  displayName: "Audit Entry State",
  type: "enum",
  ...getEnumMeta<"EntityAdded"|"EntityDeleted"|"EntityModified">([
  {
    value: 0,
    strValue: "EntityAdded",
    displayName: "Entity Added",
  },
  {
    value: 1,
    strValue: "EntityDeleted",
    displayName: "Entity Deleted",
  },
  {
    value: 2,
    strValue: "EntityModified",
    displayName: "Entity Modified",
  },
  ]),
}
export const Genders = domain.enums.Genders = {
  name: "Genders" as const,
  displayName: "Genders",
  type: "enum",
  ...getEnumMeta<"NonSpecified"|"Male"|"Female">([
  {
    value: 0,
    strValue: "NonSpecified",
    displayName: "Non Specified",
  },
  {
    value: 1,
    strValue: "Male",
    displayName: "Male",
  },
  {
    value: 2,
    strValue: "Female",
    displayName: "Female",
  },
  ]),
}
export const Statuses = domain.enums.Statuses = {
  name: "Statuses" as const,
  displayName: "Statuses",
  type: "enum",
  format: "string",
  ...getEnumMeta<"Open"|"InProgress"|"Resolved"|"ClosedNoSolution"|"Cancelled">([
  {
    value: 0,
    strValue: "Open",
    displayName: "Open",
  },
  {
    value: 1,
    strValue: "InProgress",
    displayName: "In Progress",
  },
  {
    value: 2,
    strValue: "Resolved",
    displayName: "Resolved",
  },
  {
    value: 3,
    strValue: "ClosedNoSolution",
    displayName: "Closed, No Solution",
    description: "The case was closed without being solved.",
  },
  {
    value: 4,
    strValue: "Cancelled",
    displayName: "Cancelled",
  },
  ]),
}
export const Titles = domain.enums.Titles = {
  name: "Titles" as const,
  displayName: "Titles",
  type: "enum",
  ...getEnumMeta<"Mr"|"Ms"|"Mrs"|"Miss">([
  {
    value: 0,
    strValue: "Mr",
    displayName: "Mr",
  },
  {
    value: 1,
    strValue: "Ms",
    displayName: "Ms",
  },
  {
    value: 2,
    strValue: "Mrs",
    displayName: "Mrs",
  },
  {
    value: 4,
    strValue: "Miss",
    displayName: "Miss",
  },
  ]),
}
export const AbstractClass = domain.types.AbstractClass = {
  name: "AbstractClass" as const,
  displayName: "Abstract Class",
  get displayProp() { return this.props.id }, 
  abstract: true,
  get derivedTypes() { return [
    (domain.types.AbstractClassImpl as ModelType & { name: "AbstractClassImpl" }),
  ]},
  type: "model",
  controllerRoute: "AbstractClass",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 0 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    abstractClassString: {
      name: "abstractClassString",
      displayName: "Abstract Class String",
      type: "string",
      role: "value",
    },
    abstractModelPeople: {
      name: "abstractModelPeople",
      displayName: "Abstract Model People",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "model",
        get typeDef() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }) },
      },
      role: "collectionNavigation",
      get foreignKey() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClassId as ForeignKeyProperty },
      get inverseNavigation() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClass as ModelReferenceNavigationProperty },
      manyToMany: {
        name: "people",
        displayName: "People",
        get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
        get farForeignKey() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.personId as ForeignKeyProperty },
        get farNavigationProp() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.person as ModelReferenceNavigationProperty },
        get nearForeignKey() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClassId as ForeignKeyProperty },
        get nearNavigationProp() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClass as ModelReferenceNavigationProperty },
      },
      dontSerialize: true,
    },
  },
  methods: {
    getId: {
      name: "getId",
      displayName: "Get Id",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }).props.id },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "number",
        role: "value",
      },
    },
    getCount: {
      name: "getCount",
      displayName: "Get Count",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "number",
        role: "value",
      },
    },
    echoAbstractModel: {
      name: "echoAbstractModel",
      displayName: "Echo Abstract Model",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        model: {
          name: "model",
          displayName: "Model",
          type: "model",
          get typeDef() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }) },
          role: "value",
          rules: {
            required: val => val != null || "Model is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "model",
        get typeDef() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }) },
        role: "value",
      },
    },
  },
  dataSources: {
    defaultSource: {
      type: "dataSource",
      name: "DefaultSource" as const,
      displayName: "Default Source",
      isDefault: true,
      props: {
      },
    },
  },
}
export const AbstractClassImpl = domain.types.AbstractClassImpl = {
  name: "AbstractClassImpl" as const,
  displayName: "Abstract Class Impl",
  get displayProp() { return this.props.id }, 
  get baseTypes() { return [
    (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }),
  ]},
  type: "model",
  controllerRoute: "AbstractClassImpl",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    implString: {
      name: "implString",
      displayName: "Impl String",
      type: "string",
      role: "value",
    },
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    abstractClassString: {
      name: "abstractClassString",
      displayName: "Abstract Class String",
      type: "string",
      role: "value",
    },
    abstractModelPeople: {
      name: "abstractModelPeople",
      displayName: "Abstract Model People",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "model",
        get typeDef() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }) },
      },
      role: "collectionNavigation",
      get foreignKey() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClassId as ForeignKeyProperty },
      get inverseNavigation() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClass as ModelReferenceNavigationProperty },
      manyToMany: {
        name: "people",
        displayName: "People",
        get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
        get farForeignKey() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.personId as ForeignKeyProperty },
        get farNavigationProp() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.person as ModelReferenceNavigationProperty },
        get nearForeignKey() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClassId as ForeignKeyProperty },
        get nearNavigationProp() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClass as ModelReferenceNavigationProperty },
      },
      dontSerialize: true,
    },
  },
  methods: {
    getId: {
      name: "getId",
      displayName: "Get Id",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }).props.id },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "number",
        role: "value",
      },
    },
    getCount: {
      name: "getCount",
      displayName: "Get Count",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "number",
        role: "value",
      },
    },
    echoAbstractModel: {
      name: "echoAbstractModel",
      displayName: "Echo Abstract Model",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        model: {
          name: "model",
          displayName: "Model",
          type: "model",
          get typeDef() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }) },
          role: "value",
          rules: {
            required: val => val != null || "Model is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "model",
        get typeDef() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }) },
        role: "value",
      },
    },
  },
  dataSources: {
    defaultSource: {
      type: "dataSource",
      name: "DefaultSource" as const,
      displayName: "Default Source",
      isDefault: true,
      props: {
      },
    },
  },
}
export const AbstractClassPerson = domain.types.AbstractClassPerson = {
  name: "AbstractClassPerson" as const,
  displayName: "Abstract Class Person",
  get displayProp() { return this.props.id }, 
  type: "model",
  controllerRoute: "AbstractClassPerson",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    personId: {
      name: "personId",
      displayName: "Person Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get principalType() { return (domain.types.Person as ModelType & { name: "Person" }) },
      get navigationProp() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.person as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
      rules: {
        required: val => val != null || "Person is required.",
      }
    },
    person: {
      name: "person",
      displayName: "Person",
      type: "model",
      get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.personId as ForeignKeyProperty },
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      dontSerialize: true,
    },
    abstractClassId: {
      name: "abstractClassId",
      displayName: "Abstract Class Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }).props.id as PrimaryKeyProperty },
      get principalType() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }) },
      get navigationProp() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClass as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
      rules: {
        required: val => val != null || "Abstract Class is required.",
      }
    },
    abstractClass: {
      name: "abstractClass",
      displayName: "Abstract Class",
      type: "model",
      get typeDef() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.AbstractClassPerson as ModelType & { name: "AbstractClassPerson" }).props.abstractClassId as ForeignKeyProperty },
      get principalKey() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }).props.id as PrimaryKeyProperty },
      get inverseNavigation() { return (domain.types.AbstractClass as ModelType & { name: "AbstractClass" }).props.abstractModelPeople as ModelCollectionNavigationProperty },
      dontSerialize: true,
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const AuditLog = domain.types.AuditLog = {
  name: "AuditLog" as const,
  displayName: "Audit Log",
  get displayProp() { return this.props.type }, 
  type: "model",
  controllerRoute: "AuditLog",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 0 as BehaviorFlags,
  props: {
    message: {
      name: "message",
      displayName: "Message",
      type: "string",
      role: "value",
    },
    userId: {
      name: "userId",
      displayName: "User Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get principalType() { return (domain.types.Person as ModelType & { name: "Person" }) },
      get navigationProp() { return (domain.types.AuditLog as ModelType & { name: "AuditLog" }).props.user as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
    },
    user: {
      name: "user",
      displayName: "User",
      type: "model",
      get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.AuditLog as ModelType & { name: "AuditLog" }).props.userId as ForeignKeyProperty },
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      dontSerialize: true,
    },
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    type: {
      name: "type",
      displayName: "Type",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Type is required.",
        maxLength: val => !val || val.length <= 100 || "Type may not be more than 100 characters.",
      }
    },
    keyValue: {
      name: "keyValue",
      displayName: "Key Value",
      type: "string",
      role: "value",
    },
    description: {
      name: "description",
      displayName: "Description",
      type: "string",
      role: "value",
    },
    state: {
      name: "state",
      displayName: "Change Type",
      type: "enum",
      get typeDef() { return AuditEntryState },
      role: "value",
    },
    date: {
      name: "date",
      displayName: "Date",
      type: "date",
      dateKind: "datetime",
      role: "value",
    },
    properties: {
      name: "properties",
      displayName: "Properties",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "model",
        get typeDef() { return (domain.types.AuditLogProperty as ModelType & { name: "AuditLogProperty" }) },
      },
      role: "collectionNavigation",
      get foreignKey() { return (domain.types.AuditLogProperty as ModelType & { name: "AuditLogProperty" }).props.parentId as ForeignKeyProperty },
      dontSerialize: true,
    },
    clientIp: {
      name: "clientIp",
      displayName: "Client IP",
      type: "string",
      role: "value",
    },
    referrer: {
      name: "referrer",
      displayName: "Referrer",
      type: "string",
      role: "value",
    },
    endpoint: {
      name: "endpoint",
      displayName: "Endpoint",
      type: "string",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const AuditLogProperty = domain.types.AuditLogProperty = {
  name: "AuditLogProperty" as const,
  displayName: "Audit Log Property",
  get displayProp() { return this.props.propertyName }, 
  type: "model",
  controllerRoute: "AuditLogProperty",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 0 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    parentId: {
      name: "parentId",
      displayName: "Parent Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.AuditLog as ModelType & { name: "AuditLog" }).props.id as PrimaryKeyProperty },
      get principalType() { return (domain.types.AuditLog as ModelType & { name: "AuditLog" }) },
      rules: {
        required: val => val != null || "Parent Id is required.",
      }
    },
    propertyName: {
      name: "propertyName",
      displayName: "Property Name",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Property Name is required.",
        maxLength: val => !val || val.length <= 100 || "Property Name may not be more than 100 characters.",
      }
    },
    oldValue: {
      name: "oldValue",
      displayName: "Old Value",
      type: "string",
      role: "value",
    },
    oldValueDescription: {
      name: "oldValueDescription",
      displayName: "Old Value Description",
      type: "string",
      role: "value",
    },
    newValue: {
      name: "newValue",
      displayName: "New Value",
      type: "string",
      role: "value",
    },
    newValueDescription: {
      name: "newValueDescription",
      displayName: "New Value Description",
      type: "string",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const BaseClass = domain.types.BaseClass = {
  name: "BaseClass" as const,
  displayName: "Base Class",
  get displayProp() { return this.props.id }, 
  get derivedTypes() { return [
    (domain.types.BaseClassDerived as ModelType & { name: "BaseClassDerived" }),
  ]},
  type: "model",
  controllerRoute: "BaseClass",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    baseClassString: {
      name: "baseClassString",
      displayName: "Base Class String",
      type: "string",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const BaseClassDerived = domain.types.BaseClassDerived = {
  name: "BaseClassDerived" as const,
  displayName: "Base Class Derived",
  get displayProp() { return this.props.id }, 
  get baseTypes() { return [
    (domain.types.BaseClass as ModelType & { name: "BaseClass" }),
  ]},
  type: "model",
  controllerRoute: "BaseClassDerived",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    derivedClassString: {
      name: "derivedClassString",
      displayName: "Derived Class String",
      type: "string",
      role: "value",
    },
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    baseClassString: {
      name: "baseClassString",
      displayName: "Base Class String",
      type: "string",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const Case = domain.types.Case = {
  name: "Case" as const,
  displayName: "Case",
  get displayProp() { return this.props.title }, 
  type: "model",
  controllerRoute: "Case",
  get keyProp() { return this.props.caseKey }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    caseKey: {
      name: "caseKey",
      displayName: "Case Key",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    title: {
      name: "title",
      displayName: "Title",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "You must enter a title for the case.",
      }
    },
    description: {
      name: "description",
      displayName: "Description",
      description: "User-provided description of the issue",
      type: "string",
      subtype: "multiline",
      role: "value",
    },
    openedAt: {
      name: "openedAt",
      displayName: "Opened At",
      description: "Date and time when the case was opened",
      type: "date",
      dateKind: "datetime",
      role: "value",
    },
    assignedToId: {
      name: "assignedToId",
      displayName: "Assigned To Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get principalType() { return (domain.types.Person as ModelType & { name: "Person" }) },
      get navigationProp() { return (domain.types.Case as ModelType & { name: "Case" }).props.assignedTo as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
    },
    assignedTo: {
      name: "assignedTo",
      displayName: "Assigned To",
      type: "model",
      get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.Case as ModelType & { name: "Case" }).props.assignedToId as ForeignKeyProperty },
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get inverseNavigation() { return (domain.types.Person as ModelType & { name: "Person" }).props.casesAssigned as ModelCollectionNavigationProperty },
      dontSerialize: true,
    },
    reportedById: {
      name: "reportedById",
      displayName: "Reported By Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get principalType() { return (domain.types.Person as ModelType & { name: "Person" }) },
      get navigationProp() { return (domain.types.Case as ModelType & { name: "Case" }).props.reportedBy as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
    },
    reportedBy: {
      name: "reportedBy",
      displayName: "Reported By",
      description: "Person who originally reported the case",
      type: "model",
      get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.Case as ModelType & { name: "Case" }).props.reportedById as ForeignKeyProperty },
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get inverseNavigation() { return (domain.types.Person as ModelType & { name: "Person" }).props.casesReported as ModelCollectionNavigationProperty },
      dontSerialize: true,
    },
    attachmentSize: {
      name: "attachmentSize",
      displayName: "Attachment Size",
      type: "number",
      role: "value",
      dontSerialize: true,
    },
    attachmentName: {
      name: "attachmentName",
      displayName: "Attachment Name",
      type: "string",
      role: "value",
      dontSerialize: true,
    },
    attachmentType: {
      name: "attachmentType",
      displayName: "Attachment Type",
      type: "string",
      role: "value",
    },
    attachmentHash: {
      name: "attachmentHash",
      displayName: "Attachment Hash",
      type: "binary",
      base64: true,
      role: "value",
      dontSerialize: true,
    },
    severity: {
      name: "severity",
      displayName: "Severity",
      type: "string",
      subtype: "color",
      role: "value",
    },
    status: {
      name: "status",
      displayName: "Status",
      type: "enum",
      get typeDef() { return Statuses },
      role: "value",
    },
    numbers: {
      name: "numbers",
      displayName: "Numbers",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "number",
      },
      role: "value",
    },
    strings: {
      name: "strings",
      displayName: "Strings",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "string",
      },
      role: "value",
    },
    states: {
      name: "states",
      displayName: "States",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "enum",
        get typeDef() { return Statuses },
      },
      role: "value",
    },
    caseProducts: {
      name: "caseProducts",
      displayName: "Case Products",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "model",
        get typeDef() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }) },
      },
      role: "collectionNavigation",
      get foreignKey() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.caseId as ForeignKeyProperty },
      get inverseNavigation() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.case as ModelReferenceNavigationProperty },
      manyToMany: {
        name: "products",
        displayName: "Products",
        get typeDef() { return (domain.types.Product as ModelType & { name: "Product" }) },
        get farForeignKey() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.productId as ForeignKeyProperty },
        get farNavigationProp() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.product as ModelReferenceNavigationProperty },
        get nearForeignKey() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.caseId as ForeignKeyProperty },
        get nearNavigationProp() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.case as ModelReferenceNavigationProperty },
      },
      dontSerialize: true,
    },
    devTeamAssignedId: {
      name: "devTeamAssignedId",
      displayName: "Dev Team Assigned Id",
      type: "number",
      role: "value",
    },
    devTeamAssigned: {
      name: "devTeamAssigned",
      displayName: "Dev Team Assigned",
      type: "object",
      get typeDef() { return (domain.types.DevTeam as ObjectType & { name: "DevTeam" }) },
      role: "value",
    },
    duration: {
      name: "duration",
      displayName: "Duration",
      // Type not supported natively by Coalesce - falling back to unknown.
      type: "unknown",
      role: "value",
    },
  },
  methods: {
    getCaseTitles: {
      name: "getCaseTitles",
      displayName: "Get Case Titles",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        search: {
          name: "search",
          displayName: "Search",
          type: "string",
          role: "value",
          rules: {
            required: val => (val != null && val !== '') || "Search is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "collection",
        itemType: {
          name: "$collectionItem",
          displayName: "",
          role: "value",
          type: "string",
        },
        role: "value",
      },
    },
    getSomeCases: {
      name: "getSomeCases",
      displayName: "Get Some Cases",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "collection",
        itemType: {
          name: "$collectionItem",
          displayName: "",
          role: "value",
          type: "model",
          get typeDef() { return (domain.types.Case as ModelType & { name: "Case" }) },
        },
        role: "value",
      },
    },
    getAllOpenCasesCount: {
      name: "getAllOpenCasesCount",
      displayName: "Get All Open Cases Count",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "number",
        role: "value",
      },
    },
    randomizeDatesAndStatus: {
      name: "randomizeDatesAndStatus",
      displayName: "Randomize Dates And Status",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "void",
        role: "value",
      },
    },
    uploadImage: {
      name: "uploadImage",
      displayName: "Upload Image",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Case as ModelType & { name: "Case" }).props.caseKey },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        file: {
          name: "file",
          displayName: "File",
          type: "file",
          fileType: "image/*",
          role: "value",
          rules: {
            required: val => val != null || "File is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "void",
        role: "value",
      },
    },
    downloadImage: {
      name: "downloadImage",
      displayName: "Download Image",
      transportType: "item",
      httpMethod: "GET",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Case as ModelType & { name: "Case" }).props.caseKey },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        etag: {
          name: "etag",
          displayName: "Etag",
          type: "binary",
          role: "value",
          get source() { return (domain.types.Case as ModelType & { name: "Case" }).props.attachmentHash },
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "file",
        role: "value",
      },
    },
    uploadAndDownload: {
      name: "uploadAndDownload",
      displayName: "Upload And Download",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Case as ModelType & { name: "Case" }).props.caseKey },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        file: {
          name: "file",
          displayName: "File",
          type: "file",
          role: "value",
          rules: {
            required: val => val != null || "File is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "file",
        role: "value",
      },
    },
    uploadImages: {
      name: "uploadImages",
      displayName: "Upload Images",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Case as ModelType & { name: "Case" }).props.caseKey },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        files: {
          name: "files",
          displayName: "Files",
          type: "collection",
          itemType: {
            name: "$collectionItem",
            displayName: "",
            role: "value",
            type: "file",
            fileType: "image/*",
          },
          role: "value",
          rules: {
            required: val => val != null || "Files is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "void",
        role: "value",
      },
    },
    uploadByteArray: {
      name: "uploadByteArray",
      displayName: "Upload Byte Array",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Case as ModelType & { name: "Case" }).props.caseKey },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        file: {
          name: "file",
          displayName: "File",
          type: "binary",
          role: "value",
          rules: {
            required: val => val != null || "File is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "void",
        role: "value",
      },
    },
    getCaseSummary: {
      name: "getCaseSummary",
      displayName: "Get Case Summary",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "object",
        get typeDef() { return (domain.types.CaseSummary as ObjectType & { name: "CaseSummary" }) },
        role: "value",
      },
    },
  },
  dataSources: {
    allOpenCases: {
      type: "dataSource",
      name: "AllOpenCases" as const,
      displayName: "All Open Cases",
      props: {
        minDate: {
          name: "minDate",
          displayName: "Min Date",
          description: "Only include cases opened on or after this date",
          type: "date",
          dateKind: "datetime",
          role: "value",
        },
      },
    },
    missingManyToManyFarSide: {
      type: "dataSource",
      name: "MissingManyToManyFarSide" as const,
      displayName: "Missing Many To Many Far Side",
      props: {
      },
    },
  },
}
export const CaseDto = domain.types.CaseDto = {
  name: "CaseDto" as const,
  displayName: "Case Dto",
  get displayProp() { return this.props.caseId }, 
  type: "model",
  controllerRoute: "CaseDto",
  get keyProp() { return this.props.caseId }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    caseId: {
      name: "caseId",
      displayName: "Case Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    title: {
      name: "title",
      displayName: "Title",
      type: "string",
      role: "value",
    },
    assignedToName: {
      name: "assignedToName",
      displayName: "Assigned To Name",
      type: "string",
      role: "value",
      dontSerialize: true,
    },
  },
  methods: {
    asyncMethodOnIClassDto: {
      name: "asyncMethodOnIClassDto",
      displayName: "Async Method On I Class Dto",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.CaseDto as ModelType & { name: "CaseDto" }).props.caseId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        input: {
          name: "input",
          displayName: "Input",
          type: "string",
          role: "value",
          rules: {
            required: val => (val != null && val !== '') || "Input is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "string",
        role: "value",
      },
    },
  },
  dataSources: {
    caseDtoSource: {
      type: "dataSource",
      name: "CaseDtoSource" as const,
      displayName: "Case Dto Source",
      props: {
      },
    },
  },
}
export const CaseDtoStandalone = domain.types.CaseDtoStandalone = {
  name: "CaseDtoStandalone" as const,
  displayName: "Case Dto Standalone",
  get displayProp() { return this.props.caseId }, 
  type: "model",
  controllerRoute: "CaseDtoStandalone",
  get keyProp() { return this.props.caseId }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    caseId: {
      name: "caseId",
      displayName: "Case Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    title: {
      name: "title",
      displayName: "Title",
      type: "string",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const CaseProduct = domain.types.CaseProduct = {
  name: "CaseProduct" as const,
  displayName: "Case Product",
  get displayProp() { return this.props.caseProductId }, 
  type: "model",
  controllerRoute: "CaseProduct",
  get keyProp() { return this.props.caseProductId }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    caseProductId: {
      name: "caseProductId",
      displayName: "Case Product Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    caseId: {
      name: "caseId",
      displayName: "Case Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.Case as ModelType & { name: "Case" }).props.caseKey as PrimaryKeyProperty },
      get principalType() { return (domain.types.Case as ModelType & { name: "Case" }) },
      get navigationProp() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.case as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
      rules: {
        required: val => val != null || "Case is required.",
      }
    },
    case: {
      name: "case",
      displayName: "Case",
      type: "model",
      get typeDef() { return (domain.types.Case as ModelType & { name: "Case" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.caseId as ForeignKeyProperty },
      get principalKey() { return (domain.types.Case as ModelType & { name: "Case" }).props.caseKey as PrimaryKeyProperty },
      get inverseNavigation() { return (domain.types.Case as ModelType & { name: "Case" }).props.caseProducts as ModelCollectionNavigationProperty },
      dontSerialize: true,
    },
    productId: {
      name: "productId",
      displayName: "Product Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.Product as ModelType & { name: "Product" }).props.productId as PrimaryKeyProperty },
      get principalType() { return (domain.types.Product as ModelType & { name: "Product" }) },
      get navigationProp() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.product as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
      rules: {
        required: val => val != null || "Product is required.",
      }
    },
    product: {
      name: "product",
      displayName: "Product",
      type: "model",
      get typeDef() { return (domain.types.Product as ModelType & { name: "Product" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.CaseProduct as ModelType & { name: "CaseProduct" }).props.productId as ForeignKeyProperty },
      get principalKey() { return (domain.types.Product as ModelType & { name: "Product" }).props.productId as PrimaryKeyProperty },
      dontSerialize: true,
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const CaseStandalone = domain.types.CaseStandalone = {
  name: "CaseStandalone" as const,
  displayName: "Case Standalone",
  get displayProp() { return this.props.id }, 
  type: "model",
  controllerRoute: "CaseStandalone",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 0 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
      dontSerialize: true,
    },
    assignedTo: {
      name: "assignedTo",
      displayName: "Assigned To",
      type: "model",
      get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
      role: "value",
      dontSerialize: true,
    },
  },
  methods: {
  },
  dataSources: {
    defaultSource: {
      type: "dataSource",
      name: "DefaultSource" as const,
      displayName: "Default Source",
      isDefault: true,
      props: {
      },
    },
  },
}
export const Company = domain.types.Company = {
  name: "Company" as const,
  displayName: "Company",
  get displayProp() { return this.props.altName }, 
  type: "model",
  controllerRoute: "Company",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Name is required.",
      }
    },
    address1: {
      name: "address1",
      displayName: "Address1",
      type: "string",
      role: "value",
      createOnly: true,
    },
    address2: {
      name: "address2",
      displayName: "Address2",
      type: "string",
      role: "value",
    },
    city: {
      name: "city",
      displayName: "City",
      type: "string",
      role: "value",
      hidden: 1 as HiddenAreas,
    },
    state: {
      name: "state",
      displayName: "State",
      type: "string",
      role: "value",
      hidden: 2 as HiddenAreas,
    },
    zipCode: {
      name: "zipCode",
      displayName: "Zip Code",
      type: "string",
      role: "value",
      hidden: 3 as HiddenAreas,
    },
    phone: {
      name: "phone",
      displayName: "Phone",
      type: "string",
      subtype: "tel",
      role: "value",
    },
    websiteUrl: {
      name: "websiteUrl",
      displayName: "Website Url",
      type: "string",
      subtype: "url",
      role: "value",
      rules: {
        url: val => !val || /^((https?|ftp):\/\/.)/.test(val) || "Website Url must be a valid URL.",
      }
    },
    logoUrl: {
      name: "logoUrl",
      displayName: "Logo Url",
      type: "string",
      subtype: "url-image",
      role: "value",
      rules: {
        uri: val => !val || /^[a-zA-Z][\w+.-]*:.+/.test(val) || "Logo Url must be a valid URI.",
      }
    },
    isDeleted: {
      name: "isDeleted",
      displayName: "Is Deleted",
      type: "boolean",
      role: "value",
    },
    employees: {
      name: "employees",
      displayName: "Employees",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "model",
        get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
      },
      role: "collectionNavigation",
      get foreignKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.companyId as ForeignKeyProperty },
      get inverseNavigation() { return (domain.types.Person as ModelType & { name: "Person" }).props.company as ModelReferenceNavigationProperty },
      dontSerialize: true,
    },
    altName: {
      name: "altName",
      displayName: "Alt Name",
      type: "string",
      role: "value",
      dontSerialize: true,
      noFilter: true,
    },
  },
  methods: {
    conflictingParameterNames: {
      name: "conflictingParameterNames",
      displayName: "Conflicting Parameter Names",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Company as ModelType & { name: "Company" }).props.id },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        companyParam: {
          name: "companyParam",
          displayName: "Company Param",
          type: "model",
          get typeDef() { return (domain.types.Company as ModelType & { name: "Company" }) },
          role: "value",
          rules: {
            required: val => val != null || "Company Param is required.",
          }
        },
        name: {
          name: "name",
          displayName: "Name",
          type: "string",
          role: "value",
          rules: {
            required: val => (val != null && val !== '') || "Name is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "void",
        role: "value",
      },
    },
    getCertainItems: {
      name: "getCertainItems",
      displayName: "Get Certain Items",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        isDeleted: {
          name: "isDeleted",
          displayName: "Is Deleted",
          type: "boolean",
          role: "value",
          defaultValue: false,
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "collection",
        itemType: {
          name: "$collectionItem",
          displayName: "",
          role: "value",
          type: "model",
          get typeDef() { return (domain.types.Company as ModelType & { name: "Company" }) },
        },
        role: "value",
      },
    },
  },
  dataSources: {
    defaultSource: {
      type: "dataSource",
      name: "DefaultSource" as const,
      displayName: "Default Source",
      isDefault: true,
      props: {
      },
    },
  },
}
export const DateOnlyPk = domain.types.DateOnlyPk = {
  name: "DateOnlyPk" as const,
  displayName: "Date Only Pk",
  get displayProp() { return this.props.name }, 
  type: "model",
  controllerRoute: "DateOnlyPk",
  get keyProp() { return this.props.dateOnlyPkId }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    dateOnlyPkId: {
      name: "dateOnlyPkId",
      displayName: "Date Only Pk Id",
      type: "date",
      dateKind: "date",
      noOffset: true,
      role: "primaryKey",
      createOnly: true,
      rules: {
        required: val => val != null || "Date Only Pk Id is required.",
      }
    },
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Name is required.",
      }
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const Log = domain.types.Log = {
  name: "Log" as const,
  displayName: "Log",
  get displayProp() { return this.props.logId }, 
  type: "model",
  controllerRoute: "Log",
  get keyProp() { return this.props.logId }, 
  behaviorFlags: 0 as BehaviorFlags,
  props: {
    logId: {
      name: "logId",
      displayName: "Log Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    level: {
      name: "level",
      displayName: "Level",
      type: "string",
      role: "value",
    },
    message: {
      name: "message",
      displayName: "Message",
      type: "string",
      subtype: "multiline",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const Person = domain.types.Person = {
  name: "Person" as const,
  displayName: "Person",
  get displayProp() { return this.props.name }, 
  type: "model",
  controllerRoute: "Person",
  get keyProp() { return this.props.personId }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    title: {
      name: "title",
      displayName: "Title",
      type: "enum",
      get typeDef() { return Titles },
      role: "value",
    },
    firstName: {
      name: "firstName",
      displayName: "First Name",
      type: "string",
      role: "value",
      rules: {
        minLength: val => !val || val.length >= 2 || "First Name must be at least 2 characters.",
        maxLength: val => !val || val.length <= 75 || "First Name may not be more than 75 characters.",
      }
    },
    lastName: {
      name: "lastName",
      displayName: "Last Name",
      type: "string",
      role: "value",
      rules: {
        minLength: val => !val || val.length >= 3 || "Last Name must be at least 3 characters.",
        maxLength: val => !val || val.length <= 100 || "Last Name may not be more than 100 characters.",
      }
    },
    personId: {
      name: "personId",
      displayName: "Person Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    email: {
      name: "email",
      displayName: "Email",
      type: "string",
      subtype: "email",
      role: "value",
      rules: {
        email: val => !val || /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<> ()\[\]\\.,;:\s@"]+)*)|(".+ "))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(val.trim()) || "Email must be a valid email address.",
      }
    },
    gender: {
      name: "gender",
      displayName: "Gender",
      type: "enum",
      get typeDef() { return Genders },
      role: "value",
      defaultValue: 0,
    },
    height: {
      name: "height",
      displayName: "Height",
      type: "number",
      role: "value",
      noFilter: true,
    },
    casesAssigned: {
      name: "casesAssigned",
      displayName: "Cases Assigned",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "model",
        get typeDef() { return (domain.types.Case as ModelType & { name: "Case" }) },
      },
      role: "collectionNavigation",
      get foreignKey() { return (domain.types.Case as ModelType & { name: "Case" }).props.assignedToId as ForeignKeyProperty },
      get inverseNavigation() { return (domain.types.Case as ModelType & { name: "Case" }).props.assignedTo as ModelReferenceNavigationProperty },
      dontSerialize: true,
    },
    casesReported: {
      name: "casesReported",
      displayName: "Cases Reported",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "model",
        get typeDef() { return (domain.types.Case as ModelType & { name: "Case" }) },
      },
      role: "collectionNavigation",
      get foreignKey() { return (domain.types.Case as ModelType & { name: "Case" }).props.reportedById as ForeignKeyProperty },
      get inverseNavigation() { return (domain.types.Case as ModelType & { name: "Case" }).props.reportedBy as ModelReferenceNavigationProperty },
      dontSerialize: true,
    },
    birthDate: {
      name: "birthDate",
      displayName: "Birth Date",
      type: "date",
      dateKind: "date",
      noOffset: true,
      serializeAs: "datetime",
      role: "value",
    },
    lastBath: {
      name: "lastBath",
      displayName: "Last Bath",
      type: "date",
      dateKind: "datetime",
      noOffset: true,
      role: "value",
      hidden: 3 as HiddenAreas,
    },
    nextUpgrade: {
      name: "nextUpgrade",
      displayName: "Next Upgrade",
      type: "date",
      dateKind: "datetime",
      role: "value",
      hidden: 3 as HiddenAreas,
    },
    personStats: {
      name: "personStats",
      displayName: "Person Stats",
      description: "Example of a shared-key one-to-one",
      type: "model",
      get typeDef() { return (domain.types.PersonStats as ModelType & { name: "PersonStats" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get principalKey() { return (domain.types.PersonStats as ModelType & { name: "PersonStats" }).props.personId as PrimaryKeyProperty },
      get inverseNavigation() { return (domain.types.PersonStats as ModelType & { name: "PersonStats" }).props.person as ModelCollectionNavigationProperty },
      dontSerialize: true,
    },
    personLocation: {
      name: "personLocation",
      displayName: "Person Location",
      description: "Example of a separate-key one-to-one",
      type: "model",
      get typeDef() { return (domain.types.PersonLocation as ModelType & { name: "PersonLocation" }) },
      role: "value",
      dontSerialize: true,
    },
    profilePic: {
      name: "profilePic",
      displayName: "Profile Pic",
      type: "binary",
      base64: true,
      role: "value",
    },
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
      dontSerialize: true,
      noFilter: true,
    },
    companyId: {
      name: "companyId",
      displayName: "Company Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.Company as ModelType & { name: "Company" }).props.id as PrimaryKeyProperty },
      get principalType() { return (domain.types.Company as ModelType & { name: "Company" }) },
      get navigationProp() { return (domain.types.Person as ModelType & { name: "Person" }).props.company as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
      rules: {
        required: val => val != null || "Company is required.",
      }
    },
    company: {
      name: "company",
      displayName: "Company",
      type: "model",
      get typeDef() { return (domain.types.Company as ModelType & { name: "Company" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.companyId as ForeignKeyProperty },
      get principalKey() { return (domain.types.Company as ModelType & { name: "Company" }).props.id as PrimaryKeyProperty },
      get inverseNavigation() { return (domain.types.Company as ModelType & { name: "Company" }).props.employees as ModelCollectionNavigationProperty },
      dontSerialize: true,
    },
    arbitraryCollectionOfStrings: {
      name: "arbitraryCollectionOfStrings",
      displayName: "Arbitrary Collection Of Strings",
      description: "Example of a JSON-persisted simple collection on an entity",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "string",
      },
      role: "value",
    },
    currentWeather: {
      name: "currentWeather",
      displayName: "Current Weather",
      description: "Example of a JSON-persisted complex object on an entity",
      type: "object",
      get typeDef() { return (domain.types.WeatherData as ObjectType & { name: "WeatherData" }) },
      role: "value",
    },
    weatherHistory: {
      name: "weatherHistory",
      displayName: "Weather History",
      description: "Example of a JSON-persisted complex collection on an entity",
      type: "collection",
      itemType: {
        name: "$collectionItem",
        displayName: "",
        role: "value",
        type: "object",
        get typeDef() { return (domain.types.WeatherData as ObjectType & { name: "WeatherData" }) },
      },
      role: "value",
    },
  },
  methods: {
    rename: {
      name: "rename",
      displayName: "Rename",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        name: {
          name: "name",
          displayName: "Name",
          type: "string",
          role: "value",
          rules: {
            required: val => (val != null && val !== '') || "Name is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "model",
        get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
        role: "value",
      },
    },
    uploadPicture: {
      name: "uploadPicture",
      displayName: "Upload Picture",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        file: {
          name: "file",
          displayName: "File",
          type: "file",
          role: "value",
          rules: {
            required: val => val != null || "File is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "void",
        role: "value",
      },
    },
    changeSpacesToDashesInName: {
      name: "changeSpacesToDashesInName",
      displayName: "Change Spaces To Dashes In Name",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "void",
        role: "value",
      },
    },
    add: {
      name: "add",
      displayName: "Add",
      description: "Adds two numbers together.",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        numberOne: {
          name: "numberOne",
          displayName: "Number One",
          type: "number",
          role: "value",
        },
        numberTwo: {
          name: "numberTwo",
          displayName: "Number Two",
          type: "number",
          role: "value",
          defaultValue: 42,
          rules: {
            min: val => val == null || val >= 0 || "Number Two must be at least 0.",
            max: val => val == null || val <= 10000 || "Number Two may not be more than 10000.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "number",
        role: "value",
      },
    },
    getUser: {
      name: "getUser",
      displayName: "Get User",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "string",
        role: "value",
      },
    },
    getBirthdate: {
      name: "getBirthdate",
      displayName: "Get Birthdate",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "date",
        dateKind: "datetime",
        noOffset: true,
        role: "value",
      },
    },
    setBirthDate: {
      name: "setBirthDate",
      displayName: "Set Birth Date",
      transportType: "item",
      httpMethod: "POST",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        date: {
          name: "date",
          displayName: "Date",
          type: "date",
          dateKind: "date",
          noOffset: true,
          role: "value",
        },
        time: {
          name: "time",
          displayName: "Time",
          type: "date",
          dateKind: "time",
          noOffset: true,
          role: "value",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "void",
        role: "value",
      },
    },
    personCount: {
      name: "personCount",
      displayName: "Person Count",
      description: "Returns a count of all people in the database whose last name starts with the specified value.",
      transportType: "item",
      httpMethod: "GET",
      isStatic: true,
      params: {
        lastNameStartsWith: {
          name: "lastNameStartsWith",
          displayName: "Last Name Starts With",
          type: "string",
          role: "value",
          defaultValue: "",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "number",
        role: "value",
      },
    },
    getPeopleCsv: {
      name: "getPeopleCsv",
      displayName: "Get People Csv",
      transportType: "item",
      httpMethod: "GET",
      isStatic: true,
      params: {
        delaySeconds: {
          name: "delaySeconds",
          displayName: "Delay Seconds",
          type: "number",
          role: "value",
        },
        fail: {
          name: "fail",
          displayName: "Fail",
          type: "boolean",
          role: "value",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "file",
        role: "value",
      },
    },
    generatePeopleCsv: {
      name: "generatePeopleCsv",
      displayName: "Generate People Csv",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        delaySeconds: {
          name: "delaySeconds",
          displayName: "Delay Seconds",
          type: "number",
          role: "value",
        },
        fail: {
          name: "fail",
          displayName: "Fail",
          type: "boolean",
          role: "value",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "file",
        role: "value",
      },
    },
    fullNameAndAge: {
      name: "fullNameAndAge",
      displayName: "Full Name And Age",
      transportType: "item",
      httpMethod: "GET",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "string",
        role: "value",
      },
    },
    removePersonById: {
      name: "removePersonById",
      displayName: "Remove Person By Id",
      transportType: "item",
      httpMethod: "DELETE",
      isStatic: true,
      params: {
        id: {
          name: "id",
          displayName: "Id",
          type: "number",
          role: "value",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "boolean",
        role: "value",
      },
    },
    obfuscateEmail: {
      name: "obfuscateEmail",
      displayName: "Obfuscate Email",
      transportType: "item",
      httpMethod: "PUT",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "string",
        role: "value",
      },
    },
    changeFirstName: {
      name: "changeFirstName",
      displayName: "Change First Name",
      transportType: "item",
      httpMethod: "PATCH",
      params: {
        id: {
          name: "id",
          displayName: "Primary Key",
          type: "number",
          role: "value",
          get source() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId },
          rules: {
            required: val => val != null || "Primary Key is required.",
          }
        },
        firstName: {
          name: "firstName",
          displayName: "First Name",
          type: "string",
          role: "value",
          rules: {
            required: val => (val != null && val !== '') || "First Name is required.",
          }
        },
        title: {
          name: "title",
          displayName: "Title",
          type: "enum",
          get typeDef() { return Titles },
          role: "value",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "model",
        get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
        role: "value",
      },
    },
    getUserPublic: {
      name: "getUserPublic",
      displayName: "Get User Public",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "string",
        role: "value",
      },
    },
    namesStartingWith: {
      name: "namesStartingWith",
      displayName: "Names Starting With",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        characters: {
          name: "characters",
          displayName: "Characters",
          type: "string",
          role: "value",
          rules: {
            required: val => (val != null && val !== '') || "Characters is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "collection",
        itemType: {
          name: "$collectionItem",
          displayName: "",
          role: "value",
          type: "string",
        },
        role: "value",
      },
    },
    methodWithStringArrayParameter: {
      name: "methodWithStringArrayParameter",
      displayName: "Method With String Array Parameter",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        strings: {
          name: "strings",
          displayName: "Strings",
          type: "collection",
          itemType: {
            name: "$collectionItem",
            displayName: "",
            role: "value",
            type: "string",
          },
          role: "value",
          rules: {
            required: val => val != null || "Strings is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "collection",
        itemType: {
          name: "$collectionItem",
          displayName: "",
          role: "value",
          type: "string",
        },
        role: "value",
      },
    },
    methodWithEntityParameter: {
      name: "methodWithEntityParameter",
      displayName: "Method With Entity Parameter",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        person: {
          name: "person",
          displayName: "Person",
          type: "model",
          get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
          role: "value",
          rules: {
            required: val => val != null || "Person is required.",
          }
        },
        people: {
          name: "people",
          displayName: "People",
          type: "collection",
          itemType: {
            name: "$collectionItem",
            displayName: "",
            role: "value",
            type: "model",
            get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
          },
          role: "value",
          rules: {
            required: val => val != null || "People is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "model",
        get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
        role: "value",
      },
    },
    methodWithOptionalEntityParameter: {
      name: "methodWithOptionalEntityParameter",
      displayName: "Method With Optional Entity Parameter",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
        person: {
          name: "person",
          displayName: "Person",
          type: "model",
          get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
          role: "value",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "model",
        get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
        role: "value",
      },
    },
    methodWithExplicitlyInjectedDataSource: {
      name: "methodWithExplicitlyInjectedDataSource",
      displayName: "Method With Explicitly Injected Data Source",
      transportType: "item",
      httpMethod: "POST",
      isStatic: true,
      params: {
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "model",
        get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
        role: "value",
      },
    },
    searchPeople: {
      name: "searchPeople",
      displayName: "Search People",
      transportType: "list",
      httpMethod: "POST",
      isStatic: true,
      params: {
        criteria: {
          name: "criteria",
          displayName: "Criteria",
          type: "object",
          get typeDef() { return (domain.types.PersonCriteria as ObjectType & { name: "PersonCriteria" }) },
          role: "value",
          rules: {
            required: val => val != null || "Criteria is required.",
          }
        },
        page: {
          name: "page",
          displayName: "Page",
          type: "number",
          role: "value",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "collection",
        itemType: {
          name: "$collectionItem",
          displayName: "",
          role: "value",
          type: "model",
          get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
        },
        role: "value",
      },
    },
  },
  dataSources: {
    bOrCPeople: {
      type: "dataSource",
      name: "BOrCPeople" as const,
      displayName: "B Or C People",
      props: {
      },
    },
    namesStartingWithAWithCases: {
      type: "dataSource",
      name: "NamesStartingWithAWithCases" as const,
      displayName: "Names Starting With A With Cases",
      props: {
        allowedStatuses: {
          name: "allowedStatuses",
          displayName: "Allowed Statuses",
          type: "collection",
          itemType: {
            name: "$collectionItem",
            displayName: "",
            role: "value",
            type: "enum",
            get typeDef() { return Statuses },
          },
          role: "value",
        },
      },
    },
    withoutCases: {
      type: "dataSource",
      name: "WithoutCases" as const,
      displayName: "Without Cases",
      isDefault: true,
      props: {
        personCriteria: {
          name: "personCriteria",
          displayName: "Person Criteria",
          type: "object",
          get typeDef() { return (domain.types.PersonCriteria as ObjectType & { name: "PersonCriteria" }) },
          role: "value",
        },
      },
    },
  },
}
export const PersonLocation = domain.types.PersonLocation = {
  name: "PersonLocation" as const,
  displayName: "Person Location",
  get displayProp() { return this.props.personLocationId }, 
  type: "model",
  controllerRoute: "PersonLocation",
  get keyProp() { return this.props.personLocationId }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    personLocationId: {
      name: "personLocationId",
      displayName: "Person Location Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    personId: {
      name: "personId",
      displayName: "Person Id",
      type: "number",
      role: "foreignKey",
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get principalType() { return (domain.types.Person as ModelType & { name: "Person" }) },
      get navigationProp() { return (domain.types.PersonLocation as ModelType & { name: "PersonLocation" }).props.person as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
    },
    person: {
      name: "person",
      displayName: "Person",
      type: "model",
      get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.PersonLocation as ModelType & { name: "PersonLocation" }).props.personId as ForeignKeyProperty },
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      dontSerialize: true,
    },
    latitude: {
      name: "latitude",
      displayName: "Latitude",
      type: "number",
      role: "value",
    },
    longitude: {
      name: "longitude",
      displayName: "Longitude",
      type: "number",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const PersonStats = domain.types.PersonStats = {
  name: "PersonStats" as const,
  displayName: "Person Stats",
  get displayProp() { return this.props.personId }, 
  type: "model",
  controllerRoute: "PersonStats",
  get keyProp() { return this.props.personId }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    personId: {
      name: "personId",
      displayName: "Person Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
      createOnly: true,
      rules: {
        required: val => val != null || "Person is required.",
      }
    },
    person: {
      name: "person",
      displayName: "Person",
      type: "model",
      get typeDef() { return (domain.types.Person as ModelType & { name: "Person" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.PersonStats as ModelType & { name: "PersonStats" }).props.personId as PrimaryKeyProperty },
      get principalKey() { return (domain.types.Person as ModelType & { name: "Person" }).props.personId as PrimaryKeyProperty },
      get inverseNavigation() { return (domain.types.Person as ModelType & { name: "Person" }).props.personStats as ModelCollectionNavigationProperty },
      dontSerialize: true,
    },
    height: {
      name: "height",
      displayName: "Height",
      type: "number",
      role: "value",
    },
    weight: {
      name: "weight",
      displayName: "Weight",
      type: "number",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const Product = domain.types.Product = {
  name: "Product" as const,
  displayName: "Product",
  description: "A product that can be purchased.",
  get displayProp() { return this.props.name }, 
  type: "model",
  controllerRoute: "Product",
  get keyProp() { return this.props.productId }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    productId: {
      name: "productId",
      displayName: "Product Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
    },
    details: {
      name: "details",
      displayName: "Details",
      type: "object",
      get typeDef() { return (domain.types.ProductDetails as ObjectType & { name: "ProductDetails" }) },
      role: "value",
    },
    uniqueId: {
      name: "uniqueId",
      displayName: "Unique Id",
      type: "string",
      subtype: "password",
      role: "value",
      rules: {
        pattern: val => !val || /^\s*[{(]?[0-9A-Fa-f]{8}[-]?(?:[0-9A-Fa-f]{4}[-]?){3}[0-9A-Fa-f]{12}[)}]?\s*$/.test(val) || "Unique Id does not match expected format.",
      }
    },
    milestoneId: {
      name: "milestoneId",
      displayName: "Milestone Id",
      type: "date",
      dateKind: "date",
      noOffset: true,
      role: "foreignKey",
      get principalKey() { return (domain.types.DateOnlyPk as ModelType & { name: "DateOnlyPk" }).props.dateOnlyPkId as PrimaryKeyProperty },
      get principalType() { return (domain.types.DateOnlyPk as ModelType & { name: "DateOnlyPk" }) },
      get navigationProp() { return (domain.types.Product as ModelType & { name: "Product" }).props.milestone as ModelReferenceNavigationProperty },
      hidden: 3 as HiddenAreas,
    },
    milestone: {
      name: "milestone",
      displayName: "Milestone",
      description: "Product milestone date",
      type: "model",
      get typeDef() { return (domain.types.DateOnlyPk as ModelType & { name: "DateOnlyPk" }) },
      role: "referenceNavigation",
      get foreignKey() { return (domain.types.Product as ModelType & { name: "Product" }).props.milestoneId as ForeignKeyProperty },
      get principalKey() { return (domain.types.DateOnlyPk as ModelType & { name: "DateOnlyPk" }).props.dateOnlyPkId as PrimaryKeyProperty },
      dontSerialize: true,
    },
    unknown: {
      name: "unknown",
      displayName: "Unknown",
      // Type not supported natively by Coalesce - falling back to unknown.
      type: "unknown",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const StandaloneReadCreate = domain.types.StandaloneReadCreate = {
  name: "StandaloneReadCreate" as const,
  displayName: "Standalone Read Create",
  get displayProp() { return this.props.name }, 
  type: "model",
  controllerRoute: "StandaloneReadCreate",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 5 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Name is required.",
      }
    },
    date: {
      name: "date",
      displayName: "Date",
      type: "date",
      dateKind: "datetime",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
    defaultSource: {
      type: "dataSource",
      name: "DefaultSource" as const,
      displayName: "Default Source",
      props: {
      },
    },
  },
}
export const StandaloneReadonly = domain.types.StandaloneReadonly = {
  name: "StandaloneReadonly" as const,
  displayName: "Standalone Readonly",
  get displayProp() { return this.props.name }, 
  type: "model",
  controllerRoute: "StandaloneReadonly",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 0 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Name is required.",
      }
    },
    description: {
      name: "description",
      displayName: "Description",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Description is required.",
      }
    },
  },
  methods: {
  },
  dataSources: {
    defaultSource: {
      type: "dataSource",
      name: "DefaultSource" as const,
      displayName: "Default Source",
      props: {
      },
    },
  },
}
export const StandaloneReadWrite = domain.types.StandaloneReadWrite = {
  name: "StandaloneReadWrite" as const,
  displayName: "Standalone Read Write",
  get displayProp() { return this.props.name }, 
  type: "model",
  controllerRoute: "StandaloneReadWrite",
  get keyProp() { return this.props.id }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    id: {
      name: "id",
      displayName: "Id",
      type: "number",
      role: "primaryKey",
      hidden: 3 as HiddenAreas,
    },
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Name is required.",
      }
    },
    date: {
      name: "date",
      displayName: "Date",
      type: "date",
      dateKind: "datetime",
      role: "value",
    },
  },
  methods: {
  },
  dataSources: {
    defaultSource: {
      type: "dataSource",
      name: "DefaultSource" as const,
      displayName: "Default Source",
      props: {
      },
    },
  },
}
export const ZipCode = domain.types.ZipCode = {
  name: "ZipCode" as const,
  displayName: "Zip Code",
  get displayProp() { return this.props.zip }, 
  type: "model",
  controllerRoute: "ZipCode",
  get keyProp() { return this.props.zip }, 
  behaviorFlags: 7 as BehaviorFlags,
  props: {
    zip: {
      name: "zip",
      displayName: "Zip",
      type: "string",
      role: "primaryKey",
      createOnly: true,
      rules: {
        required: val => (val != null && val !== '') || "Zip is required.",
      }
    },
    state: {
      name: "state",
      displayName: "State",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "State is required.",
      }
    },
  },
  methods: {
  },
  dataSources: {
  },
}
export const CaseSummary = domain.types.CaseSummary = {
  name: "CaseSummary" as const,
  displayName: "Case Summary",
  get displayProp() { return this.props.description }, 
  type: "object",
  props: {
    caseSummaryId: {
      name: "caseSummaryId",
      displayName: "Case Summary Id",
      type: "number",
      role: "value",
    },
    openCases: {
      name: "openCases",
      displayName: "Open Cases",
      type: "number",
      role: "value",
    },
    caseCount: {
      name: "caseCount",
      displayName: "Case Count",
      type: "number",
      role: "value",
    },
    closeCases: {
      name: "closeCases",
      displayName: "Close Cases",
      type: "number",
      role: "value",
    },
    description: {
      name: "description",
      displayName: "Description",
      type: "string",
      role: "value",
    },
    testDict: {
      name: "testDict",
      displayName: "Test Dict",
      // Type not supported natively by Coalesce - falling back to unknown.
      type: "unknown",
      role: "value",
    },
  },
}
export const ChatResponse = domain.types.ChatResponse = {
  name: "ChatResponse" as const,
  displayName: "Chat Response",
  type: "object",
  props: {
    response: {
      name: "response",
      displayName: "Response",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "Response is required.",
      }
    },
    history: {
      name: "history",
      displayName: "History",
      type: "string",
      role: "value",
      rules: {
        required: val => (val != null && val !== '') || "History is required.",
      }
    },
  },
}
export const DevTeam = domain.types.DevTeam = {
  name: "DevTeam" as const,
  displayName: "Dev Team",
  get displayProp() { return this.props.name }, 
  type: "object",
  props: {
    devTeamId: {
      name: "devTeamId",
      displayName: "Dev Team Id",
      type: "number",
      role: "value",
    },
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
    },
  },
}
export const Location = domain.types.Location = {
  name: "Location" as const,
  displayName: "Location",
  get displayProp() { return this.props.city }, 
  type: "object",
  props: {
    city: {
      name: "city",
      displayName: "City",
      type: "string",
      role: "value",
    },
    state: {
      name: "state",
      displayName: "State",
      type: "string",
      role: "value",
    },
    zip: {
      name: "zip",
      displayName: "Zip",
      type: "string",
      role: "value",
    },
  },
}
export const PersonCriteria = domain.types.PersonCriteria = {
  name: "PersonCriteria" as const,
  displayName: "Person Criteria",
  get displayProp() { return this.props.name }, 
  type: "object",
  props: {
    name: {
      name: "name",
      displayName: "Name",
      type: "string",
      role: "value",
    },
    birthdayMonth: {
      name: "birthdayMonth",
      displayName: "Birthday Month",
      type: "number",
      role: "value",
    },
    emailDomain: {
      name: "emailDomain",
      displayName: "Email Domain",
      type: "string",
      role: "value",
    },
  },
}
export const ProductDetails = domain.types.ProductDetails = {
  name: "ProductDetails" as const,
  displayName: "Product Details",
  get displayProp() { return this.props.manufacturingAddress }, 
  type: "object",
  props: {
    manufacturingAddress: {
      name: "manufacturingAddress",
      displayName: "Manufacturing Address",
      type: "object",
      get typeDef() { return (domain.types.StreetAddress as ObjectType & { name: "StreetAddress" }) },
      role: "value",
    },
    companyHqAddress: {
      name: "companyHqAddress",
      displayName: "Company Hq Address",
      type: "object",
      get typeDef() { return (domain.types.StreetAddress as ObjectType & { name: "StreetAddress" }) },
      role: "value",
    },
  },
}
export const StreetAddress = domain.types.StreetAddress = {
  name: "StreetAddress" as const,
  displayName: "Street Address",
  get displayProp() { return this.props.address }, 
  type: "object",
  props: {
    address: {
      name: "address",
      displayName: "Address",
      type: "string",
      role: "value",
    },
    city: {
      name: "city",
      displayName: "City",
      type: "string",
      role: "value",
    },
    state: {
      name: "state",
      displayName: "State",
      type: "string",
      role: "value",
    },
    postalCode: {
      name: "postalCode",
      displayName: "Postal Code",
      type: "string",
      role: "value",
    },
  },
}
export const WeatherData = domain.types.WeatherData = {
  name: "WeatherData" as const,
  displayName: "Weather Data",
  get displayProp() { return this.props.tempFahrenheit }, 
  type: "object",
  props: {
    tempFahrenheit: {
      name: "tempFahrenheit",
      displayName: "Temp Fahrenheit",
      type: "number",
      role: "value",
    },
    humidity: {
      name: "humidity",
      displayName: "Humidity",
      type: "number",
      role: "value",
    },
    location: {
      name: "location",
      displayName: "Location",
      type: "object",
      get typeDef() { return (domain.types.Location as ObjectType & { name: "Location" }) },
      role: "value",
    },
  },
}
export const AIAgentService = domain.services.AIAgentService = {
  name: "AIAgentService",
  displayName: "AI Agent Service",
  type: "service",
  controllerRoute: "AIAgentService",
  methods: {
    chatAgent: {
      name: "chatAgent",
      displayName: "Chat Agent",
      transportType: "item",
      httpMethod: "POST",
      params: {
        history: {
          name: "history",
          displayName: "History",
          type: "string",
          role: "value",
        },
        prompt: {
          name: "prompt",
          displayName: "Prompt",
          type: "string",
          role: "value",
          rules: {
            required: val => (val != null && val !== '') || "Prompt is required.",
          }
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "object",
        get typeDef() { return (domain.types.ChatResponse as ObjectType & { name: "ChatResponse" }) },
        role: "value",
      },
    },
  },
}
export const WeatherService = domain.services.WeatherService = {
  name: "WeatherService",
  displayName: "Weather Service",
  type: "service",
  controllerRoute: "WeatherService",
  methods: {
    getWeather: {
      name: "getWeather",
      displayName: "Get Weather",
      transportType: "item",
      httpMethod: "POST",
      params: {
        location: {
          name: "location",
          displayName: "Location",
          type: "object",
          get typeDef() { return (domain.types.Location as ObjectType & { name: "Location" }) },
          role: "value",
          rules: {
            required: val => val != null || "Location is required.",
          }
        },
        dateTime: {
          name: "dateTime",
          displayName: "Date Time",
          type: "date",
          dateKind: "datetime",
          role: "value",
        },
      },
      return: {
        name: "$return",
        displayName: "Result",
        type: "object",
        get typeDef() { return (domain.types.WeatherData as ObjectType & { name: "WeatherData" }) },
        role: "value",
      },
    },
  },
}

interface AppDomain extends Domain {
  enums: {
    AuditEntryState: typeof AuditEntryState
    Genders: typeof Genders
    Statuses: typeof Statuses
    Titles: typeof Titles
  }
  types: {
    AbstractClass: typeof AbstractClass
    AbstractClassImpl: typeof AbstractClassImpl
    AbstractClassPerson: typeof AbstractClassPerson
    AuditLog: typeof AuditLog
    AuditLogProperty: typeof AuditLogProperty
    BaseClass: typeof BaseClass
    BaseClassDerived: typeof BaseClassDerived
    Case: typeof Case
    CaseDto: typeof CaseDto
    CaseDtoStandalone: typeof CaseDtoStandalone
    CaseProduct: typeof CaseProduct
    CaseStandalone: typeof CaseStandalone
    CaseSummary: typeof CaseSummary
    ChatResponse: typeof ChatResponse
    Company: typeof Company
    DateOnlyPk: typeof DateOnlyPk
    DevTeam: typeof DevTeam
    Location: typeof Location
    Log: typeof Log
    Person: typeof Person
    PersonCriteria: typeof PersonCriteria
    PersonLocation: typeof PersonLocation
    PersonStats: typeof PersonStats
    Product: typeof Product
    ProductDetails: typeof ProductDetails
    StandaloneReadCreate: typeof StandaloneReadCreate
    StandaloneReadonly: typeof StandaloneReadonly
    StandaloneReadWrite: typeof StandaloneReadWrite
    StreetAddress: typeof StreetAddress
    WeatherData: typeof WeatherData
    ZipCode: typeof ZipCode
  }
  services: {
    AIAgentService: typeof AIAgentService
    WeatherService: typeof WeatherService
  }
}

solidify(domain)

export default domain as unknown as AppDomain
