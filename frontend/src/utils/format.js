export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '—'
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(amount)
}
export const truncate = (str, n = 50) => str && str.length > n ? str.slice(0, n) + '…' : str
