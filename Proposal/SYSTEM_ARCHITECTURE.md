# LoanScout — System Architecture (Locked Design)

- **Project:** **LoanScout** — *“Spot Good Borrowers. Stop Bad Loans.”*
- **Competition:** Aethermind 2026 (BRAC University Computer Club)
- **Track:** `2.4 Microfinance and Financial Inclusion (Fintech)`
- **Target UN SDGs:** **SDG 8 — Target 8.3** (`Indicator 8.3.1`) & **Target 8.10** (`Indicator 8.10.2`)

---

## Core Design Principles

1. **Works for Most Shops Today (Cash-Heavy Friendly):** Designed around how 85%+ of Bangladeshi neighborhood shops actually operate (mostly cash, personal or merchant bKash/Nagad, electricity meters, rented storefronts, and paper wholesale *challans*)—no forced digitalization, no Bangla QR dependency, no shelf photos, and zero daily bookkeeping homework.
2. **Lender-Agnostic B2B Infrastructure:** Works for any MFI, NBFI, or commercial bank. LoanScout provides risk intelligence, verification, and early-warning triggers; partner lenders handle disbursement and settlement (no PSO/PSP fund-holding requirement).
3. **Anti-Forgery via Confidence Weightage:** Instead of trusting easy-to-forge paper receipts equally, signals are weighted by how hard they are to fake and cross-checked against each other.
4. **Human-in-the-Loop (HITL) Safety:** High-confidence applicants fast-track, fraud is auto-flagged, and **low/moderate-confidence applicants are routed to a Human Confirmation Queue** in the final dashboard.
5. **Rulebook Section 5.3 Compliance (Zero-Throwaway Seam):**
   - **Round 1 (Before Dec 11, 12:00 PM):** Pure client-side Next.js static frontend prototype over typed TypeScript domain interfaces + static JSON scenario fixtures (zero backend routes, DB schemas, or ML scripts in Git).
   - **Round 3 (Dec 11 – Dec 20):** Swap the frontend's `StaticFixtureAdapter` for `FastApiRestClient` connected to a Python `FastAPI` modular ML monolith + `PostgreSQL`.

---

## End-to-End 4-Layer System Diagram

```mermaid
flowchart TB
    subgraph L1["Layer 1: Frictionless Inputs & 3-Pillar Weightage (5-Min Onboarding)"]
        P1["Pillar 1 (45%): bKash / Nagad / Bank Statement PDF\n(Personal or Merchant)"]
        P2["Pillar 2 (35%): Electricity Meter & Shop Tenure\n(DESCO/DPDC/BPDB/Palli Bidyut + Trade License / Rent Deed)"]
        P3["Pillar 3 (20%): Wholesale Challans\n(3–5 Recent Supplier Slips — Low Weight)"]
    end

    subgraph L2["Layer 2: Extraction, Disentanglement & Anti-Fraud Verification"]
        E1["2A. Smart Parsers\n• Text-PDF Parser (MFS/Bank)\n• Focused 4-Field Challan OCR\n• Prepaid & Postpaid Meter Extractor"]
        E2["2B. Personal-vs-Business MFS Classifier\n• Retail Inflows & Agent Cash-Ins\n• Supplier / Utility Outflows\n• Strips Family / Remittance Spikes"]
        E3["2C. 4-Way Fraud & Consistency Filter\n• Running-Balance PDF Checksum\n• Wash-Trade Loop Stripper (NetworkX)\n• Tenant ↔ Rent Deed ↔ Landlord Meter Link\n• Global Challan Dedup + Supplier MFS Cross-Match"]
    end

    subgraph L3["Layer 3: Scoring, Safe Loan Sizing & Explainability"]
        S1["3A. Policy Gate + Monotonic LightGBM\n(Calibrated 12m PD % & IFRS-9 ECL)"]
        S2["3B. Downside Cash-Flow Solver\n(P25 Slow-Month Surplus, DSCR ≥ 1.4x)"]
        S3["3C. Confidence Multiplier & Routing\n• ≥75%: Fast-Track Full Safe Limit\n• 40–74%: Human Confirmation Queue (Starter Tranche)\n• Fraud/Fail: Auto-Flagged High Risk"]
        S4["3D. Dual Explainability\n(Lender TreeSHAP + CGS PDF | Shopkeeper Plain Bangla)"]
    end

    subgraph L4["Layer 4: Early Warning (EWS), Flexible Repayment & Lender Dashboard"]
        R1["4A. Flexible MFS Micro-Repayment\n(Weekly / Bi-Weekly / Monthly via bKash/Nagad)"]
        R2["4B. Unsupervised CUSUM 30-Day EWS\n(Repayment Rhythm + Passive Velocity + 1-Tap Bangla SOS)"]
        R3["4C. Unified 4-Tab Lender Dashboard\n1. Human Confirmation & Underwriting Queue\n2. Applicant Dossier (45/35/20 + Fraud + SHAP)\n3. Live Portfolio EWS Radar (Green/Amber/Red)\n4. Portfolio Health & UN SDG 8.3 / 8.10 Ledger"]
    end

    P1 & P2 & P3 --> E1 --> E2 --> E3
    E3 --> S1 & S2
    S1 & S2 --> S3 --> S4
    S3 --> R3
    S4 --> R1 --> R2 --> R3
```

