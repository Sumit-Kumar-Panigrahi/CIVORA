export type PublicFacilityType =
  | "Classroom"
  | "Laboratory"
  | "Library"
  | "Seminar Hall"
  | "Auditorium";

export interface PublicDemoFacility {
  id: string;
  code: string;
  name: string;
  building: string;
  buildingCode: string;
  floor: string;
  roomNumber: string;
  type: PublicFacilityType;
  capacity: number;
  availabilityStatus: "available" | "in_progress" | "pending_approval";
  conditionStatus: "good" | "fair";
  studentBookable: boolean;
  facultyBookable: boolean;
  summary: string;
  equipment: string[];
  mapPosition: { x: number; y: number };
}

export interface DemoBuildingPin {
  code: string;
  name: string;
  zone: string;
  x: number;
  y: number;
}

export const DEMO_CAMPUS_NAME = "Civora University — Demo Campus";

export const DEMO_BUILDINGS: DemoBuildingPin[] = [
  { code: "AB-A", name: "Academic Block A", zone: "North Quad", x: 118, y: 92 },
  { code: "ENG-B", name: "Engineering Annex", zone: "West Wing", x: 268, y: 108 },
  { code: "LIB-C", name: "Central Library", zone: "Campus Core", x: 192, y: 176 },
  { code: "AUD-D", name: "Auditorium Complex", zone: "East Plaza", x: 318, y: 198 },
];

/**
 * Public-safe illustrative facilities for Civora University — Demo Campus.
 * Excludes private hostels, restricted laboratories, and personal records.
 */
export const DEMO_CAMPUS_FACILITIES: PublicDemoFacility[] = [
  {
    id: "fac-lh-101",
    code: "AB-A-101",
    name: "Lecture Hall 101",
    building: "Academic Block A",
    buildingCode: "AB-A",
    floor: "Ground Floor",
    roomNumber: "101",
    type: "Classroom",
    capacity: 120,
    availabilityStatus: "available",
    conditionStatus: "good",
    studentBookable: false,
    facultyBookable: true,
    summary:
      "Tiered general-purpose lecture theatre equipped for core undergraduate courses and academic briefings.",
    equipment: ["Dual Projector", "Podium Audio", "Whiteboard Array"],
    mapPosition: { x: 118, y: 92 },
  },
  {
    id: "fac-sr-204",
    code: "AB-A-204",
    name: "Seminar Room 204",
    building: "Academic Block A",
    buildingCode: "AB-A",
    floor: "Second Floor",
    roomNumber: "204",
    type: "Seminar Hall",
    capacity: 45,
    availabilityStatus: "available",
    conditionStatus: "good",
    studentBookable: true,
    facultyBookable: true,
    summary:
      "Flexible seminar room open for faculty colloquia and approved student academic society sessions.",
    equipment: ["Interactive Display", "Modular Seating", "Video Conferencing"],
    mapPosition: { x: 118, y: 92 },
  },
  {
    id: "fac-lab-202",
    code: "ENG-B-202",
    name: "Computing Lab 2",
    building: "Engineering Annex",
    buildingCode: "ENG-B",
    floor: "Second Floor",
    roomNumber: "202",
    type: "Laboratory",
    capacity: 60,
    availabilityStatus: "in_progress",
    conditionStatus: "good",
    studentBookable: false,
    facultyBookable: true,
    summary:
      "Instructional computing laboratory supporting software engineering coursework and scheduled practical sessions.",
    equipment: ["60 Workstations", "Ceiling Projector", "Network Rack"],
    mapPosition: { x: 268, y: 108 },
  },
  {
    id: "fac-lab-105",
    code: "ENG-B-105",
    name: "Design & Prototyping Studio",
    building: "Engineering Annex",
    buildingCode: "ENG-B",
    floor: "First Floor",
    roomNumber: "105",
    type: "Laboratory",
    capacity: 32,
    availabilityStatus: "available",
    conditionStatus: "fair",
    studentBookable: true,
    facultyBookable: true,
    summary:
      "Collaborative studio space for project reviews, CAD coursework, and supervised team sessions.",
    equipment: ["Large-Format Display", "Studio Workbenches", "Task Lighting"],
    mapPosition: { x: 268, y: 108 },
  },
  {
    id: "fac-lib-01",
    code: "LIB-C-001",
    name: "Main Reading Hall",
    building: "Central Library",
    buildingCode: "LIB-C",
    floor: "First Floor",
    roomNumber: "100",
    type: "Library",
    capacity: 180,
    availabilityStatus: "available",
    conditionStatus: "good",
    studentBookable: false,
    facultyBookable: false,
    summary:
      "Quiet institutional study hall with zoned reading desks and reference access for students and faculty.",
    equipment: ["Study Carrels", "Acoustic Panels", "Catalog Terminals"],
    mapPosition: { x: 192, y: 176 },
  },
  {
    id: "fac-lib-02",
    code: "LIB-C-203",
    name: "Group Study Pod B",
    building: "Central Library",
    buildingCode: "LIB-C",
    floor: "Second Floor",
    roomNumber: "203",
    type: "Library",
    capacity: 12,
    availabilityStatus: "pending_approval",
    conditionStatus: "good",
    studentBookable: true,
    facultyBookable: true,
    summary:
      "Enclosed collaborative study room bookable by students and faculty for group academic work.",
    equipment: ["Wall Display", "Glass Whiteboard", "Conference Table"],
    mapPosition: { x: 192, y: 176 },
  },
  {
    id: "fac-aud-01",
    code: "AUD-D-101",
    name: "Main Convocation Auditorium",
    building: "Auditorium Complex",
    buildingCode: "AUD-D",
    floor: "Ground Floor",
    roomNumber: "101",
    type: "Auditorium",
    capacity: 420,
    availabilityStatus: "available",
    conditionStatus: "good",
    studentBookable: false,
    facultyBookable: true,
    summary:
      "Primary institutional auditorium for symposia, guest lectures, and campus-wide academic assemblies.",
    equipment: ["Stage Lighting", "Line-Array Audio", "Dual Projection"],
    mapPosition: { x: 318, y: 198 },
  },
  {
    id: "fac-aud-02",
    code: "AUD-D-104",
    name: "Senate Seminar Hall",
    building: "Auditorium Complex",
    buildingCode: "AUD-D",
    floor: "First Floor",
    roomNumber: "104",
    type: "Seminar Hall",
    capacity: 80,
    availabilityStatus: "available",
    conditionStatus: "good",
    studentBookable: false,
    facultyBookable: true,
    summary:
      "Mid-sized seminar venue suited for department workshops, thesis defences, and faculty meetings.",
    equipment: ["Laser Projector", "Wireless Microphones", "Recording Rig"],
    mapPosition: { x: 318, y: 198 },
  },
];

