/** A column heading of c-table. */
export interface TableHeader {
  text: string;
  value: string;
  sortable: boolean;
  /** The property shown in the column. Not set for extra headers. */
  prop?: string;
  isFixed: boolean;
}
