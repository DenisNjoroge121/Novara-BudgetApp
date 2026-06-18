// utils/formatCurrency.ts
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const parseCurrency = (amountStr: string): number => {
  return parseFloat(amountStr.replace(/[^0-9.-]+/g, '')) || 0;
};
