# LoanScout — Collateral-Free SME Lending & 30-Day Default Shield

- **Project Name & Tagline:** **LoanScout** — *“Spot Good Borrowers. Stop Bad Loans.”*
- **Official Competition Track:** `2.4 Microfinance and Financial Inclusion (Fintech)`
- **Target UN SDGs:** **SDG 8 — Target 8.3** (`Indicator 8.3.1`) & **Target 8.10** (`Indicator 8.10.2`)
- **One-Line Pitch:** **LoanScout** is an AI cash-flow underwriting and 30-day default early-warning platform that turns a small shopkeeper’s everyday **Bangla QR**, MFS, utility, and wholesale invoice trails into **fraud-verified, collateral-free bank loans** — while stopping bad loans *before* they default.

---

## Part 1: Plain-English Finance & Business Glossary (For Engineers)

If you come from a CS/engineering background, banking jargon sounds way more complicated than it actually is. Almost every finance term below is just a variable, ratio, or state machine:

### A. Lending & Banking Terms

| Term | Plain-English Meaning | Developer / Math Analogy |
| :--- | :--- | :--- |
| **CMSME** | **Cottage, Micro, Small, and Medium Enterprises** — neighborhood grocery shops (*mudir dokans*), pharmacies, tailors, women-run boutiques, light-engineering workshops, food stalls. | The target user entities in Bangladesh (~1.5M–2M+ micro-businesses). |
| **Collateral** | Physical property (usually land or a building deed) a bank holds so if you don't pay back a loan, the bank seizes and sells it. | A hardware security deposit. Small shopkeepers rent their shops and own no land, so they fail this check automatically. |
| **Collateral-Free (Unsecured) Loan** | A loan given based on **proven business cash flow** and trust rather than land deeds. Bangladesh Bank mandates this up to **`৳5 Lakh`** (`৳25 Lakh` for women entrepreneurs). | Authenticating a user via behavioral telemetry instead of a physical hardware key. |
| **Thin-File Borrower** | A person or shop with almost zero formal banking/tax paperwork (no audited balance sheet, no credit card history), even if they do brisk daily sales. | A cold-start user with no rows in the legacy SQL database, whose activity lives in external logs. |
| **Underwriting / Credit Appraisal** | The bank's process of checking *“Is this business real, can they afford the monthly payment, and how risky are they?”* before approving a loan. | Input validation + risk-scoring pipeline before granting resource access. |
| **Principal, Interest & EMI** | **Principal** = loan amount borrowed (e.g., `৳3,00,000`). **Interest** = bank's annual fee %. **EMI (Equated Monthly Installment)** = fixed monthly payment combining principal + interest (e.g., `৳27,500/month` for 12 months). | Fixed-interval cron billing job. |
| **Arrears** | Missed/overdue loan payments. If your EMI was due on the 1st and it's the 20th, you are "20 days in arrears." | Unacknowledged/overdue packet queue. |
| **NPL (Non-Performing Loan) / Classified Loan** | A loan that has gone bad because the borrower stopped paying. Under **Bangladesh Bank’s tightened rules**, once a loan is **90 days (3 months) overdue**, it officially becomes a **Classified / Non-Performing Loan (NPL)**. | A dead connection after 3 missed heartbeats (`timeout = 90d`). Bangladesh’s banking system currently has **`~34%–36%` NPLs (`Tk 6.27–6.5 trillion`)**, and CMSME NPLs exceed **`26%`**. |
| **Provisioning** | When a loan turns bad (or looks risky), Bangladesh Bank forces the bank to lock away its own profit into a "loss reserve bucket" so depositors stay safe. High NPLs freeze a bank's capital. | Mandatory memory reservation for fault tolerance — if too many processes leak, the server runs out of RAM to spawn new loans. |
| **IFRS 9 & `ECL` (`PD × LGD × EAD`)** | **IFRS 9** is the modern global accounting rule Bangladesh Bank is enforcing across banks. Instead of waiting 90 days for a loan to fail, banks must calculate **Expected Credit Loss (`ECL`)** upfront using 3 numbers:<br>• **`PD` (Probability of Default):** `0%–100%` chance the borrower defaults in 12 months.<br>• **`LGD` (Loss Given Default):** `%` of money lost if they do default (high on collateral-free loans unless guaranteed!).<br>• **`EAD` (Exposure at Default):** Remaining taka owed.<br>**Formula:** `ECL = PD × LGD × EAD`. | Expected value of failure cost:<br>If a `৳4,00,000` loan (`EAD`) has a `5%` default probability (`PD = 0.05`) and `60%` unrecovered loss (`LGD = 0.60`), then:<br>`ECL = 0.05 × 0.60 × 4,00,000 = ৳12,000`. |
| **DSCR (Debt-Service Coverage Ratio)** | `Net Monthly Business Cash Flow ÷ Monthly Loan EMI`. Tells the bank how much breathing room the shop has. If a shop nets `৳45,000/mo` after expenses and the EMI is `৳25,000/mo`, `DSCR = 1.8x` (safe! Banks usually want `DSCR ≥ 1.25x–1.5x`). | Headroom / load factor (`capacity ÷ peak_load ≥ 1.3`). |
| **CGS (Credit Guarantee Scheme)** | A **Bangladesh Bank** safety program where the central bank promises to cover a huge chunk (e.g., `70%–80%`) of a commercial bank's loss if an eligible collateral-free CMSME loan defaults — **provided** the bank submits proper appraisal paperwork. | Insurance fallback lowering `LGD` from `~90%` down to `~20%`! |
| **Bangla QR & Acquiring Bank** | **Bangla QR** is Bangladesh Bank’s universal QR payment standard (*"One Nation, One QR"* — customers scan one sticker at a shop using bKash, Nagad, Pubali *PI Banking*, Citytouch, etc.). The **Acquiring Bank** (e.g., **Pubali Bank**) is the bank that issued that QR code to the shopkeeper and settles the money into the shopkeeper's account. | Verified server-side webhook logs (unlike self-typed cash entries, the bank *knows* QR payments are real!). |
| **Challan & Halkhata / Baki** | **Challan** = wholesale supplier delivery receipt/invoice when a shop restocks goods. **Baki / Halkhata** = informal store credit notebooks where regulars buy today and pay later. | `Challan` = verified input cost / inventory log; `Baki` = accounts receivable. |
| **Wash-Trading / Circular Transfers** | A common fraud trick where a shopkeeper asks 3 friends to send `৳50,000` back and forth (`A → B → C → A`) via bKash/QR every day to fake "high monthly sales" before applying for an AI loan. | Sybil attack / graph cycle spoofing metric volume. |
| **Early Warning System (EWS)** | Software that spots subtle signs of business trouble (e.g., 14-day drop in QR sales, skipped supplier restock, late electricity bill) **30–45 days *before* the borrower misses an EMI**. | Predictive anomaly alerting (`Prometheus/Datadog` alerting on latency spikes *before* the server crashes). |
| **Daily QR Micro-Sweep** | Instead of demanding `৳25,000` all at once on the 30th of the month (which causes defaults if that week was slow), the bank automatically skims a tiny percentage (e.g., `4%–6%`) off each day's incoming Bangla QR settlements. Slow day = tiny deduction; busy day = faster payoff. | Adaptive rate-limiting / streaming pay-as-you-go deduction instead of batch billing. |