export interface RoleWorkflowItem {
  id: "student" | "faculty" | "maintenance" | "admin";
  label: string;
  workspaceRoute: string;
  headline: string;
  summary: string;
  capabilities: string[];
  samplePreview: {
    contextLabel: string;
    primaryItem: string;
    status: string;
    detail: string;
  };
}

export const ROLE_WORKFLOWS: RoleWorkflowItem[] = [
  {
    id: "student",
    label: "Student",
    workspaceRoute: "/student",
    headline: "Report issues clearly and book eligible campus spaces.",
    summary:
      "Students log classroom or hostel issues with photo and exact room context, follow transparent status timelines, and reserve approved study spaces.",
    capabilities: [
      "Guided issue reporting with building, room, and photo attachment",
      "Real-time complaint status timeline and resolution notifications",
      "Searchable public-safe campus directory and eligible space booking",
      "Personal booking history with self-service cancellation",
    ],
    samplePreview: {
      contextLabel: "Student Workspace Preview",
      primaryItem: "Ticket #CMP-1042 — Seminar Room 204 Display",
      status: "in_progress",
      detail: "Assigned to AV & Electrical Maintenance · Updated in Demo Campus",
    },
  },
  {
    id: "faculty",
    label: "Faculty",
    workspaceRoute: "/faculty",
    headline: "Keep classrooms, labs, and department equipment ready.",
    summary:
      "Faculty members report academic or laboratory faults, book lecture halls and seminar spaces without conflicts, and inspect department asset allocations.",
    capabilities: [
      "Classroom, laboratory, and instructional equipment fault reporting",
      "Conflict-free booking for lecture halls, labs, and seminar rooms",
      "Department asset allocation visibility and fault escalation",
      "Approval status alerts and resource directory access",
    ],
    samplePreview: {
      contextLabel: "Faculty Workspace Preview",
      primaryItem: "Booking #BK-208 — Senate Seminar Hall",
      status: "approved",
      detail: "Conflict-free slot verified · 80 seats · Faculty Seminar",
    },
  },
  {
    id: "maintenance",
    label: "Maintenance",
    workspaceRoute: "/maintenance",
    headline: "Prioritised work orders and field-ready asset history.",
    summary:
      "Maintenance personnel receive structured tasks with reporter photos, AI routing notes, and linked asset service logs on desktop or mobile.",
    capabilities: [
      "Prioritised work order queue filtered by urgency and building",
      "Progress logging with repair notes and completion photos",
      "Asset tag lookup with full maintenance and inspection history",
      "Scheduled and ad-hoc facility inspection checklists",
    ],
    samplePreview: {
      contextLabel: "Maintenance Workspace Preview",
      primaryItem: "Work Order #WO-318 — Computing Lab 2 HVAC",
      status: "assigned",
      detail: "Linked Asset: ENG-HVAC-04 · Inspection checklist attached",
    },
  },
  {
    id: "admin",
    label: "Administrator",
    workspaceRoute: "/admin",
    headline: "Institution-wide visibility, governance, and AI intelligence.",
    summary:
      "Administrators manage multi-campus hierarchies, user approvals, complaint triage, asset registries, booking rules, audit logs, and AI insights.",
    capabilities: [
      "Full Institution → Campus → Building → Floor → Room → Facility console",
      "Human-in-the-loop AI triage, priority, and workload-aware assignment",
      "Recurring issue hotspots, predictive maintenance, and utilisation analytics",
      "Immutable audit logs and CSV/PDF operational reporting",
    ],
    samplePreview: {
      contextLabel: "Admin Operations Preview",
      primaryItem: "AI Hotspot Alert — Academic Block A Projectors",
      status: "triaged",
      detail: "3 related reports in 30 days · Preventive inspection suggested",
    },
  },
];

