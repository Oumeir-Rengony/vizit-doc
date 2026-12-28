export function getText(
  form: FormData,
  name: string,
  maxLength = 200,
): string {
  const value = String(form.get(name) ?? "");
  // Browsers send line breaks as two characters, which would use up the limit.
  const withSingleLineBreaks = value.replace(/\r\n/g, "\n");
  return withSingleLineBreaks.trim().slice(0, maxLength);
}

/** Null when the field is empty or not a whole number. */
export function getInteger(form: FormData, name: string): number | null {
  const text = getText(form, name);
  if (text === "") return null;

  const value = Number(text);
  return Number.isInteger(value) ? value : null;
}
