export const MAX_QUANTITY = 1_000_000;

export function compareQuantities(ordered, confirmed) {
  const valid = (value) => Number.isInteger(value) && value >= 0 && value <= MAX_QUANTITY;
  const invalid = { ordered: !valid(ordered), confirmed: !valid(confirmed) };
  if (invalid.ordered || invalid.confirmed) return { state: 'invalid', invalid };

  const difference = confirmed - ordered;
  return { state: difference === 0 ? 'equal' : 'different', difference, invalid };
}
