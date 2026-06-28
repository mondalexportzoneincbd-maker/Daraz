export const recommendSize = (height, weight, bodyType = 'average') => {
  const h = parseFloat(height);
  const w = parseFloat(weight);
  if (!h || !w) return null;
  const bmi = w / Math.pow(h / 100, 2);
  let size = 'M';
  if (bmi < 18.5) {
    size = 'S';
  } else if (bmi < 25) {
    size = 'M';
  } else if (bmi < 30) {
    size = 'L';
  } else {
    size = 'XL';
  }
  if (bodyType === 'slim' && size !== 'S') size = 'S';
  if (bodyType === 'curvy' && size === 'S') size = 'M';
  return size;
};
export default recommendSize;