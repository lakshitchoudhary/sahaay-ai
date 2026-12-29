const fs = require('fs'),
  E = require('ethers'),
  solc = require('solc'),
  g = require('ganache');
const output = JSON.parse(
  solc.compile(
    JSON.stringify({
      language: 'Solidity',
      sources: { 'Relief.sol': { content: fs.readFileSync('Relief.sol', 'utf8').replace(/\r\n?/g, '\n') } },
      settings: {
        evmVersion: 'shanghai',
        outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } },
      },
    }),
  ),
).contracts['Relief.sol'].Relief;
async function run() {
  const provider = new E.BrowserProvider(
    g.provider({
      database: { dbPath: 'state/evm' },
      wallet: { deterministic: true },
      logging: { quiet: true },
      chain: { chainId: 1337 },
    }),
  );
  provider.pollingInterval = 60;
  const signer = await provider.getSigner(),
    file = 'state/address';
  let c;
  if (fs.existsSync(file)) c = new E.Contract(fs.readFileSync(file, 'utf8'), output.abi, signer);
  else {
    c = await new E.ContractFactory(output.abi, output.evm.bytecode.object, signer).deploy(500000);
    await c.waitForDeployment();
    fs.writeFileSync(file, c.target);
  }
  for await (const line of require('readline').createInterface({ input: process.stdin })) {
    try {
      let { action, key, amount, receipt, destination, wallet } = JSON.parse(line),
        id = E.id(key || 'none'),
        tx;
      if (action === 'wallet') {
        let w = E.Wallet.createRandom();
        fs.writeFileSync('state/' + w.address + '.local', w.privateKey, { mode: 0o600 });
        console.log(JSON.stringify({ address: w.address }));
        continue;
      }
      let payment;
      let reserved = Number(await c.amounts(id)),
        hash = await c.receipts(id);
      if (action === 'reserve') {
        if (!reserved) tx = await c.reserve(id, amount);
        else if (reserved !== amount) throw Error('Reservation mismatch');
      }
      if (['pay', 'retry', 'failure'].includes(action)) {
        if (reserved !== amount) throw Error('Missing reservation');
        payment = require('./mock-bank.cjs')(action, key, amount);
      }
      if (action === 'pay') {
        if (reserved !== amount) throw Error('No matching approval');
        if (hash === E.ZeroHash) tx = await c.settle(id, E.id(receipt));
        else if (hash !== E.id(receipt)) throw Error('Receipt mismatch');
      }
      if (tx) await tx.wait();
      if (action === 'reserve')
        payment = require('./mock-bank.cjs')(action, key, amount, destination, wallet);
      let events = action === 'verify' ? await c.queryFilter(c.filters.Confirmed(id)) : [];
      console.log(
        JSON.stringify({
          payment,
          budget: Number(await c.available()),
          contract: c.target,
          tx: tx?.hash,
          amount: Number(await c.amounts(id)),
          proof: await c.receipts(id),
          valid:
            events.length > 0 && (await c.receipts(id)) === E.id(receipt) && reserved === amount,
        }),
      );
    } catch (err) {
      console.log(JSON.stringify({ error: err.shortMessage || err.message }));
    }
  }
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
