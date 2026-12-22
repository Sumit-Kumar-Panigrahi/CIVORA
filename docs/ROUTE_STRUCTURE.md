# Civora — Application Route Structure

All routes use the **Next.js App Router** with route groups to separate layouts, authentication guards, and navigation shells cleanly while sharing core UI primitives.

---

## 1. Route Groups Overview

| Route Group | URL Prefix | Layout & Access Policy |
| :--- | :--- | :--- |
| `(public)` | `/` | Public marketing & directory shell; accessible without login. |
| `(auth)` | `/login`, `/register`, etc. | Minimal centred auth card layout; redirects authenticated users to their role dashboard. |
| `(student)` | `/student/*` | Authenticated Student workspace sidebar/header; requires `student` role. |
| `(faculty)` | `/faculty/*` | Authenticated Faculty workspace sidebar/header; requires `faculty` role. |
| `(maintenance)` | `/maintenance/*` | Authenticated Maintenance workspace sidebar/header; requires `maintenance` role. |
| `(admin)` | `/admin/*` | Authenticated Administrator workspace sidebar/header; requires `admin` role. |
| `api/*` | `/api/*` | Next.js Route Handlers for AI, webhooks, exports, health, and file signed URLs. |

---

## 2. Public Website Routes `(public)`

| Route | Page Name | Purpose |
| :--- | :--- | :--- |
| `/` | Home | Hero, value proposition, role workflows, live platform preview, CTA. |
| `/about` | About | Vision, PS-01 alignment, institutional problem solved, architecture principles. |
| `/features` | Features | Deep dive into infrastructure, complaints, assets, bookings, and AI intelligence. |
| `/how-it-works` | How It Works | Step-by-step lifecycle from issue reporting to AI triage, repair, and analytics. |
| `/campus-directory` | Campus Directory | Public-safe interactive directory & Leaflet map (demo campus / opted-in campuses). |
| `/contact` | Contact | Institutional inquiry form and support information. |

---

## 3. Authentication & System Flow Routes `(auth)` & Special States

| Route | Page Name | Purpose |
| :--- | :--- | :--- |
| `/login` | Login | Email + password sign-in, demo role quick-access (for Demo Campus), link to register/reset. |
| `/register` | Register | Email, password, institution selection/code, role request (Student/Faculty), triggers Email OTP. |
| `/verify-email` | Email Verification | 6-digit Email OTP verification screen with resend cooldown. |
| `/forgot-password` | Forgot Password | Request password recovery email. |
| `/reset-password` | Reset Password | Set new password from verified recovery link/token. |
| `/accept-invite` | Invitation Acceptance | Accept admin-issued Faculty, Maintenance, or Admin invitation via secure token. |
| `/access-denied` | Access Denied (`403`) | Shown when an authenticated user lacks permission for a route or resource. |
| `/maintenance-mode` | Maintenance Mode | Graceful system maintenance notice when platform maintenance flag is active. |
| `not-found.tsx` | Not Found (`404`) | Branded 404 page with navigation back to home or active workspace. |
| `error.tsx` | Application Error (`500`) | Branded error boundary with safe retry and correlation ID. |
| `loading.tsx` | Loading States | Skeleton loaders per workspace and route segment. |

---

## 4. Role-Specific Workspace Routes

### Student Workspace (`/student/*`)
| Route | Page Name | Purpose |
| :--- | :--- | :--- |
| `/student` | Dashboard | Active complaints, upcoming bookings, recent notifications, quick report CTA. |
| `/student/report` | Report a Problem | Guided issue submission with building/room/facility picker and photo upload. |
| `/student/complaints` | My Complaints | Filterable list of submitted complaints and current statuses. |
| `/student/complaints/[id]` | Complaint Details | Full timeline, photos, AI category/priority summary, status updates. |
| `/student/directory` | Campus Directory | Searchable campus buildings, rooms, facilities, and interactive map. |
| `/student/bookings/new` | Facility Booking | Browse bookable facilities, check real-time availability, submit booking. |
| `/student/bookings` | My Bookings | Upcoming, pending, and past facility bookings with cancel option. |
| `/student/notifications` | Notifications | Read/unread operational alerts for complaints and bookings. |
| `/student/profile` | Profile | Account details, institution membership, notification preferences. |

