# ⚡ TariffGuard — Industrial Power Factor Penalty & Load Audit Management System

Full-stack web application for auditing industrial reactive power demand, sizing capacitor banks (kVAR), estimating utility power factor penalties, and tracking inductive equipment loads.

## Live Deployment
- **Frontend (Vercel):** https://tariff-guard-two.vercel.app
- **Backend REST API (Render):** https://tariffguard-backend.onrender.com/api/audits
- **GitHub Repository:** https://github.com/KaushalSakthivel/TariffGuard
- **Project Walkthrough Video:** https://github.com/KaushalSakthivel/TariffGuard/blob/main/TariffGuard_Demo.mp4

*(Note: The backend is deployed on Render's free tier; please allow ~45 seconds on initial login if the server is waking from idle.)*

## Key Features
1. **Role-Based Audit Workspace:** Engineer and auditor login (`Plant Energy Auditor`, `Chief Electrical Engineer`, `Substation Compliance Officer`) with Facility / HT Service ID tracking and server-side IST activity logging.
2. **Live Audit & Capacitor Sizing Calculator:**
   - Computes required reactive power compensation ($Q_c$) from measured vs. target power factor.
   - Evaluates monthly billing cycles against the mandatory **0.90 Power Factor** utility threshold (TANGEDCO slab logic) and projects monthly penalty exposure and savings in INR (₹).
3. **Interactive Power Factor & Financial Analytics:** Visualizes measured vs. target power factor and penalty exposure vs. projected savings across billing cycles.
4. **Facility & Equipment Registry:** Registers inductive plant equipment (motors, compressors, transformers), zones, rated power (kW), operating hours, and baseline PF while summing total connected plant load.
5. **Historical Billing & Compliance Ledger:** Flags non-compliant cycles (`< 0.90 PF`) with penalty alerts and supports one-click **CSV Compliance Export**.

## Tech Stack
- **Backend:** Java, Spring Boot (Spring Web, Spring Data JPA), Maven, Docker (Hosted on Render)
- **Database:** MySQL (`tariffguard_db` / Aiven Cloud MySQL)
- **Frontend:** React, Vite (Hosted on Vercel)

## Core Engineering Formulas
- **Required Capacitor Bank (kVAR):**
  $$Q_c = P \times (\tan(\cos^{-1}(\text{PF}_{\text{measured}})) - \tan(\cos^{-1}(\text{PF}_{\text{target}})))$$
- **Monthly Penalty & Savings Projection:** Evaluates reactive surcharge exposure when measured power factor falls below the utility threshold (0.90) across monthly operating hours.

## Local Setup

### 1. Database
Run `database/schema.sql` in MySQL Workbench to initialize `tariffguard_db`.

### 2. Backend (`localhost:8080`)
    cd backend
    $env:DB_USERNAME="root"
    $env:DB_PASSWORD="your_mysql_password"
    .\mvnw.cmd clean spring-boot:run

### 3. Frontend (`localhost:5173`)
    cd frontend
    npm install
    npm run dev

## Author
**Kaushal Sakthivel**  
B.E. Electrical and Electronics Engineering — V.S.B. Engineering College, Karur