export interface FeatureDomain {
  id: string;
  title: string;
  ps01Refs: string;
  phaseStatus: string;
  summary: string;
  points: string[];
}

export const FEATURE_DOMAINS: FeatureDomain[] = [
  {
    id: "infrastructure",
    title: "Infrastructure & Campus Directory",
    ps01Refs: "INF-01 to INF-04",
    phaseStatus: "Public Preview Live · Full CRUD in Phase 5",
    summary:
      "Centralise campuses, buildings, floors, rooms, and facilities with capacity, availability, condition status, and interactive mapping.",
    points: [
      "Six-level hierarchy: Institution → Campus → Building → Floor → Room → Facility",
      "Public-safe directory filtering out private hostels and restricted facilities",
      "Interactive Leaflet/OpenStreetMap building coordinates in workspace directories",
    ],
  },
  {
    id: "complaints",
    title: "Complaint & Maintenance Lifecycle",
    ps01Refs: "CMP-01 to CMP-06",
    phaseStatus: "Workflow Preview · Live Persistence in Phase 6",
    summary:
      "End-to-end digital issue intake with photo attachments, structured triage, work order assignment, and verified resolution.",
    points: [
      "Photo-backed issue reporting with exact building, floor, and room context",
      "Explicit state machine: submitted → triaged → assigned → in progress → resolved → closed",
      "Maintenance inspection checklists and completion photo verification",
    ],
  },
  {
    id: "assets",
    title: "Institutional Asset Management",
    ps01Refs: "AST-01, AST-02",
    phaseStatus: "Scheduled for Phase 7",
    summary:
      "Maintain a searchable registry of laboratory instruments, classroom equipment, IT hardware, and furniture with full service history.",
    points: [
      "Unique asset tags scoped per institution with condition tracking",
      "Chronological allocation, transfer, and maintenance history",
      "Direct linkage between reported complaints, work orders, and assets",
    ],
  },
  {
    id: "bookings",
    title: "Facility Booking & Space Utilisation",
    ps01Refs: "UTL-01 to UTL-03",
    phaseStatus: "Scheduled for Phase 8",
    summary:
      "Conflict-free scheduling for classrooms, labs, and seminar halls paired with data-backed space utilisation analysis.",
    points: [
      "Database-enforced overlap prevention eliminating double-bookings",
      "Role-based booking permissions (student_bookable / faculty_bookable)",
      "Identifies underutilised (<30%) and overutilised (>85%) facilities",
    ],
  },
  {
    id: "governance",
    title: "Role Governance, Notifications & Auditing",
    ps01Refs: "USR-01 to USR-04",
    phaseStatus: "Scheduled for Phases 3, 4 & 6",
    summary:
      "Strict defense-in-depth RBAC and PostgreSQL Row Level Security across Students, Faculty, Maintenance, and Administrators.",
    points: [
      "Email OTP verification, admin-controlled invitations, and membership approval",
      "In-app notifications for assignments, approvals, and status changes",
      "Immutable audit_logs recording sensitive state and role transitions",
    ],
  },
  {
    id: "ai-intelligence",
    title: "AI Operational Intelligence",
    ps01Refs: "AI-01 to AI-07",
    phaseStatus: "Scheduled for Phase 9",
    summary:
      "Seven practical, human-in-the-loop AI capabilities powered by server-side Gemini models and deterministic SQL analysis.",
    points: [
      "Complaint classification, priority recommendation, and workload-aware routing",
      "Multimodal photo analysis to refine issue category and severity",
      "Recurring issue clustering, predictive maintenance alerts, utilisation advice, and a permission-aware Ops Assistant",
    ],
  },
];
