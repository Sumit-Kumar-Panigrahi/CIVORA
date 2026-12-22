# Civora — Product Overview

**Product Name:** Civora  
**Category:** Intelligent Campus Operations Platform  
**Tagline:** *A smarter way to manage, maintain and optimise your campus.*  
**Primary Specification:** PS-01: Smart Campus Management & Intelligent Operations Platform  

---

## 1. Executive Summary

Civora is a production-oriented, multi-institution capable Smart Campus Management & Intelligent Operations Platform. It unifies campus infrastructure directories, complaint reporting and resolution, maintenance workflows, institutional asset tracking, facility booking and space utilisation, and AI-powered operational intelligence into a single cohesive web application.

Designed for real educational institutions rather than as a one-off prototype, Civora connects four core user roles—**Students**, **Faculty Members**, **Maintenance Personnel**, and **Administrators**—through dedicated, role-appropriate workspaces backed by a relational PostgreSQL database, strict Row Level Security (RLS), and server-side AI workflows.

---

## 2. Problem Background & Objectives (from PS-01)

### Background
Educational institutions manage diverse physical infrastructure and assets: academic buildings, classrooms, laboratories, libraries, hostels, seminar halls, equipment, and furniture. Relying on manual logs or disconnected tools causes:
- Operational inefficiencies and fragmented accountability.
- Delayed issue reporting, triage, and maintenance resolution.
- Poor visibility into asset condition, allocation, and service history.
- Suboptimal utilisation of classrooms, laboratories, and shared facilities.

### Core Objectives
1. **Unified Digital Infrastructure:** Centralise campus buildings, floors, rooms, facilities, capacity, availability, and condition in an interactive directory and map.
2. **Streamlined Issue & Maintenance Lifecycle:** Enable digital issue reporting with photos and location context, automated triage, structured assignment, and end-to-end resolution tracking.
3. **Smart Space & Asset Utilisation:** Track institutional assets (allocation, service history, maintenance) and facility bookings to surface underutilised or overutilised resources.
4. **Practical AI/ML Integration:** Apply NLP/LLM and analytical techniques for complaint classification, priority recommendation, intelligent routing, recurring issue detection, predictive maintenance, utilisation intelligence, and a permission-aware operations assistant.
5. **Data-Driven Administration:** Provide real-time dashboards, audit trails, notifications, and actionable reports computed directly from persisted records.

---

## 3. Target User Groups

| Role | Primary Responsibilities & Needs |
| :--- | :--- |
| **Student** | Report campus/hostel/classroom issues with photos and location; track complaint status; browse campus directory; book eligible shared facilities; receive status notifications. |
| **Faculty Member** | Report academic/lab issues; request and book classrooms, labs, and seminar halls; view resource directory and department asset allocations; track requests. |
| **Maintenance Personnel** | View assigned work orders and inspection tasks; update repair progress with notes/photos; inspect asset service history; log maintenance records. |
| **Administrator** | Manage institution, campuses, departments, buildings, floors, rooms, and facilities; provision/approve users; triage and assign complaints; oversee assets and bookings; review AI insights, reports, and audit logs. |

---

## 4. Core Functional Domains

1. **Public Website & Institutional Onboarding:** Product overview, features, how it works, public-safe campus directory preview, contact, registration with email OTP verification, login, and password recovery.
2. **Infrastructure & Campus Directory:** Multi-campus hierarchy (`Institution -> Campus -> Building -> Floor -> Room -> Facility`), interactive Leaflet/OpenStreetMap campus map, capacity/availability/condition tracking.
3. **Complaint & Maintenance Management:** Structured issue intake with photo attachments, AI-assisted classification/priority/routing, admin triage, work order assignment, status timeline, inspection records, and resolution verification.
4. **Asset Management:** Digital inventory of equipment, furniture, and lab/classroom assets; department/room/user allocations; full service and maintenance history.
5. **Facility Booking & Space Utilisation:** Conflict-free scheduling for classrooms, labs, and seminar halls; approval workflows; utilisation analytics identifying under/over-utilised spaces.
6. **AI Operational Intelligence:** Seven practical, human-in-the-loop AI capabilities powered by Gemini API and deterministic/statistical analysis over real PostgreSQL records.
7. **Notifications, Auditing & Analytics:** Real-time/in-app notifications for lifecycle events, immutable audit logs for sensitive actions, and Recharts-powered institutional analytics.

---

## 5. Explicit Scope Boundaries (PS-01 Guidelines)

- **Software-Only Solution:** No physical IoT sensors or hardware prototypes are required or in scope.
- **Excluded Telemetry:** Water and electricity consumption monitoring are explicitly outside the scope of PS-01.
- **Synthetic / Sample Demo Data:** Civora will support a dedicated, clearly isolated demonstration institution (**Civora University — Demo Campus**) populated with realistic synthetic records for all four roles.
- **No Hardcoded Metrics:** All dashboard KPIs, charts, and AI recommendations must be computed from actual stored database records.