---

### B. Startup & Pitch Rubric Terms (Used in Round 1 & Demo Day)

| Term | Plain-English Meaning | How Judges Score It |
| :--- | :--- | :--- |
| **B2B vs. B2B2C** | **B2B (Business-to-Business):** Selling software to companies (banks/MFIs) rather than individual consumers. **B2B2C:** Banks pay LoanScout (`B2B`) to deploy a tool that also serves their end-merchants (`C`) for free. | Judges love **B2B / B2B2C** in Bangladesh because banks have budget, whereas poor shopkeepers hate paying monthly app subscriptions. |
| **Lean Canvas** | A single-page 9-box startup blueprint (Problem, Customer Segments, Unique Value Proposition, Solution, Channels, Revenue Streams, Cost Structure, Key Metrics, Unfair Advantage). | Required in Round 1's **≤7-slide PDF** (`20%` Business Model rubric). |
| **TAM / SAM / SOM** | **TAM (Total Addressable Market):** Everyone in BD we could ever serve.<br>**SAM (Serviceable Available Market):** The slice reachable with our current model (e.g., digitally active CMSMEs).<br>**SOM (Serviceable Obtainable Market):** Realistic market share we capture in Years 1–2 (e.g., 2–3 partner banks & 50,000 merchants). | Directly required for Round 1's **`25%` Market Research** score. |
| **Unit Economics (`CAC` vs `LTV`)** | *“Do we make more profit on 1 customer than it costs to win and run that customer?”*<br>• **`CAC` (Customer Acquisition Cost):** Cost to sign 1 bank or onboard 1 merchant.<br>• **`LTV` (Lifetime Value):** Total gross profit earned from that customer over 2–3 years.<br>Healthy SaaS wants **`LTV ÷ CAC ≥ 3x`**. | Proves **"Sustainable Business Model"** (`20%` R1 / `30%` R4). |

