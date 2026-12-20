export const formatPrice = (price: number): string => {
  if (!Number.isFinite(price)) return '₹0';

  if (price >= 10000000) {
    const crores = price / 10000000;
    return `₹${crores % 1 === 0 ? crores.toFixed(0) : crores.toFixed(2)} Cr`;
  }

  if (price >= 100000) {
    const lakhs = price / 100000;
    return `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(2)} L`;
  }

  return `₹${price.toLocaleString('en-IN')}`;
};

export default formatPrice;