### Faculty Workspace (`/faculty/*`)
| Route | Page Name | Purpose |
| :--- | :--- | :--- |
| `/faculty` | Dashboard | Department requests, upcoming classroom/lab bookings, assigned assets overview. |
| `/faculty/report` | Report an Issue | Submit classroom, lab, or equipment issue with photo and urgency context. |
| `/faculty/requests` | My Requests | Track submitted issues and facility/asset requests. |
| `/faculty/requests/[id]` | Request Details | Detailed status timeline and maintenance remarks. |
| `/faculty/bookings` | Facility Booking | Book classrooms, labs, and seminar halls; view conflicts and approvals. |
| `/faculty/directory` | Resource Directory | Campus buildings, labs, capacities, equipment availability, and map. |
| `/faculty/assets` | Asset Allocation | View assets allocated to faculty member or their department; report asset fault. |
| `/faculty/notifications` | Notifications | Alerts for booking approvals, issue updates, and asset notices. |
| `/faculty/profile` | Profile | Account details, department affiliation, preferences. |

### Maintenance Workspace (`/maintenance/*`)
| Route | Page Name | Purpose |
| :--- | :--- | :--- |
| `/maintenance` | Work Dashboard | Assigned open tasks, SLA urgency queue, recent inspections. |
| `/maintenance/tasks` | Assigned Tasks | Filterable work order queue by priority, building, and status. |
| `/maintenance/tasks/[id]` | Task Details | Complaint details, reporter photos, location, AI routing notes, linked asset. |
| `/maintenance/tasks/[id]/updates` | Progress Updates | Log repair progress, upload completion photos, change status, record parts/notes. |
| `/maintenance/assets` | Asset Lookup | Search assets by tag/location to view specs and service history. |
| `/maintenance/history` | Maintenance History | Completed work orders and historical repair logs. |
| `/maintenance/inspections` | Inspection Records | Scheduled and ad-hoc facility/asset inspection checklists and logs. |
| `/maintenance/notifications` | Notifications | New task assignments, priority escalations, admin remarks. |

### Administrator Workspace (`/admin/*`)
| Route | Page Name | Purpose |
| :--- | :--- | :--- |
| `/admin` | Overview | Institution-wide KPIs, SLA metrics, utilisation charts, AI alerts. |
| `/admin/campus` | Campus Management | Manage campuses, buildings, floors, rooms, facilities, and map coordinates. |
| `/admin/departments` | Departments | Create and manage academic and operational departments. |
| `/admin/users` | Users | Approve pending registrations, invite staff/admins, manage roles and status. |
| `/admin/complaints` | Complaints | Triage queue, AI suggestions, manual override, assignment to maintenance. |
| `/admin/maintenance` | Maintenance | Monitor all work orders, team workload, inspections, and overdue SLAs. |
| `/admin/assets` | Assets | Full asset registry, allocations, transfers, service & maintenance schedules. |
| `/admin/bookings` | Bookings | Approve/reject facility bookings, resolve conflicts, view utilisation calendar. |
| `/admin/ai` | AI Intelligence | Recurring issue clusters, predictive maintenance alerts, utilisation advice, ops assistant, evaluation feedback. |
| `/admin/reports` | Reports | Operational, SLA, asset, and space utilisation reports with CSV/PDF export. |
| `/admin/notifications` | Notifications | System-wide and admin-targeted operational alerts. |
| `/admin/audit-logs` | Audit Logs | Immutable, filterable log of security, role, and operational state changes. |
| `/admin/settings` | Settings | Institution profile, booking rules, SLA thresholds, demo mode controls. |

---

## 5. Empty States & UX Conventions

Every list, table, calendar, and chart route must implement:
- **Loading State:** Layout-matched skeleton (`loading.tsx`) to prevent layout shift.
- **Empty State:** Domain-specific illustration/icon, clear explanation, and primary CTA (e.g., *"No complaints reported yet — Report a Problem"*).
- **Error State:** Actionable recovery without leaking stack traces or internal IDs.