---

## Layer-by-Layer Specification

### Layer 1: Frictionless Inputs & 3-Pillar Weightage
A shopkeeper (or assisted by a field officer) submits only documents they already have in ~5 minutes—zero daily ledger entry:

| Pillar | Uploaded Evidence | Weight | Role & Fraud Rationale |
| :--- | :--- | :---: | :--- |
| **1. Digital Money Trail** | bKash / Nagad Statement PDF *(Personal or Merchant)* &/or Bank Statement | **45%** | Even 85%-cash shops use MFS for supplier payouts, evening agent cash-ins, or partial sales. Hardest to fake once wash-trading is filtered. |
| **2. Shop Footprint & Tenure** | Electricity Bill / Prepaid Meter History (`Palli Bidyut / DESCO / DPDC / BPDB`) + Trade License / Rent Deed | **35%** | Works for 100%-cash shops. Links rented-shop tenant $\rightarrow$ rent deed $\rightarrow$ landlord's meter address. Steady `kWh` + 12–24m bill discipline proves survival. |
| **3. Wholesale *Challans*** | 3–5 Recent Supplier Receipts / *Challans* | **20%** *(Low)* | Intentionally low-weight so forged Nilkhet blank-pad slips can never drive an approval. Confidence upgrades automatically if the supplier matches outgoing MFS payouts in Pillar 1. |

---

### Layer 2: Extraction, Disentanglement & Anti-Fraud Verification

1. **Smart Parsers (`2A`):**
   - **MFS / Bank PDFs:** Direct selectable-text table parsing (`pdfplumber` / `PyMuPDF`)—fast and exact, no blurry OCR.
   - **Prepaid vs. Postpaid Electricity:** Extracts postpaid bill fields (`Meter No`, `LT-E` commercial vs `LT-A` residential tariff, `kWh`, `Address`), **or** pulls recurring prepaid meter `Pay Bill` recharges directly from Pillar 1's MFS statement.
   - **Focused 4-Field *Challan* OCR:** Extracts only `Supplier Name/Phone`, `Date`, `Challan No.`, and `Total Amount` (avoiding brittle handwritten item-by-item parsing). Low-legibility slips (`<60%` confidence) are flagged instead of guessed.
2. **Personal-vs-Business MFS Disentangler (`2B`):**
   - Because most shopkeepers share one personal bKash/Nagad SIM for family and business, transactions are classified by counterparty frequency, time-of-day, and ticket distribution into: `Retail Inflows`, `Evening Agent Cash-Ins`, `Recurring Supplier/Utility Outflows`, `Personal/Remittance Spikes` *(excluded from shop revenue)*, and `Suspected Wash-Trade Loops` *(excluded & penalized)*.
3. **4-Way Fraud & Consistency Filter (`2C`):**
   - **Running-Balance & Fee Checksum:** Verifies $\text{Balance}_t = \text{Balance}_{t-1} + \text{Inflow}_t - \text{Outflow}_t - \text{Fee}_t$ plus `TrxID` ordering and PDF metadata to catch doctored PDFs deterministically.
   - **Wash-Trade Stripper (`NetworkX` + Entropy):** Detects `<24h` round-trip pass-throughs, repeating `2–4` counterparty loops, and round-number clustering.
   - **Rented-Shop Entity Linker:** Fuzzy-matches `NID ↔ Trade License / Rent Deed ↔ Landlord Name & Meter Address` and flags residential meters masquerading as commercial shops.
   - **Global *Challan* Dedup & Cross-Match:** Hashes `(Supplier + Date + Amount)` across all applicants to stop cross-shop receipt borrowing, cross-checks supplier accounts against MFS payouts, and flags physical contradictions (e.g., claiming `৳4L/mo` refrigerated pharmacy sales on `40 kWh/mo` electricity).

---

### Layer 3: Credit Risk Scoring, Safe Loan Sizing & Explainability

Separates **Trustworthiness (`PD`)**, **Affordability (`DSCR`)**, and **Data Confidence** into three linked outputs:

1. **Policy Gate + Monotonic Calibrated `LightGBM` (`3A`):**
   - Hard deterministic policy gate blocks tampered PDFs, active wash-trading, `<6m` tenure, or negative surplus before ML runs.
   - `LightGBM` with strict **`monotone_constraints`** (guaranteeing stronger utility streaks or lower volatility can never increase risk) + **Isotonic Calibration** outputs true 12-month **Probability of Default (`PD %`)**, compatible with **IFRS 9 (`ECL = PD × LGD × EAD`)**.