---

## Part 2: The Problem in Full Detail (Bangladesh 2026 Reality)

### 2.1 Meet the Two People Trapped by This Problem

1. **Salma Begum (Micro-Merchant / Woman Entrepreneur in Merul Badda):**
   - Runs a busy neighborhood pharmacy-cum-general store for 4 years. Accepts **Bangla QR** and bKash daily (`~৳3.5 Lakh/month` turnover), pays her DESCO electricity bill on time every month, and buys stock weekly from Square/ACI/PRAN distributors (keeping paper *challans* on a spike hook).
   - Needs **`৳6 Lakh` working capital** before Ramadan to bulk-buy fast-moving stock at a `7%` wholesale discount.
   - Walks into a commercial bank branch: Under Bangladesh Bank’s **CMSME Master Circular (`SMESPD Circular No. 01`)**, women entrepreneurs are legally eligible for **up to `৳25 Lakh` collateral-free** (and general CMSMEs up to `৳5 Lakh`) within **`10 working days`**.
   - **What actually happens:** She has no land deed, no audited financial statement, and her sales are split across QR, MFS, and cash. The branch officer tells her to bring two government-officer guarantors and 3 years of audited tax files. Rejected, she borrows from a local *mahajan* at **`36%–48%` annualized interest**, eating all her profit.

2. **Tanvir Ahmed (SME Relationship Officer at a Commercial Bank — e.g., Pubali Bank PLC):**
   - Has headquarters targets to disburse **`PBL Subarna`** (working capital) and **`PBL Karma Uddog`** (women SME) loans.
   - **Why he is terrified to approve Salma:**
     - Across Bangladesh, **CMSME default rates jumped past `26%` (`Tk 77,500+ crore`)** while overall banking NPLs hit **`~34%–36%`**.
     - Sending an officer in person to audit Salma's shop for 3 days costs **`৳3,500–৳5,000`** in staff time — unprofitable on a `৳4 Lakh` loan — and manual checks still get fooled by fraudsters who circulate fake MFS transfers.
     - Worse, under Bangladesh Bank's **90-day NPL cliff + IFRS 9 Expected Credit Loss (`ECL`)** rules, once Tanvir disburses the loan, **he has zero visibility into Salma’s shop for the next 90 days**. If road construction blocks her street or a family emergency hits in Month 4, the bank finds out only *after* she has missed 3 EMIs and become a permanent classified default!

### 2.2 Why Current Alternatives Fail in Bangladesh

| Existing Option | Why It Fails |
| :--- | :--- |
| **Traditional Bank Branch Appraisal** | Demands land collateral or 3+ weeks of manual paperwork; blind for 90 days after disbursement. |
| **Traditional NGO Microcredit (MFIs)** | Rigid weekly physical *kisti* starting week 1, small loan caps initially, high `24%+` effective interest, heavy field-officer admin cost. |
| **Digital Bookkeeping Apps (*TallyKhata*, etc.)** | Merchants manually type whatever numbers they want (*self-reported = unverified = easy to fake*), so bank risk committees refuse to trust them for `৳5L–৳25L` IFRS-9 loans. |
| **Informal *Mahajans* / *Dadon*** | Instant cash, zero paperwork — **predatory `36%–60%+` interest** that traps small businesses in debt. |

---

## Part 3: LoanScout Solution & Technical Architecture

### 3.1 System Overview Diagram

```mermaid
flowchart LR
    subgraph Merchant["1. LoanScout Passport (SME Bangla PWA)"]
        QR["Bangla QR & MFS Statements"]
        CH["Wholesale Challan Photos"]
        UT["DESCO/DPDC/Titas Utility Logs"]
    end

    subgraph Core["2. LoanScout AI Risk & EWS Core"]
        OCR["Engine A: Bangla/English Layout OCR\n(Challan + Utility + Statement Parser)"]
        FRD["Engine B: Wash-Trade & Anomaly Guard\n(Graph Cycle + Inflow-vs-Restock Check)"]
        ML["Engine C: IFRS-9 Risk & Survival ML\n(LightGBM PD/ECL + Cox Hazard + SHAP)"]
        EWS["Engine D: 30-Day Pre-Arrears EWS\n(CUSUM Velocity Alert + QR Micro-Sweep)"]
    end

    subgraph Bank["3. LoanScout Bank & MFI Terminal"]
        UW["15-Min Appraisal & SHAP Dossier"]
        CGS["Auto-Filled BB Credit Guarantee (CGS) Pack"]
        MON["Live Portfolio Radar & 1-Click Restructuring"]
    end

    QR --> OCR
    CH --> OCR
    UT --> OCR
    OCR --> FRD --> ML
    ML --> UW & CGS
    QR --> EWS --> MON
```

