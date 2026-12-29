# Low-level design

This document describes the Windows edition. See the [hosted architecture](HOSTING.md) for Vercel storage, transcription and contract execution.

[README](../README.md) · [High-level design](HLD.md) · [Technical guide](TECHNICAL.md)

## 1. Code ownership

| Module | Entry points | Responsibility |
|---|---|---|
| [Browser](../static/app.js) | `render`, `requestForm`, `voice`, `suggest`, `cache` | Hash routes, form data, WAV conversion, IndexedDB |
| Browser | `caseList`, `detail`, `audit`, `alertsView` | Case state, tasks, payment controls, audit summaries, alert filtering |
| [FastAPI](../app.py) | `lifespan`, `guard`, `api`, `alerts` | Subprocess lifetime, request checks, dispatch and alert parsing |
| FastAPI | `fill`, `assess`, `draft`, `classify`, `score` | Validation, evidence checks and suggested fields |
| FastAPI | `mutate`, `refresh`, `approve`, `add_payment`, `ledger_receipt` | Case transitions, due instalments, receipt serialisation |
| [Node](../ledger.cjs) | `run` | Compile, deploy or reconnect, consume JSON lines and call Ethers |
| [Bank simulator](../mock-bank.cjs) | `transfer` | Reference generation and per-key journal updates |
| [Contract](../Relief.sol) | `reserve`, `settle` | Budget, reservation uniqueness and final receipt record |

## 2. Logical data model

```mermaid
erDiagram
  CAMPAIGN ||--o{ REQUEST : groups
  REQUEST ||--o{ INSTALMENT : contains
  REQUEST ||--o{ TASK : lists
  INSTALMENT ||--o| JOURNAL : references
  INSTALMENT ||--o| RESERVATION : maps_to
  RESERVATION ||--o| RECEIPT : confirms
  CAMPAIGN {
    string name PK
    float lat
    float lon
    float radius
    int limit
    int auto
  }
  REQUEST {
    string id PK
    string nonce
    string zone FK
    string topic
    string status
    int amount
  }
  INSTALMENT {
    string key PK
    string ref
    int amount
    string status
  }
```

This diagram shows logical relationships. SQLite actually has a single table, `data(id PRIMARY KEY, value)`. Row `app` contains JSON arrays named `campaigns`, `cases`, `tickets` and `logs`. Tasks and payments are embedded. SQLite does not enforce the illustrated relationships.

| Object | Important fields and meaning |
|---|---|
| Campaign | Unique name, centre, radius in km, limit per instalment, auto-reserve threshold, training notice and expiry |
| Case | `SA-` plus eight hexadecimal characters, browser nonce, creation time, owner name, narrative, plan category, campaign name, affected coordinates, optional GPS string, payment alias, wallet and base64 image |
| Case review | `flags`, distance, status, decision history, task strings, completed indexes, optional deadline, total instalments, due time and payments |
| Instalment | Key, mock reference, amount, reservation transaction, status, creation time and optional confirmation time, fingerprint and settlement transaction |
| Ticket | `HELP-` ID, text, suggested desk, creation time and last reply. No required case relationship. |
| Activity | Pair of Unix seconds and a short description. Task toggles and some internal changes do not produce entries. |

All money is in whole demo rupees. The browser displays times in India Standard Time. A task deadline is user-entered text, not a validated deadline from an authority.

### Files and cache

- `state/cases.db` stores application data. The API saves case secrets then removes them from the returned object.
- `state/address` selects the contract. `state/evm/` stores Ganache history. `state/*.local` contains disposable wallet private keys.
- `state/upi-<key>.json` is a mock bank journal. The simulator writes a temporary file and renames it.
- IndexedDB database `sahaay`, store `cache`, keys `draft` and `campaigns`. One draft slot is shared by the browser origin. Restoring a draft restores the submission nonce.
- [Service worker](../static/sw.js) uses cache `sahaay-v1`. It fetches online first and falls back to selected static resources on network failure. It excludes `/alerts` and POST requests.

## 3. State machines

```mermaid
stateDiagram-v2
  [*] --> Review : submit
  Review --> Evidence : ask for evidence
  Evidence --> Review : correct
  Review --> Declined : give reason
  Declined --> Appeal : correct
  Appeal --> Declined : decline again
  Appeal --> Evidence : ask for evidence
  Appeal --> Pending : approve
  Review --> Pending : approve or auto reserve
  Pending --> Failed : simulated failure
  Failed --> Pending : retry same key
  Pending --> Paid : final success
  Pending --> Scheduled : more instalments
  Scheduled --> Pending : due or advance
  Scheduled --> BudgetReview : reservation error
  BudgetReview --> Pending : approve
  Paid --> [*]
```

`Evidence` means `Needs evidence` and `BudgetReview` means `Budget review` in the UI. Diagram shows primary paths. The code also permits evidence and decline from budget review. Corrections during Review stay in Review. Correcting an appeal keeps it in Appeal. Each correction runs `fill` again and resets completed task indexes.

