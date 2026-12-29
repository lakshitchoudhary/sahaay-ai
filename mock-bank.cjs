// Local simulation. Never connects to a payment provider.
const fs = require('fs');
module.exports = function transfer(action, key, amount, destination, wallet) {
  if (!/^[a-f0-9]{64}$/.test(key)) throw Error('Bad reference');
  const file = 'state/upi-' + key + '.json';
  let payment = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  if (!payment) {
    if (action !== 'reserve' || !destination.endsWith('@demo'))
      throw Error('Missing simulated bank request');
    payment = {
      ref: 'SIM-' + key.slice(0, 12).toUpperCase(),
      amount,
      destination,
      wallet,
      status: 'Pending',
      attempts: 1,
    };
  }
  if (payment.amount !== amount) throw Error('Incorrect mock bank amount');
  if (action === 'retry' && payment.status === 'Failed') {
    payment.status = 'Pending';
    payment.attempts++;
  }
  if (action === 'failure' && payment.status === 'Pending') payment.status = 'Failed';
  if (action === 'pay' && payment.status === 'Pending') payment.status = 'Paid';
  if (action === 'pay' && payment.status !== 'Paid')
    throw Error('Bank has not confirmed the transfer');
  fs.writeFileSync(file + '.tmp', JSON.stringify(payment));
  fs.renameSync(file + '.tmp', file);
  return payment;
};
