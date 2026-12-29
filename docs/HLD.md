# High-level design

This document describes the Windows edition. See the [hosted architecture](HOSTING.md) for Vercel storage, transcription and contract execution.

[README](../README.md) · [Low-level design](LLD.md) · [Technical guide](TECHNICAL.md)

## 1. Purpose and scope

An evacuated family may be far from its damaged property. Sahaay records where the loss occurred separately from the phone’s current position. Staff can therefore ask for alternative evidence without requiring the family to return. The family can follow a recovery checklist while a payment decision is still open.

The unit of work is a **case**. It belongs to a campaign and can generate one to three instalments. A case number tracks the application. Each instalment has a separate simulated bank reference. A receipt fingerprint lets an auditor compare a record with the local contract.

| User view | Main actions | Outcome |
|---|---|---|
| Family | Report a loss, save a draft, correct evidence, appeal, check notices | Case ID, reasons, checklist, receipt |
| Relief officer | Define an area and cap, inspect flags, make a decision | Review history and a reservation when approved |
| Support desk | Review automatically classified tickets and reply | A ticket number and latest reply |
| Auditor or NGO | Compare confirmations against reservations | Budget summary, activity and a contract comparison |

These are views in one trusted demonstration session. The software has no separate user accounts, enforceable roles or tenant isolation.

## 2. Runtime architecture

```mermaid
flowchart TB
  subgraph Browser
    UI[Phone or desktop web app]
    UI --- IDB[(IndexedDB draft and campaigns)]
    UI --- SW[Service worker cache]
  end
  subgraph Local_computer
    API[FastAPI on loopback]
    API --- SQL[(SQLite case snapshot)]
    API --> AI[Whisper, OpenCV and text routing]
    API -->|JSON lines| NODE[Node ledger process]
    NODE --> BANK[Mock bank journal]
    NODE -->|Ethers.js| EVM[Ganache and Relief.sol]
  end
  UI -->|HTTP and JSON| API
  API -->|GET active messages| NDMA[NDMA Sachet]
  UI -.->|User opens link| SITE[IMD and myScheme websites]
```

Only the alert lookup needs an external service during ordinary operation. The speech model runs locally. Photos go to the local server. The app uses a browser geolocation permission prompt for optional current coordinates. The site links open separately.

## 3. Why these components are separate

- **Browser.** Captures input, records speech, stores one draft per browser origin and presents the latest server snapshot. A saved draft has no case number.
- **FastAPI.** Owns case decisions and coordinates the local stores. It launches one Node subprocess at startup and serialises case operations using a Python lock.
- **Evidence and support.** Whisper converts audio to text. TF-IDF suggests a desk or category. OpenCV finds possible photo reuse. The officer reviews ambiguity.
- **Contract.** Reserves budget once per instalment identifier. After a simulated success, the operator writes a receipt fingerprint. The contract has no access to bank accounts or physical evidence.
- **Mock bank.** Stores a private journal per instalment, with the destination, status and attempt count. The operator selects the simulated outcome.
- **External information.** The server checks alert timestamps. The browser offers a text search. There is no automatic proof that a shelter is open or that a particular family qualifies for assistance.

## 4. Request and settlement

```mermaid
sequenceDiagram
  actor F as Family
  participant A as Sahaay API
  actor O as Officer
  participant L as Local ledger
  participant B as Mock bank
  F->>A: Confirm report with submission nonce
  A->>A: Check zone, cap, payout address and photo
  A->>L: Create a local wallet reference
  A-->>F: Return case ID and tasks
  O->>A: Review evidence and record decision
  alt More information needed
    A-->>F: Explain missing evidence
    F->>A: Correct same case
  else Declined
    A-->>F: Give reason and allow appeal
  else Approved
    A->>L: Reserve one instalment
    L->>B: Create one pending reference
    O->>A: Select simulated bank response
    A->>L: Resolve existing reference
    L->>B: Update journal
    alt Confirmed success
      L->>L: Store fingerprint and emit event
      A-->>F: Show receipt and updated plan
    else Confirmed failure
      A-->>O: Permit retry against same reservation
    end
  end
```

**Example.** A fresh ledger starts at ₹5,00,000. Approval of ₹5,000 leaves ₹4,95,000 available and ₹5,000 pending. A failure keeps the ₹5,000 reserved. After success, ₹5,000 moves from reserved to confirmed. Available funds stay at ₹4,95,000. Every campaign shares this budget.

A campaign may opt into one automatic reservation when a request has no flags and its amount is within the threshold. Default campaigns require manual review. Manual confirmation still controls the mock bank.

## 5. Data boundaries and failure modes

| Boundary | What crosses it | What can go wrong |
|---|---|---|
| Browser to API | Report, photo, audio, location and payment alias | Offline drafts can be lost if the user clears browser storage. The server does not receive drafts until submission. |
| API to SQLite | Full application snapshot including images and case secrets | Each write serialises the collection. Concurrent processes can overwrite changes. |
| API to Node | Action, instalment key and fields required by the operation | A stalled subprocess can block the lock. A crash can leave stores out of sync. |
| Node to EVM | Hashed identifier, amount and receipt fingerprint | A local operator controls the chain. Independent external verification is outside this deployment. |
| API to alert feed | A request for the general alert list | A network or format change can leave the list empty. No matching notice does not establish safety. |

The API returns the shared snapshot, stripping each case secret but retaining sensitive fields. The database and wallet files are local, not protected production storage. Do not publish them or include real applicants.

## 6. Pitch versus implementation

| Area | Running version | Proposed extension |
|---|---|---|
| Client | Static JavaScript, CSS, IndexedDB | Next.js if routing and team size justify it |
| Location | SQLite and circular distance in Python | PostgreSQL with PostGIS and validated boundary datasets |
| Payments | Node simulator and local journal | Authorised provider, signed callbacks and reconciliation |
| Ledger | Ganache chain 1337, Solidity and Ethers | Public test network only after a privacy review |
| Advice | Template tasks, alerts and links | Reviewed local directories, scheme matching and deadlines |
| Identity | One shared local session | Separate accounts, staff authorisation and audited access |
| Recurrence | Due checks on requests | Durable jobs with locking, retries and cancellation |

## 7. Pilot design

Use fictional cases with independently agreed expected decisions. Give reviewers equivalent batches and swap the assisted and manual conditions. Include evacuated applicants, copied images, unrelated views of the same road, expired notices and interrupted transfers.

| Measure | Definition | Instrumentation |
|---|---|---|
| Time to first useful notice | Time from report to first correct, applicable notice | Requires observation or new event logging |
| Wrong refusals | Eligible cases incorrectly declined divided by eligible cases | Requires independent labels and a decision log |
| Payment delay | Median seconds from case creation to each confirmed instalment | Current Audit view, simulated clock |
| Unresolved payments | Count of pending and failed attempts in the latest snapshot | Current Audit view |
| Recovery relevance | Fraction of cases assigned the expected first recovery task | Requires human review |

Do not infer real-world impact from the photo experiment. Before any field pilot, separate roles, minimise data collection, add independent review, reconcile failures across stores and test with new examples.
