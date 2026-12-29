# Running the web demo

[Back to README](../README.md)

## Architecture

Both editions call the same FastAPI handlers in [app.py](../app.py). The browser sends JSON to `POST /api/{op}`. The server validates a submission, computes review flags and controls transitions. Hosted requests require a random browser identifier in `X-Demo-Session`. A new browser profile opens a separate demo. Anyone using the same profile can switch roles.

| Feature | Windows | Vercel |
| --- | --- | --- |
| Web app | FastAPI static mount | Static assets and Python function |
| Case data | Local SQLite | Private Vercel Blob snapshots |
| Text and images | Character TF-IDF and OpenCV | Same algorithms |
| Voice | Whisper CLI | pywhispercpp, multilingual Tiny |
| Contract | Ganache with persistent state | Py-EVM rebuilt from a private operation journal |
| Settlement | Node mock bank | FastAPI simulated state transitions |

## Deploy from a clean checkout

1. Create a Vercel project with the repository root as the working directory and framework set to Other. Use Standard Protection to allow anonymous access to the production domain and restrict preview URLs. Review [vercel.json](../vercel.json) for the function routes and build settings.
2. Connect a **private** Blob store. Vercel provides `BLOB_READ_WRITE_TOKEN` to the function. Never put it into client JavaScript, logs or Git. Redeploy after connecting storage.
3. Use Python 3.12 for the function. The build compiles [Relief.sol](../Relief.sol) and checks that its bytecode matches [contract.hex](../contract.hex). Only the allowlisted browser assets go into `public/`.
4. Open `/api/health` on the production domain in a private window. Expect `ledger` to report `py-evm` and `payments` to report `simulated`. Submit the example and reload. Try a failed payment and retry, then verify the receipt in Fund audit. In a second browser profile, confirm that the case is absent.

## Persistence and verification

Each browser session has its own budget of ₹5,00,000. The function opens the most recent private snapshot, replays reservations and confirmations, then reads the contract. Updates use a new numbered object with overwriting disabled. After saving, the function attempts to remove the prior revision. If a write fails, refresh before retrying. Concurrent use of one session is outside the intended single-reviewer demo.

The receipt check compares the reserved amount and the fingerprint of the simulated bank reference, amount and success status. The operator controls the journal. It provides no independent consensus, bank proof or identity verification. Do not send funds to any displayed address.

## Boundaries

- Submit fictional data only. The random identifier separates demos but does not authenticate a real person. Clearing site storage loses access to the session. The operator must remove hosted records separately.
- One session has a 3.9 MB uncompressed snapshot limit. Phone photos are reduced before upload. The interface is designed for a short demonstration, not a large case load.
- Whisper downloads a checksum-verified model on cold start. Recording needs microphone permission and HTTPS. Voice transcription runs on the server. Alerts require NDMA Sachet connectivity.
- A production service would require authenticated roles, verified identity and payout ownership, independent reconciliation, retention controls and a payment partner. An organisation must make those arrangements before handling real cases.
