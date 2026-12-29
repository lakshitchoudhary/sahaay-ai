// Only publish browser assets. Local databases and wallet keys never enter public/.
const fs = require('node:fs');
const solc = require('solc');
const input = {
  language: 'Solidity',
  sources: { 'Relief.sol': { content: fs.readFileSync('Relief.sol', 'utf8').replace(/\r\n?/g, '\n') } },
  settings: {
    evmVersion: 'shanghai',
    outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } },
  },
};
const contract = JSON.parse(solc.compile(JSON.stringify(input))).contracts['Relief.sol'].Relief;
if (process.argv.includes('--compile')) {
  fs.writeFileSync('contract.hex', contract.evm.bytecode.object + '\n');
}
fs.mkdirSync('public', { recursive: true });
for (const file of [
  'index.html',
  'favicon.svg',
  'road.jpg',
  'mirror.jpg',
  'floodplain.jpg',
  'style.css',
  'terms.html',
  'privacy.html',
  'hindi.js',
  'app.js',
  'sw.js',
]) {
  fs.copyFileSync('static/' + file, 'public/' + file);
}
if (fs.readFileSync('contract.hex', 'utf8').trim() !== contract.evm.bytecode.object)
  throw Error('Run node build.cjs --compile and review contract.hex before publishing');
