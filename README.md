# TariffGuard — Industrial Power Factor Penalty & Load Audit Management System

Full-stack web application for auditing industrial reactive power demand, sizing capacitor banks (kVAR), estimating utility power factor penalties, and tracking inductive equipment loads.

## Tech Stack
- **Backend:** Java, Spring Boot (Spring Web, Spring Data JPA)
- **Database:** MySQL (`tariffguard_db`)
- **Frontend:** React (Vite)

## Core Engineering Formulas
- **Required Capacitor Bank (kVAR):**
  $$Q_c = P \times (\tan(\cos^{-1}(\text{PF}_{\text{measured}})) - \tan(\cos^{-1}(\text{PF}_{\text{target}})))$$
- **Monthly Penalty & Savings Projection:** Evaluates reactive surcharge exposure when measured power factor falls below the utility threshold (0.90) across monthly operating hours.

## Local Setup

### 1. Database
Run `database/schema.sql` in MySQL Workbench to initialize `tariffguard_db`.

### 2. Backend (`localhost:8080`)
```powershell
cd backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
.\mvnw.cmd clean spring-boot:run