- A case can enter review only once per submitted nonce. Submitting a different request with a reused nonce returns existing state, without comparing bodies.
- Flagged approvals need a note. Declines and evidence requests always need one. A campaign cap still applies even when a reviewer accepts a flag.
- A successful intermediate instalment schedules the next for `now + 604800` seconds. Only a later `mutate` call, including `state`, triggers the due check. `next` simulates the due date immediately.
- `Budget review` can represent any caught ledger HTTP error during refresh. Investigate before approving. Reapproval assigns the submitted total again.
- A failed instalment remains reserved. No cancellation or release function exists. A pending payment cannot be retried.

## 4. Text, location and photo pipeline

```mermaid
flowchart TD
  A[Voice recording] --> B[Mono 16 kHz WAV]
  B --> C[Local Whisper transcript]
  D[Typed text] --> E[Suggest topic and amount]
  C --> E
  E --> F[User confirms full form]
  F --> G[Compare affected point with campaign radius]
  F --> H[Compare amount and shared payout alias]
  F --> I{Photo attached?}
  I -->|Yes| J[Compare original and mirrored views]
  I -->|No| K[Offer a field check]
  J --> L[Merge review flags]
  K --> L
  G --> L
  H --> L
```

**Speech.** The browser asks for microphone access, records up to 45 seconds and converts the audio to mono 16-bit PCM at 16 kHz. The API decodes base64 into a temporary WAV and runs `whisper-cli.exe` with the tiny model, four threads and a 90-second timeout. It returns a transcript for correction.

**Text.** Character-boundary TF-IDF n-grams of lengths 2–4 compare input against six topic vocabularies by cosine similarity. Maximum similarity must exceed 0.055 or the result is General. Farm, Shop, Housing and Essentials map to plans. Payments and Appeals route tickets. The amount suggestion uses the last eligible 3–6 digit run after removing commas. A year or postal code can be mistaken for an amount.

**Geofence.** Python computes great-circle distance using the haversine formula and Earth radius 6,371 km, rounds to 0.1 km and flags values above the configured radius. GPS is a separate string. The system does not verify a claimed address or detect GPS spoofing.

**Images.** The server decodes grayscale JPEG or PNG evidence. Each existing reference is resized to 800 pixels wide. ORB extracts at most 1,500 features. For each query orientation, Hamming nearest-neighbour matching retains pairs passing a 0.75 ratio test. With at least four candidates, RANSAC estimates a homography using a four-pixel threshold. The larger inlier count across orientations must reach 20 to flag reuse. A low-detail photo can trigger its own warning. References include the road sample and other cases, excluding this case on correction.

New submissions scan previous photos and reload the JSON snapshot. Work grows with the number of stored images. There is no indexed image search or independent fraud classifier.

## 5. Ledger protocol and invariants

Python writes one JSON object per line to Node standard input and reads one JSON response. Diagnostic output belongs on standard error. Solidity compiles for the Shanghai EVM target. The first deterministic Ganache signer deploys and operates the contract.

| Operation | Contract or journal effect |
|---|---|
| `balance` | Returns available funds and contract address. |
| `wallet` | Generates a local test address and stores its key. No token transfer occurs. |
| `reserve` | Rejects mismatched amounts. A new reservation reduces available budget, emits `Reserved` and opens a Pending journal. |
| `failure` / `retry` | Switches journal state between Pending and Failed. Retry increments attempts and preserves the reservation. |
| `pay` | Marks the simulated attempt Paid, then records a receipt fingerprint and emits `Confirmed`. |
| `verify` | Checks for a matching Confirmed event, stored fingerprint and reserved amount. |

The application derives a per-instalment key using SHA-256 over the case secret followed by the one-based instalment number. Node uses `ethers.id(key)` as the contract identifier. The simulation reference starts with `SIM-` and uses the first 12 hexadecimal characters of the key in uppercase.

The canonical receipt is a compact JSON array. Whitespace, element order and value types matter.

```json
["SIM-123456789ABC",5000,"SIMULATED UPI SUCCESS"]
```

The contract stores `ethers.id(canonicalReceipt)`. Downloaded receipt JSON contains additional metadata. Only the canonical array participates in this fingerprint. A valid comparison does not authenticate a beneficiary, bank, location or uploaded photograph.

**Accounting invariant.** Available budget + pending amounts + failed amounts + confirmed amounts should equal ₹5,00,000. Count each instalment once. Contract `reserve` rejects a second reservation. The bridge accepts a repeated matching key and amount without reserving twice. The contract restricts writes to the operator, but the UI has no authenticated staff boundary.

**Crash consistency.** Reservation occurs before journal creation. Journal success occurs before receipt settlement. SQLite saves the resulting case after those calls. No transaction spans all three stores. If interrupted, compare contract state, journal and snapshot before resuming. Never interpret a missing UI receipt as proof of failure.
