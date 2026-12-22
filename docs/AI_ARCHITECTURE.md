# Civora — AI Architecture

## 1. Guiding Principles

1. **Human-in-the-Loop:** AI provides structured recommendations (category, priority, routing, alerts); Administrators and Maintenance teams retain final authority.
2. **Zero Blocking on Failure:** If the Gemini API is slow, rate-limited, or unavailable, complaint submission still succeeds cleanly (`ai_status = 'failed'`, fallback defaults applied).
3. **No Fabricated Metrics:** Civora never invents accuracy scores, fake predictions, or hardcoded confidence numbers. All insights reference actual database records and `ai_feedback` evaluations.
4. **No Auth/Conflict Delegation to AI:** Authentication, RBAC, booking conflict prevention, and approvals are strictly deterministic (PostgreSQL + Zod + Server Guards).

---

## 2. AI Feature Specifications

### Feature 1: Complaint Classification
- **Purpose:** Automatically classify natural-language complaints (and optional uploaded photos) into standardized categories, affected facility types, and responsible departments.
- **Required Input:** Complaint `title`, `description`, `building`/`room`/`facility` context, optional attachment image.
- **Processing Approach:** Server-side call to **Google Gemini API** using JSON Schema (`responseSchema`) constrained to the institution's valid categories and departments.
- **Expected Output:** `{ category, facility_type, suggested_department_id, confidence_level, rationale }`.
- **Failure Handling:** Timeout (8s) or API error logs `status = 'failed'` in `ai_analyses`; complaint remains `submitted` for manual triage.
- **Evaluation Strategy:** Logged in `ai_analyses`; admin overrides are captured in `ai_feedback` to measure acceptance rate.
- **Privacy & Security:** Strip user PII (email, phone) before sending text to Gemini; only send facility/issue context.

### Feature 2: Priority Recommendations
- **Purpose:** Recommend priority (`low`, `medium`, `high`, `critical`) based on safety hazard, urgency, and operational disruption.
- **Required Input:** Complaint text, facility type/capacity (e.g., main lecture hall vs. storage room), optional photo.
- **Processing Approach:** Gemini structured output combined with deterministic safety keyword checks (e.g., electrical spark, gas leak, structural hazard).
- **Expected Output:** `{ suggested_priority, safety_risk_flag, impact_summary }`.
- **Failure Handling:** Defaults to `medium` pending admin triage.
- **Evaluation & Privacy:** Tracked via `ai_feedback`; PII stripped.

### Feature 3: Intelligent Routing
- **Purpose:** Recommend the most suitable maintenance department or personnel based on category, building zone, and current open workload.
- **Required Input:** Classified category, building/campus ID, active maintenance members' open task counts from PostgreSQL.
- **Processing Approach:** Hybrid: Gemini recommends department/skillset; PostgreSQL query ranks available maintenance personnel in that institution by lowest active `work_orders` count.
- **Expected Output:** `{ recommended_department, recommended_assignee_id, routing_reason }`.
- **Failure Handling:** Falls back to general maintenance queue.

### Feature 4: Recurring Issue Detection
- **Purpose:** Identify repeated infrastructure failures (e.g., "Projector failure in Block A rooms 101–104") from historical complaints.
- **Required Input:** Last 90 days of `complaints` grouped by `building_id`, `facility_id`, and `category` from PostgreSQL.
- **Processing Approach:** SQL aggregation identifies hotspots (`count >= 3` within window), then Gemini summarizes root-cause patterns into `ai_predictions` (`prediction_type = 'recurring_issue'`).
- **Expected Output:** Ranked hotspot cards with linked complaint IDs and evidence counts.
- **Failure Handling:** SQL hotspot counts still display even if Gemini summary generation fails.

### Feature 5: Predictive Maintenance
- **Purpose:** Recommend preventive inspections and flag assets/facilities at elevated failure risk.
- **Required Input:** `maintenance_records`, `inspections`, `assets` (warranty/purchase dates, repair frequency), and `complaints` history.
- **Processing Approach:** Deterministic risk scoring (time since last inspection + repair frequency trend + asset age) + Gemini-generated maintenance recommendation summary stored in `ai_predictions`.
- **Expected Output:** `{ target_entity, risk_level, recommended_action, evidence_count }`.
- **Evaluation:** Tracked by whether admin schedules an inspection from the alert.

### Feature 6: Facility Utilisation Intelligence
- **Purpose:** Identify underutilised and overutilised spaces and recommend scheduling/allocation improvements.
- **Required Input:** Historical `bookings` (approved/completed hours vs. available hours) and `facilities.capacity`.
- **Processing Approach:** SQL computes utilisation percentages per facility and time slot; Gemini synthesizes actionable reallocation recommendations (e.g., shifting overflow bookings to underutilised rooms of matching capacity).
- **Expected Output:** Utilisation classification + conflict-free reallocation suggestions.

### Feature 7: Campus Operations Assistant
- **Purpose:** Allow Administrators (and scoped staff) to ask natural-language operational questions (e.g., *"Which labs had the most electrical complaints this month?"*).
- **Required Input:** User's natural-language question + authenticated `institution_id` and `role`.
- **Processing Approach:** Permission-aware tool/query pattern: server executes pre-approved, RLS-scoped read-only SQL/service queries to fetch relevant institutional summaries, then Gemini formats a grounded answer citing exact numbers from the query results.
- **Expected Output:** Grounded natural-language answer with references to underlying counts/entities.
- **Privacy & Security:** Assistant **never** generates raw unvalidated SQL and **never** crosses `institution_id` boundaries.