2. **Downside Affordability Solver (`3B`):**
   - Reconstructs conservative monthly net cash flow across the weighted `45 / 35 / 20` pillars (capturing cash-heavy shop scale via supplier restock cycles + commercial `kWh` + bounded *challans*).
   - Enforces **Downside `DSCR ≥ 1.4x`** against $25\text{th}$-percentile slow-month surplus after existing obligations.
3. **Confidence Multiplier & Human-in-the-Loop Routing (`3C`):**
   - **High Confidence (`≥ 75%`) + Low Risk:** Fast-track eligible for **100% of safe loan capacity** (1-click officer approval).
   - **Low / Moderate Confidence (`40%–74%`):** Routed to the **Human Confirmation Queue** in the final dashboard—shows exact unresolved flags (e.g., blurry challan, thin MFS trail, fuzzy address match) with 3 audited officer actions: **Approve Starter Tranche (`40%–50%` capacity with clean-repayment step-up)**, **Request 1 Clarification / Quick Call**, or **Decline**.
   - **Hard Fraud / Policy Fail (`< 40%` or tamper/wash-trade):** Auto-flagged red and blocked from fast-track.
4. **Dual Explainability (`3D`):**
   - **Lender View:** `PD %`, `ECL`, `Downside DSCR`, `45/35/20` breakdown, plain-English `TreeSHAP` drivers, and 1-click printable **Appraisal / Credit Guarantee Summary PDF**.
   - **Shopkeeper View:** Plain Bangla explanation of their approved amount and clear step-up path—zero technical jargon.

---

### Layer 4: Post-Disbursement EWS, Flexible Repayment & Lender Dashboard

1. **Flexible MFS Micro-Repayment (`4A`):**
   - Borrowers choose **Weekly (`Chhoto Kisti`)**, **Bi-Weekly**, or **Monthly** repayments aligned to busy market days, paid in 2 taps via bKash/Nagad/bank with friendly Bangla reminders—no Bangla QR required, no branch queues, no high-overhead weekly physical collectors.
2. **Unsupervised 30-Day Pre-Arrears EWS (`4B`):**
   - **CUSUM Change-Point Monitor** compares each active borrower against their *own* baseline (needs zero labeled default history), tracking 24–48h micro-installment slips, passive MFS/prepaid utility cadence drops, local area disruptions, and a **1-tap Bangla "Slow Week / Need Grace"** button.
   - **Traffic-Light Actions (30–80 days before Bangladesh Bank's 90-day NPL cliff):**
     - `GREEN`: On track; accumulates history for automatic Starter-to-Full limit step-up.
     - `AMBER`: Automated Bangla check-in + 1-click **7–14 Day Grace / Micro-Split**.
     - `RED`: Escalates to officer queue for structured **30-Day Tenure Extension**.
3. **Unified 4-Tab Lender Dashboard (`4C`):**
   1. **Human Confirmation & Underwriting Queue** *(Fast-Track, `Needs Human Confirmation` inbox, Red Fraud Flags)*
   2. **Applicant Risk & Fraud Dossier** *(`45/35/20` weights, Wash-Trade Graph, Entity-Link status, `PD/ECL/DSCR`, `SHAP`, PDF)*
   3. **Live Portfolio EWS Radar** *(`GREEN / AMBER / RED` accounts, `CUSUM` velocity chart, live "Simulate Local Shock" replay, 1-click restructure)*
   4. **Portfolio Health & UN SDG `8.3` / `8.10` Impact Ledger** *(thin-file/women-led shops funded, starter graduations, *mahajan* interest saved, NPLs prevented)*

---

## Tech Stack & Two-Phase Implementation Plan

- **Frontend (Round 1 Static + Round 3 Connected):** `Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Recharts` — unified dual-view app (`/passport` Bangla/EN Merchant PWA + `/terminal` 4-Tab Lender Cockpit) backed by a swappable `DataProvider` interface.
- **Backend & ML Monolith (Round 3 Only — Dec 11–20):** `FastAPI (Python 3.12)` + `PostgreSQL` (cloud + local Docker hot-standby for Demo Day Wi-Fi resilience):
  - `pdfplumber` / `PyMuPDF` (MFS/Bank text-PDF parsing & balance checksum)
  - `OpenCV` + structured Bangla/English OCR (4-field *challan* & utility/rent extraction)
  - `NetworkX` (wash-trade graph & counterparty entropy)
  - `LightGBM` + `scikit-learn` (monotonic calibrated `PD` + `TreeSHAP`)
  - `CUSUM` stream processor (live EWS shock simulation)
