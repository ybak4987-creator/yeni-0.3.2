/**
 * Distributes a customer's current aggregate balance across credit purchases.
 * Older purchases are considered settled first; the remaining balance is
 * assigned to the newest purchases. The input and return order are preserved.
 */
export function allocateBalanceToPurchases(transactions, currentBalance) {
  let remainingBalance = Math.max(0, Number(currentBalance) || 0);
  const allocations = new Map();
  const newestFirst = [...transactions].sort((left, right) => Number(right.createdAt) - Number(left.createdAt));

  for (const transaction of newestFirst) {
    const creditAmount = Math.max(0, Number(transaction.creditAmount) || 0);
    const openAmount = Math.round(Math.min(creditAmount, remainingBalance) * 100) / 100;
    allocations.set(transaction.id, {
      openAmount,
      paymentStatus: openAmount > 0.009 ? 'open' : 'paid',
    });
    remainingBalance = Math.max(0, Math.round((remainingBalance - openAmount) * 100) / 100);
  }

  return transactions.map((transaction) => ({ ...transaction, ...allocations.get(transaction.id) }));
}
