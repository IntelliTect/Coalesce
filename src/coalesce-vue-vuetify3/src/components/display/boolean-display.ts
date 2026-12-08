/** "Yes" or "No" for a boolean's string value; other strings unchanged. */
export function booleanDisplay(value: string | null) {
  return value === "true" ? "Yes" : value === "false" ? "No" : value;
}