---

### 3.2 The Four Core AI & Algorithmic Engines (Zero "ChatGPT Wrapper" Risk)

Remember Rulebook Section 6.3 (`15% AI Integration`) and Section 7.2 (*"No Basic AI Wrappers"*). **LoanScout** runs **four concrete ML/algorithmic pipelines** that **ML Bangladesh** and bank judges will respect immediately:

#### Engine A — Multimodal Bangla/English Document Vision & Verification
- **Input:** Phone photos/PDFs of wholesale distributor *challans* (PRAN, Square, ACI, local wholesalers), utility bills (DESCO, DPDC, NESCO, Titas), Trade License, and MFS/bank e-statements.
- **How It Works:** Image deskewing/denoising (`OpenCV`) → Bangla + English OCR & layout table extraction → deterministic arithmetic cross-check (`sum(qty × unit_price) == invoice_total`, valid BIN/meter format, timestamp continuity).
- **Why It Matters:** Converts messy physical shop hooks of paper *challans* into structured **Cost of Goods Sold (COGS)** time-series data.

#### Engine B — Graph & Statistical Fraud / Wash-Trade Detector
- **The Threat:** Fraudsters game digital-lending apps by cycling money between 3–4 accomplice wallets (`Wallet A → B → C → Merchant → A`) to inflate turnover.
- **How It Works:**
  1. **Directed Transaction Graph Analysis:** Computes counterparty entropy (a real neighborhood shop has *dozens of distinct small buyers* with Pareto ticket sizes; a wash-trader has *3–5 repeating counterparties* with round numbers). Detects strongly connected components / short-window cycles.
  2. **Triangulation Check (Physical Reality Constraint):** Checks statistical coherence across three independent signals:
     $$\text{Verified QR/MFS Sales} \;\leftrightarrow\; \text{OCR Supplier Restock Challans} \;\leftrightarrow\; \text{Shop Electricity kWh}$$
     *(You cannot double grocery sales for 3 months while buying zero wholesale stock and using zero fridge electricity!)*
  3. Outputs a **`0–100 Authenticity Score`** and flags suspicious transactions in red for the loan officer.

#### Engine C — Calibrated IFRS-9 Credit Scoring & Survival Model (`PD`, `ECL`, `DSCR` + `SHAP`)
- **Engineered Features (~25 tabular cash-flow & stability features):**
  - `net_monthly_cashflow_median` & `cashflow_volatility_cv` (coefficient of variation across weeks)
  - `implied_gross_margin` (`1 - restock_challan_total / total_verified_sales`)
  - `unique_payer_count_30d` & `repeat_customer_retention_rate`
  - `utility_on_time_streak_months` (strongest proxy for repayment discipline!)
  - `active_operating_days_ratio` (e.g., open `28/30` days)
  - `existing_debt_obligations` (CIB / disclosed MFI installments)
