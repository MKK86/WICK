export const dispense = (age: number, count: number) =>
  age >= 0 && age % 36 === 0 && age < 36 * count;
