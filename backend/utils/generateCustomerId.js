// utils/generateCustomerId.js
// Produces a 7-digit number as a string, between 1000000 and 9999999 (no leading zeros).
export default function generate7DigitId() {
  // ensures 7 digits, first digit won't be 0
  const id = Math.floor(Math.random() * 9000000) + 1000000;
  return String(id);
}
