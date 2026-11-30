const assert = require('node:assert/strict');

(async () => {
  const { allocateBalanceToPurchases } = await import('../supabase/functions/veresiye-portal-login/_shared/account-allocation.js');
  const purchases = [
    { id: 'old', createdAt: 100, creditAmount: 200 },
    { id: 'middle', createdAt: 200, creditAmount: 300 },
    { id: 'new', createdAt: 300, creditAmount: 400 },
  ];

  const partiallyOpen = allocateBalanceToPurchases(purchases, 450);
  assert.deepEqual(partiallyOpen.map(({ id, openAmount, paymentStatus }) => ({ id, openAmount, paymentStatus })), [
    { id: 'old', openAmount: 0, paymentStatus: 'paid' },
    { id: 'middle', openAmount: 50, paymentStatus: 'open' },
    { id: 'new', openAmount: 400, paymentStatus: 'open' },
  ]);

  const fullySettled = allocateBalanceToPurchases(purchases, 0);
  assert.ok(fullySettled.every((purchase) => purchase.openAmount === 0 && purchase.paymentStatus === 'paid'));

  const allStillOpen = allocateBalanceToPurchases(purchases, 1200);
  assert.deepEqual(allStillOpen.map((purchase) => purchase.openAmount), [200, 300, 400]);

  const fractional = allocateBalanceToPurchases(purchases, 10.555);
  assert.equal(fractional.reduce((sum, purchase) => sum + purchase.openAmount, 0), 10.56);
  assert.deepEqual(fractional.map((purchase) => purchase.id), ['old', 'middle', 'new'], 'result order must remain unchanged');

  console.log('PASS: FIFO account allocation settles older purchases first, keeps only the remaining balance open, and moves all purchases to history at zero balance.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
