# Sahaay AI

**Code Solstice · Team Aloo bhukara**  
Lakshit Choudhary and Vivaswat Kumar

[Try the demo without signing in](https://sahaay-ai-nine.vercel.app) · [Download PowerPoint](https://raw.githubusercontent.com/lakshitchoudhary/sahaay-ai/main/docs/Sahaay-AI.pptx) · [View slides as PDF](docs/Pitch.pdf) · [Deployment](docs/HOSTING.md) · [Security](SECURITY.md)

Families may have to evacuate before they can photograph damage or collect documents. Sahaay AI lets applicants report where the damage occurred, even if they have moved to safety. A reviewer sees why the system flagged a report, can ask for more evidence, and can reconsider a refusal without making the family start again.

**Try the ₹5,000 example.** Open **Request aid**, select **Fill example**, submit the request and open **Officer**. Compare the mirrored road photo with the reference. Record a reason for approval, simulate bank confirmation and verify the receipt under Audit. Reload to check that the case persists.

![Sahaay relief desk with the request form, case tracking and officer tools](docs/Home.png)

**Use fictional data only.** Every tester can switch roles. Use payment addresses ending in `@demo`. The contract runs on a private test chain and UPI responses are simulated. No real funds move. The demo cannot contact emergency services.

[High-level design](docs/HLD.md) · [Low-level design](docs/LLD.md) · [Technical guide and API](docs/TECHNICAL.md) · [Offline illustrated handbook](docs/Handbook.html)

## Start on Windows

1. Clone the repository or extract the project ZIP. On a fresh computer, install 64-bit Python 3.14 and Node.js 24 with npm. Check that `python` and `node` are on PATH.
2. Double-click **Start-Sahaay.cmd**. The first launch can take several minutes and needs internet to install missing packages. Keep the window open.
3. Open [the local app](http://127.0.0.1:8765/) if your browser does not open automatically. Stop the server with Ctrl+C in its terminal. If the launcher finds an existing server it opens that instance instead.

For offline voice input on Windows, run `.\setup-voice.ps1` in PowerShell before starting the app. After setup, the local workflow runs without a cloud AI key. Online alerts and external links need internet. Once the page has loaded, applicants can save a draft even if their connection drops.

## How it works

```mermaid
flowchart TD
  A[Family reports a loss] --> B{Connected to server?}
  B -->|No| C[Save a draft on this device]
  C -->|Reconnect and submit| D[Confirm details and get a case ID]
  B -->|Yes| D
  D --> E[Check location, amount and photo reuse]
  E --> F{Officer decision}
  F -->|Needs evidence| G[Update the same case]
  F -->|Declined| H[Read reason and appeal]
  G --> E
  H --> E
  F -->|Approved| I[Reserve budget on the test chain]
  E -->|Optional low-value rule| I
  I --> J[Simulate UPI and verify the receipt]
  D --> K[Follow the recovery checklist]
```

Local alerts are available independently of the application. The default campaigns require officer approval. Officers can set a threshold for automatic reservations in new campaigns. Only unflagged requests at or below that amount qualify. Bank confirmation remains a manual simulation.

## Three-minute demonstration

| Time | Action | What to show |
|---|---|---|
| 0:00 | Open **Request aid** and choose **Fill example**. | A fictional farmer asks for ₹5,000. The affected farm and the applicant’s current GPS position are separate. |
| 0:30 | Submit, then open **Officer → Review → Compare photos**. | The mirrored road matches the reference. Two neighbours could share a photo. Ask for context before drawing conclusions. |
| 1:00 | Enter a reason such as “Field visit confirmed loss” and approve one instalment. | **Audit** shows ₹5,000 reserved. The family has received nothing yet. |
| 1:30 | Return to the officer view and choose **Bank confirms**. | The amount moves from reserved to confirmed. Verify the receipt against the contract. |
| 2:00 | Open **My cases** and mark a recovery task complete. | A farm plan includes crop inspection. A shop plan lists damaged stock and invoices. |
| 2:30 | Open **Alerts** and **Help**. | Check source and expiry. Create a payment ticket and reply from the same demo. |

Try a second case with **Ask for evidence**, or decline with a reason and select **Correct and appeal**. For the failure path, choose **Bank declines** before retrying. A pending attempt cannot be retried. Duplicate submissions with the same nonce reuse the existing record.

## What is working

| Capability | Implementation and boundary |
|---|---|
| Voice and draft | Whisper Tiny, character TF-IDF similarity and amount extraction. English and Hindi are available for the interface and voice input. Original notices and user-entered content keep their own language. Review names and numbers manually. |
| Evidence | Radius check, shared payout address, image quality and OpenCV photo matching. These are review signals, not fraud verdicts. |
| Alerts | Active notices from [NDMA Sachet](https://sachet.ndma.gov.in/) when available. Campaign notices are separate training examples. |
| Payments | Solidity runs on Py-EVM on Vercel and Ganache on desktop. The audit checks whether the receipt matches the demo record. It cannot confirm a real bank transfer. |
| Recovery | Editable task progress and an optional user-entered deadline. [myScheme](https://www.myscheme.gov.in/) is a link, not a benefit eligibility decision. |

## Evidence check

The [photo experiment](experiment/trial.py) compares crops, JPEG recompression, resizes and mirrored versions of five source photographs. The original method detected 15 of 20 edited copies. Checking each image in both orientations detected all 20 in this [test set](experiment/scores.json). This measures reuse on known examples. It cannot establish whether a claim is genuine.

## Test the project

See [development setup](CONTRIBUTING.md). The desktop integration test starts a disposable server, exercises appeals and mock payments, then shuts it down. The cloud tests cover Solidity replay, altered receipts, duplicate reservations and bilingual routing.

```sh
npm run check
python -m unittest discover -s tests
npm test
```

## Repository map

| Path | Purpose |
|---|---|
| [Start-Sahaay.cmd](Start-Sahaay.cmd), [launch.py](launch.py) | Dependency checks, server launch and browser opening |
| [static/app.js](static/app.js), [static/sw.js](static/sw.js) | User interface, recording, local drafts and offline shell |
| [app.py](app.py) | FastAPI endpoints, evidence checks, workflow and SQLite |
| [api/index.py](api/index.py), [cloud_store.py](cloud_store.py) | Hosted entry point and private demo sessions |
| [topics.py](topics.py), [cloud_voice.py](cloud_voice.py) | Bilingual routing and server transcription |
| [cloud_ledger.py](cloud_ledger.py) | Replays the hosted Solidity test chain and verifies receipts |
| [ledger.cjs](ledger.cjs), [Relief.sol](Relief.sol) | Local contract deployment, reservations and receipt checks |
| [mock-bank.cjs](mock-bank.cjs) | Simulated transfer journal |
| [test_flow.py](test_flow.py), [experiment/trial.py](experiment/trial.py) | Isolated integration tests and photo experiment |
| `state/` | Generated local records and disposable test keys. Keep private and exclude from distributions. |

## Credits

[AidArc by Sushanth Arunachalam and Dhwani Patel](https://www.linkedin.com/posts/sushanth-arunachalam-19a017185_pitch-arcusdc-lablabai-ugcPost-7395537791973093376-y5xj/) inspired the payment workflow. The project is independent of the AidArc team, banks and government agencies. Visuals include generated illustrations and supplied deck assets. See the licences for the [whisper.cpp runtime](voice/whisper-cpp-LICENSE.txt) and the [Whisper Tiny model](voice/whisper-model-LICENSE.txt).
