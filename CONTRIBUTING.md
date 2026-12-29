# Development

Keep changes focused on one workflow. Include a regression test for a bug fix. Use only synthetic data and keep English and Hindi interface strings in sync.

- Use Python 3.12 and Node.js 24 for the combined checks. Install the web dependencies with `python -m pip install -r requirements.txt uvicorn` and the Node dependencies with `npm install --ignore-scripts`.
- Run `npm run check`, `python -m unittest discover -s tests` and `npm test`. The integration runner starts a disposable server on a free loopback port.
- For browser changes, test mobile and desktop layouts, switch languages, submit the example, reload and verify the receipt. Check that offline drafts survive a reload.
- If you change the Solidity contract, compile it with the settings in `build.cjs` and update `contract.hex`. Test that old receipts still verify or explicitly start a new demo namespace.
- Explain observable changes and include the checks you ran in the pull request. Keep private deployment URLs and user data out of screenshots.
