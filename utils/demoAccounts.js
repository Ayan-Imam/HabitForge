// Only these local fixtures can use the demo account picker and simulated billing.
const demoAccounts = [
  {
    key: 'alex', _id: '000000000000000000000005', email: 'alex@habitforge.example',
    username: 'Alex Morgan', isPremium: false, habitCount: 2,
  },
  {
    key: 'demo', _id: '000000000000000000000004', email: 'demo@habitforge.example',
    username: 'Demo User', isPremium: true, habitCount: 8,
  },
];

module.exports = demoAccounts;