- **Models:**
  1. **Calibrated `LightGBM` / `XGBoost` Classifier + Isotonic Calibration:** Outputs true calibrated **12-month Probability of Default (`PD`)** (so `PD = 0.042` genuinely means `4.2%` risk, directly usable in Bangladesh Bank's **IFRS 9 `ECL = PD × LGD × EAD`** formula!).
  2. **Safe Loan Limit Optimizer:** Computes maximum safe `EMI` keeping `DSCR ≥ 1.35x` even in a `20th-percentile` slow sales month, then solves backwards for the **Recommended Loan Ceiling** (e.g., *"Requested `৳5,00,000` → Safe Approved Limit: `৳4,20,000` over 18 months"*).
  3. **`SHAP` (SHapley Additive exPlanations):** Generates human-readable audit reasons required by bank credit committees:
     - `+18 pts`: 14 consecutive months of on-time DESCO utility payments
     - `+15 pts`: 142 unique Bangla-QR payers/month with low volatility (`CV = 0.14`)
     - `-9 pts`: Wholesale restock gap of 11 days in October
- **Bonus Automation:** 1-click PDF export of the **Bangladesh Bank Credit Guarantee Scheme (CGS)** eligibility summary (highlighting women-entrepreneur `৳25L` priority tier when applicable!).

#### Engine D — 30-Day Pre-Arrears Early Warning System (EWS) & Dynamic QR Micro-Sweep
- **How It Prevents Defaults *After* Disbursement:**
  1. **CUSUM / Rolling Z-Score Velocity Monitor:** Every night, compares each active borrower's trailing `7-day` and `14-day` QR inflow & restock cadence against their seasonal baseline *and* against same-neighborhood peers (distinguishing *"whole Badda market was closed 2 days for rain/hartal"* vs. *"this specific shop is in trouble"*!).
  2. **3-Tier Traffic-Light EWS (`30–45 Days` Before 90-Day NPL Cliff):**
     - `GREEN`: Normal cash flow → standard monthly EMI or base daily sweep.
     - `AMBER` *(Early Dip: -25% velocity for 10 days)*: Sends automated Bangla check-in + offers **Dynamic Daily Bangla-QR Micro-Sweep** (e.g., auto-deducting `4.5%` of each day's incoming QR settlements instead of a lump-sum month-end EMI).
     - `RED` *(Severe Shock: -50% velocity / missed restock)*: Alerts the branch officer **weeks before 90-day NPL classification** with a 1-click **Pre-Approved 30-Day Grace / Tenure Extension** option so a temporary shock doesn't destroy a good business or create a bank NPL.

---

### 3.3 Concrete Tech Stack & Dataset Plan (For the Dec 11–20 Build Window)

- **Frontend:** `Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Recharts` (fast, bilingual English/Bangla toggle, mobile-responsive PWA for **LoanScout Passport** + dense analytical cockpit for **LoanScout Bank Terminal**).
- **Backend & API:** `FastAPI (Python)` (ideal for running `LightGBM`, `lifelines` survival analysis, `shap`, `NetworkX` graph fraud checks, and OCR pipelines cleanly in one service) + `PostgreSQL` (Neon / Supabase).
- **OCR & Vision:** `OpenCV` preprocessing + `Tesseract (ben+eng)` / `EasyOCR` / structured vision extraction with deterministic checksum validation rules.
- **Training & Demo Data Strategy (Important for Judge Credibility!):**
  - Public SME credit risk benchmarks (e.g., SBA / UCI / Kaggle SME cash-flow default datasets) **re-parameterized to Bangladeshi CMSME distributions** (Bangla QR ticket sizes `৳50–৳2,500`, weekly wholesale *challan* cycles, Eid/Ramadan seasonality spikes, and Bangladesh Bank's `~26%` baseline CMSME distress rate), plus **15–20 real photographed sample Bangla *challans* & utility bills** we collect from consenting neighborhood shops!

---

## Part 4: Sustainable Business Model, Unit Economics & UN SDG Alignment

### 4.1 Who Pays & Pricing (`B2B2C` Model)
- **Shopkeepers / Women Entrepreneurs (`C`):** **৳0 (100% Free)** — zero adoption friction! They get free digital *challan* bookkeeping, margin analytics, and their **LoanScout Passport**.
- **Commercial Banks, NBFIs & MFIs (`B` — e.g., Pubali Bank PLC, BRAC Bank, Prime Bank, IDLC):**
  1. **Underwriting API / Dossier Fee:** **`৳350` per loan application appraised** *(saves the bank `৳3,500–৳5,000` in manual branch field-visit overhead = **10x instant cost savings**)*.
  2. **Portfolio EWS Monitoring SaaS:** **`৳50 / active borrower / month`** *(saving just **1 single `৳5 Lakh` loan** from turning into an NPL saves the bank enough capital to pay for **833 monitored borrowers for a full year**!)*.
  3. **CGS / Disbursal Success Fee:** **`0.5%` origination fee** on approved collateral-free loans routed via external merchants (`৳2,000` on a `৳4 Lakh` loan).

### 4.2 Market Sizing in Bangladesh (`TAM / SAM / SOM`)
- **TAM (Total Addressable Market):** ~7.8M+ cottage/micro/small economic units in Bangladesh (`~৳4,500+ Crore/yr` credit-tech & appraisal value pool).
- **SAM (Serviceable Available Market):** ~1.8M urban & peri-urban retail/service CMSMEs already accepting MFS or **Bangla QR** (`~৳1,300 Crore/yr` across 61 scheduled banks & top MFIs).
- **SOM (Year 1–2 Obtainable Target):** Partnering with **3 commercial banks** (starting with **Pubali Bank’s** *Bangla QR + PBL Subarna / Karma Uddog* portfolio) + **2 MFIs** covering **50,000 active CMSME borrowers** + **120,000 appraisals/yr**:
  - Appraisal Revenue: `120,000 × ৳350 = ৳4.20 Crore`
  - EWS Monitoring Revenue: `50,000 × ৳50 × 12 = ৳3.00 Crore`
  - Origination Fees: `~৳2.50 Crore`
  - **Year 2 ARR Target:** **`~৳9.7 Crore/yr` (`>78%` software gross margin)**.

### 4.3 Verified UN SDG Alignment (`10%` Round 1 + `10%` Demo Day)
- **Primary Target — UN SDG `8.3`:** *"Encourage the formalization and growth of micro-, small- and medium-sized enterprises, including through access to financial services"* (**Official UN Indicator `8.3.1`**).
- **Secondary Target — UN SDG `8.10`:** *"Strengthen the capacity of domestic financial institutions to encourage and expand access to banking, insurance and financial services for all"* (**Official UN Indicator `8.10.2`**).
- **Live Auditable SDG Metrics Displayed in LoanScout:**
  1. `# of first-time thin-file & women-led CMSMEs formalized into bank credit` (`8.3.1`)
  2. `Total collateral-free working capital unlocked in BDT` (`8.10.2`)
  3. `Estimated predatory mahajan interest saved by borrowers (৳)`
  4. `% reduction in 90-day NPL transitions via early micro-sweep interventions`

---

## Part 5: ALL Competition Works Needed (Complete Action Checklist)

> [!CAUTION]
> **DISQUALIFICATION GUARDRAIL (Rulebook Section 3.2 & 5.3):**
> - Public GitHub repo MUST be created **on or after Nov 25, 2026**.
> - **ZERO backend code, database schemas, API calls, or AI/ML scripts may exist in the repository before December 11, 2026 at 12:00 PM!**
> - Between now and **Dec 5**, we ONLY build and deploy a **static frontend UI prototype** (using hardcoded realistic mock JSON scenarios in the frontend) + documentation!

---

### Phase 1: Round 1 Execution Plan (Due Dec 4 & Dec 5, 2026)

#### Work 1 — Ground Market Validation [`25%` of Round 1 Score!]
Most student teams guess market numbers from Google. Spending **3 hours in Merul Badda / Rampura** collecting real data ensures Slide 2 crushes 95% of teams:
- **20–25 Local Shopkeeper Quick Survey (5 mins each):**
  1. Do you accept **Bangla QR** or bKash/Nagad Merchant? Roughly what `%` of sales?
  2. Have you ever needed `৳2L–৳10L` to restock inventory? Did you apply to a bank?
  3. Why didn't you get a bank loan? *(Collateral? Paperwork? Guarantor? Delay?)*
  4. Do you keep wholesale supplier *challans* and utility bills?
  5. If daily `3%–5%` auto-deduction from QR sales replaced a big month-end EMI + zero land collateral, would you use it?
- **2 Bank SME Officer / Branch Manager Chats (15 mins — e.g., Pubali Bank / BRAC Bank Badda branch):**
  1. What stops you from approving more `৳5L` collateral-free / CGS loans under Bangladesh Bank's 10-day rule?
  2. How early do you currently find out a CMSME borrower's shop sales are dropping? *(Spoiler: usually after 1–3 missed EMIs!)*

#### Work 2 — Official Portal Registration (Due **Dec 4, 2026** — Free)
On `aethermind.bracucc.org/register`:
- **Step 01:** Team Name, Track = `Microfinance and Financial Inclusion (Fintech)`, Project Title = `LoanScout — Verified Cash-Flow SME Lending & 30-Day Default Shield`, Target UN SDG = `SDG 8 — Target 8.3 & Target 8.10`, Leader Portal Password.
- **Step 02:** All 2–4 undergrad members' Full Names, Universities, Departments (≥1 STEM), Student IDs, Emails, Phone Numbers. *(Remember: roster locks permanently on Dec 9!)*

#### Work 3 — Public GitHub Repo + Deployed Static Frontend Prototype (Due **Dec 5, 2026**)
- Create a fresh **public GitHub repo** (`loanscout`) with an `MIT` license and clean `README.md`.
- Build a **high-polish, interactive static Next.js frontend** deployed on **Vercel** (`100%` frontend-only mock state — zero backend/DB/AI imports!) showcasing **3 interactive demo scenarios** judges can click through in 60 seconds:
  1. **LoanScout Passport (SME Bangla/English toggle):** Salma's Pharmacy & General Store — live Loan-Readiness Passport (`৳6.2L` eligible under Women CGS tier), uploaded *challan* gallery, and QR cash-flow chart.
  2. **LoanScout Underwriter View:** Side-by-side comparison — **Applicant A (Salma: Approved `৳6.2L`, `PD = 2.8%`, `DSCR = 1.72x`, green SHAP bars + 1-click CGS PDF preview)** vs. **Applicant B (Fraud Alert: Circular 3-wallet wash-trading graph flagged in red! `Authenticity = 19/100`)**.
  3. **LoanScout EWS Radar View:** 48 monitored borrowers → **1 Amber Alert** (*Rafiq Hardware: 14-day QR sales down `-34%` after local road digging — `38 days` before EMI bounce → 1-click switch to `4%` Daily QR Micro-Sweep!*).

#### Work 4 — 7-Slide Lean Canvas / Pitch Deck PDF on Google Drive (Due **Dec 5, 2026**)
Set permission to **"Anyone with the link can view"**. Strict **7-slide maximum**, mapped 1-to-1 to the Round 1 rubric:
- **Slide 1 — LoanScout & The SME Lending Paradox (`30%` Problem):** *"Spot Good Borrowers. Stop Bad Loans."* Bangladesh Bank mandates `৳5L–৳25L` collateral-free loans in 10 days, yet `>26%` CMSME defaults + 90-day post-loan blindness froze lending.
- **Slide 2 — Ground Market Validation & Target Persona (`25%` Market Research):** Our primary survey findings from `N = 25` Dhaka merchants + bank officer quotes + `TAM / SAM / SOM`.
- **Slide 3 — LoanScout Walkthrough & Dual-Portal UX (`30%` Fit + `15%` Mockup):** Visual flow from LoanScout Passport → Fraud Check → 15-Min IFRS-9 Approval → 30-Day Pre-Arrears EWS & QR Micro-Sweep.
- **Slide 4 — Technical & AI Architecture (`15%` Feasibility):** The 4 non-wrapper engines (`Challan OCR`, `Graph Wash-Trade Filter`, `Calibrated LightGBM + SHAP PD/ECL`, `CUSUM EWS`) + realistic 10-day sprint roadmap.
- **Slide 5 — Lean Canvas & B2B2C Unit Economics (`20%` Business Model):** `৳350/appraisal` + `৳50/mo EWS` + `0.5% CGS origination`, `10x` cheaper than manual appraisal, `~৳9.7 Cr` Year-2 SOM ARR.
- **Slide 6 — UN SDG Target `8.3` & `8.10` Impact Proof (`10%` SDG):** Official indicators `8.3.1` & `8.10.2` + measurable KPI targets (women SMEs funded, NPLs prevented, *mahajan* interest saved).
- **Slide 7 — Go-To-Market & Team Execution:** Phase 1 pilot blueprint for **Pubali Bank PLC (`PI Banking + Bangla QR + PBL Subarna/Karma Uddog`)** + team roles & live prototype QR/link.

#### Work 5 — 3-Minute YouTube Video Pitch (Due **Dec 5, 2026**)
Public or Unlisted YouTube link following **Rulebook Section 3.3’s exact timestamp table**:
- **`0:00 – 0:30` (Introduction):** Team & **LoanScout** intro (*"Spot Good Borrowers. Stop Bad Loans."*) + Salma vs. Bank Officer story + the `>26%` CMSME default / collateral-free deadlock.
- **`0:30 – 2:25` (How It Works & Tech):** Screen-recorded walkthrough of our deployed **LoanScout** Vercel prototype + clean motion diagram of the 4 AI engines (`Challan OCR` → `Graph Wash-Trade Catch` → `IFRS-9 SHAP Score` → `30-Day Pre-Default QR Micro-Sweep`).
- **`2:25 – 2:45` (UN SDG Alignment):** Exact mapping to **UN SDG Target `8.3` (`8.3.1`) & Target `8.10` (`8.10.2`)** and how LoanScout’s dashboard quantifies impact.
- **`2:45 – 3:00` (Future Plan):** B2B rollout starting with acquiring banks’ existing **Bangla QR** merchant bases (`৳9.7 Cr` SOM path).

---

### Phase 2: Spot Lock — Dec 9 (12:00 PM) to Dec 11 (11:59 AM)
- Remember: Top 50 are announced Dec 9, **but only the FIRST 40 teams to submit valid bKash/Bank payment (`1,500 / 2,000 / 2,500 BDT`) get in!** Be ready at **12:00 PM sharp on Dec 9** to pay and upload the TrxID + receipt screenshot.

---

### Phase 3: 10-Day Engineering Sprint — Dec 11 (12:00 PM) to Dec 20 (11:59 PM)
- **Strict Rules:** Push commits on **at least 8 of the 10 days**, and **every coding teammate must commit from their own GitHub account**. Document all AI tools, APIs, datasets, and open-source packages in `README.md`.
- **Build Sequence:**
  - *Days 1–2 (Dec 11–12):* FastAPI + Postgres schema, ingest calibrated BD-parameterized SME cash-flow dataset, wire real auth & multi-role state.
  - *Days 3–4 (Dec 13–14):* Build **Engine A** (live Bangla/English *challan* & utility OCR upload) + **Engine B** (`NetworkX` circular wash-trade detector + inflow/restock/kWh triangulation).
  - *Days 5–6 (Dec 15–16):* Train & calibrate **Engine C** (`LightGBM` `PD/ECL` + `DSCR` safe-limit solver + live `SHAP` waterfall explanations + auto-generated Bangladesh Bank CGS PDF report).
  - *Days 7–8 (Dec 17–18):* Build **Engine D** (rolling CUSUM velocity EWS + interactive "Simulate Cash-Flow Shock" & dynamic Bangla-QR Micro-Sweep simulator).
  - *Days 9–10 (Dec 19–20):* End-to-end reliability testing, latency polish (`<2s` scoring), offline backup data seeding for venue Wi-Fi safety, `README.md` compliance check, and live demo rehearsals.

---

### Phase 4: Grand Demo Day Choreography — Dec 21, 2026 (@ BRACU Merul Badda)
- **Morning (`10:00 AM – 12:30 PM`):** Workstation setup, test live URL + local hot-standby, UI polish.
- **Code Freeze (`02:00 PM SHARP`):** Zero git commits after 2:00 PM!
- **Our Exact 20-Minute Panel Slot:**
  - **`8 Minutes` — Live Product Demo (`35%` Working Product + `15%` AI):**
    1. Hold up a real printed Bangla wholesale *challan* on stage → snap/upload live into **LoanScout** → show OCR line-item extraction + triangulation pass (`2 min`).
    2. Run live appraisal on **Applicant 1 (Wash-Trade Fraudster)** → watch the transaction graph highlight the 3-wallet circular loop in red & auto-reject (`1.5 min`).
    3. Run live appraisal on **Applicant 2 (Salma, Woman SME)** → show instant `PD = 2.8%`, `ECL`, `DSCR = 1.7x`, `SHAP` explainability, and generate the printable **Bangladesh Bank CGS Form PDF** live (`2.5 min`).
    4. Trigger a live **14-day sales shock** on an active borrower → watch **LoanScout’s 30-Day Pre-Arrears EWS** fire an Amber alert and switch repayment to a `4.5%` Daily QR Micro-Sweep, preventing a 90-day NPL (`2 min`).
  - **`5 Minutes` — Business Model & Market Pitch (`30%` Business + `10%` SDG + `10%` Presentation):** Crisp unit economics (`৳350` appraisal vs `৳4,000` manual visit; 1 saved NPL pays for 800+ monitored accounts), Dhaka merchant validation stats, **Pubali Bank `PI + Bangla QR`** rollout fit, and UN SDG `8.3 / 8.10` metrics.
  - **`5 Minutes` — Judge Q&A Defense Cheat-Sheet:**
    - *Q: "What if a merchant takes 70% cash and only 30% Bangla QR?"* → **A:** That's why Engine B triangulates **OCR'd wholesale *challans* (total goods bought)** + **electricity kWh** against QR sales! Wholesale *challans* reveal true inventory volume even when retail sales are mixed cash/QR, and our daily micro-sweep only needs QR volume ≥ `1.5x` the monthly EMI to collect safely!
    - *Q: "Why wouldn't banks build this in-house?"* → **A:** Legacy core banking systems (`Temenos / Infosys Finacle`) aren't built for Bangla paper-*challan* vision, cross-MFS wash-trade graphs, or dynamic daily QR micro-sweeps — banks globally buy specialized plug-in risk APIs rather than rebuilding core banking.
    - *Q: "Is alternative credit scoring allowed by Bangladesh Bank?"* → **A:** Yes — Bangladesh Bank's `SMESPD Master Circular` explicitly encourages cash-flow-based appraisal for collateral-free loans up to `৳5L` (`৳25L` for women), and our `PD/ECL` + `SHAP` dossier gives bank auditors *more* documented IFRS-9 compliance than a subjective branch visit!
