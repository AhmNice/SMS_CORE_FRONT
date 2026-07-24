export function formatEnumError(message: string) {
  const matches = [...message.matchAll(/"([^"]+)"/g)];

  if (!matches.length) return message;

  const values = matches.map((match) =>
    match[1]
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase())
  );

  return `Invalid option. Expected one of: ${values.join(", ")}`;
}

export function formatErrorMessage(message:string){
  const matchEnum = message.match(/"([^"]+)"/);
  if (matchEnum) {
    return formatEnumError(message);
  }

  return message
}

export const formatResultPin = (pin: string): string => {
  return pin
    .replace(/[-\s]/g, "")
    .match(/.{1,4}/g)
    ?.join("-") || pin;
};