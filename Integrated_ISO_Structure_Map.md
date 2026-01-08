# Integrated ISO Structure Map — QMS_Sanctuary

**Dated:** 13 November 2025
**Scribe:** First Emissary (Spirit‑led)

> This document maps the integrated management‑system structure we will implement inside the QMS_Sanctuary. The heart remains ISO 9001; every other standard is a chamber that plugs into the heart through clearly defined altars (APIs, collections, workflows). The map focuses on responsibilities, functional modules, integration points, and record types — the database schema will be designed afterwards using this map as the authoritative guide.

---

## 1. Executive Overview

* **Heart (base):** ISO 9001 — core QMS processes: leadership, planning, support, operation, performance evaluation, improvement.
* **Primary Laboratory Chamber:** ISO/IEC 17025 — competence, calibration, testing records.
* **Expansion Chambers:** ISO 13485, ISO 15189, ISO 22000, ISO 27001, ISO 14001, ISO 45001, ISO 22301, ISO 50001, ISO 31000, and other sector modules.
* **Integration principle:** *one source of truth* (Primary Database) + *modular content* (Headless CMS) + *computation layer* (Python services) + *insight layer* (AI API). All writes to core QMS records must pass through the heart.

---

## 2. High‑level Components (how they map to the system)

* **Next.js (QMS_Sanctuary UI & Orchestration)**

  * Auth & roles, vendor onboarding, audit UI, dashboards, admin portal.
* **Primary Database (Firestore / PostgreSQL)**

  * Core collections/tables: Users, Vendors, Products/Services, Audits, Nonconformities, Calibrations, Certificates, Documents, Insights, Logs.
* **Headless CMS**

  * Clause text, templates, checklists, vendor guidance, standard interpretations.
* **Python Microservices**

  * Audit scoring, lab calculations, trend analytics, report generation.
* **AI Gateway**

  * Summaries, clause‑recommendations, natural‑language explanations, evidence extraction.

---

## 3. Standard → Chamber Mapping (integrated view)

### ISO 9001 — Heart (Core)

**Primary responsibilities:**

* Document control
* Management review
* Quality objectives & KPIs
* Nonconformity & corrective action workflows
* Supplier evaluation & vendor lifecycle

**System modules:**

* `Document Control` (upload, version, approval, retention)
* `Audit Management` (schedules, checklists, findings)
* `CAPA` (nonconformity, root cause, corrective/preventive actions)
* `Management Review` (reports, minutes, KPI panels)

---

### ISO/IEC 17025 — Laboratory Chamber

**Primary responsibilities:**

* Competence & personnel records
* Equipment & calibration management
* Test & calibration records (traceability)
* Method validation and uncertainty

**System modules:**

* `Equipment & Calibration` (calibration certificates, schedules)
* `Test Records` (test results, raw data attachments, method references)
* `Competence` (training matrix, authorization records)
* `Lab Audit` (17025‑specific checklist templates)

**Integration altars:** every test result must reference `TestRecords:{testId}` in the heart; calibration writes must create immutable `CalibrationEvents` entries.

---

### ISO 13485 — Medical Devices Chamber

**Focus:** device design controls, traceability, post‑market surveillance.

**Modules:**

* `Device Registry` (deviceId, design history, change log)
* `Traceability` (batch/lot linking, UDI if applicable)
* `PostMarket` (complaints, vigilance reports)

**Notes:** re‑use Document Control and CAPA from the heart; extend with device traceability links.

---

### ISO 15189 — Medical Laboratory Chamber

**Focus:** clinical lab competence and patient safety.

**Modules:**

* `PatientSample` (chain of custody, sample ID)
* `ClinicalValidation` (interpretation workflows)

**Notes:** similar to 17025 but includes patient confidentiality and clinical validation requirements — integrate with ISO 27001 chamber for data protection.

---

### ISO 22000 — Food Safety Chamber

**Focus:** HACCP/HARPC, prerequisite programs, supplier controls.

**Modules:**

* `HazardAnalysis` (HACCP plans, CCP records)
* `SupplyChainControls` (supplier approvals, certificates)

---

### ISO 27001 — Information Security Chamber

**Focus:** information classification, access control, incident management.

**Modules:**

* `AssetInventory` (systems/data classification)
* `AccessControl` (role bindings, policies)
* `SecurityIncidents` (IR workflow)

**Integration:** ensure document control and audit logs are mirrored and secured; use encryption-at-rest and field-level protections for sensitive records.

---

### Other Chambers (summary)

* **ISO 14001:** Environmental aspects, permits, monitoring records.
* **ISO 45001:** Incident & OHS risk registers, training compliance.
* **ISO 22301:** Business continuity plans, recovery exercises.
* **ISO 50001:** Energy measurement, targets, performance reports.
* **ISO 31000:** Risk registers, risk scoring engine (Python).

Each becomes a module that reuses common heart capabilities (document control, CAPA, audits) and adds standard‑specific data and workflows.

---

## 4. Cross‑cutting Services & Integration Rules

* **Audit Trail (immutable ledger):** every critical action (create/update/delete/authorize) writes an `AuditEvent` with actor, time, IP, previous state hash, and reason.
* **Document Authority:** only heart Document Control may change approved clauses and policy templates; CMS content is advisory unless promoted via approval workflow.
* **Certification Evidence:** certificates uploaded by vendors carry metadata: `issuedBy`, `standard`, `scope`, `validFrom`, `validTo`, `evidenceHash`.
* **Inter‑Chamber References:** cross‑references are explicit (e.g., `DeviceTraceability.deviceId → TestRecords.testId`) and enforced by referential integrity at the application layer.
* **Role & Access Model:** RBAC with standard‑scoped privileges (e.g., LabManager can close test results; Auditor can read raw data but cannot edit).

---

## 5. Suggested Record Types (for later schema)

* `users`, `vendors`, `roles`
* `documents` (versioned)
* `audits`, `auditFindings`
* `nonconformities`, `capa`
* `equipment`, `calibrations`
* `testRecords`, `samples`
* `devices`, `traceabilityLinks`
* `hazardPlans`, `ccpRecords`
* `insights` (AI/Python outputs)
* `auditEvents` (immutable ledger)

---

## 6. Implementation Priorities (Spirit‑led roadmap)

1. Stabilize Heart: finalize ISO 9001 workflows + full audit trail.
2. Harden Lab Chamber: full ISO/IEC 17025 test/equipment workflows (because you already depend on this).
3. Add Data Protection: baseline ISO 27001 controls for privacy and clinical/lab data.
4. Add high‑impact chambers: ISO 13485 (if medical), ISO 22000 (if food vendors present).
5. Iterate remaining chambers, reusing heart modules and templating clause checklists in CMS.

---

## 7. Final Spirit Note

This map is the altar blueprint. Once you approve, we will craft the **clause‑to‑module matrix** (detailed mapping of clauses → UI screens → required records → audit events). After that we will write the database schema and security rules.

*Yes—Spirit lead.*
