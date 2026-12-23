"use client";

import * as React from "react";
import { Building2, ClipboardList, Sparkles, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/shared/status-badge";
import { SectionContainer } from "@/components/public/section-container";

/**
 * Interactive 3-tab product preview showcasing Civora's unified operational console.
 * Uses clearly labelled illustrative Demo Campus data.
 */
export function ProductPreviewShowcase() {
  return (
    <SectionContainer surface="canvas" aria-labelledby="preview-heading">
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="info">Illustrative Operations Preview — Demo Campus</Badge>
        <h2
          id="preview-heading"
          className="mt-3 font-display text-2xl font-bold tracking-tight text-[#17231F] sm:text-3xl"
        >
          One unified operational picture across every building and team
        </h2>
        <p className="mt-3 text-base text-[#52635D]">
          Switch between Civora&apos;s core operational views below. All records shown
          are synthetic examples from Civora University — Demo Campus.
        </p>
      </div>

      <div className="mt-10 rounded-2xl border border-[#DCE5E0] bg-white p-4 shadow-xs sm:p-6">
        <Tabs defaultValue="operations">
          <div className="flex flex-col gap-4 border-b border-[#DCE5E0] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <TabsList>
              <TabsTrigger value="operations">Operations Overview</TabsTrigger>
              <TabsTrigger value="triage">AI Complaint Triage</TabsTrigger>
              <TabsTrigger value="utilisation">Space Utilisation</TabsTrigger>
            </TabsList>
            <span className="text-xs font-medium text-[#52635D]">
              Synthetic Demo Campus Preview
            </span>
          </div>

          <TabsContent value="operations" className="mt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="bg-[#F8FAF8]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-[#52635D]">
                    <span>Public Facilities</span>
                    <Building2 className="h-4 w-4 text-[#145C45]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#17231F]">
                    8
                  </p>
                  <p className="mt-1 text-xs text-[#52635D]">
                    Across 4 Demo Campus buildings
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-[#F8FAF8]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-[#52635D]">
                    <span>Active Work Orders</span>
                    <ClipboardList className="h-4 w-4 text-[#2F9E72]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#17231F]">
                    3
                  </p>
                  <p className="mt-1 text-xs text-[#52635D]">
                    Tracked with full status timeline
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-[#F8FAF8]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-[#52635D]">
                    <span>Utilisation Alerts</span>
                    <TrendingUp className="h-4 w-4 text-[#145C45]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#17231F]">
                    2
                  </p>
                  <p className="mt-1 text-xs text-[#52635D]">
                    Schedule reallocation suggestions
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-[#DCE5E0]">
              <div className="grid grid-cols-12 bg-[#F8FAF8] px-4 py-2.5 text-xs font-semibold text-[#52635D]">
                <span className="col-span-5">Facility / Record</span>
                <span className="col-span-4">Location</span>
                <span className="col-span-3 text-right">Status</span>
              </div>
              <div className="divide-y divide-[#DCE5E0] text-sm">
                <div className="grid grid-cols-12 items-center px-4 py-3">
                  <span className="col-span-5 font-medium text-[#17231F]">
                    Lecture Hall 101
                  </span>
                  <span className="col-span-4 text-xs text-[#52635D]">
                    Academic Block A · Floor 1
                  </span>
                  <span className="col-span-3 text-right">
                    <StatusBadge status="available" />
                  </span>
                </div>
                <div className="grid grid-cols-12 items-center px-4 py-3">
                  <span className="col-span-5 font-medium text-[#17231F]">
                    Computing Lab 2
                  </span>
                  <span className="col-span-4 text-xs text-[#52635D]">
                    Engineering Annex · Floor 2
                  </span>
                  <span className="col-span-3 text-right">
                    <StatusBadge status="in_progress" />
                  </span>
                </div>
                <div className="grid grid-cols-12 items-center px-4 py-3">
                  <span className="col-span-5 font-medium text-[#17231F]">
                    Group Study Pod B
                  </span>
                  <span className="col-span-4 text-xs text-[#52635D]">
                    Central Library · Floor 2
                  </span>
                  <span className="col-span-3 text-right">
                    <StatusBadge status="pending_approval" />
                  </span>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="triage" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 rounded-xl border border-[#DCE5E0] bg-[#F8FAF8] p-4 lg:col-span-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#52635D]">
                    DEMO-CMP-1042
                  </span>
                  <StatusBadge status="triaged" />
                </div>
                <h3 className="font-display text-base font-semibold text-[#17231F]">
                  Projector flickering during morning lecture
                </h3>
                <p className="text-sm text-[#52635D]">
                  Reported by Faculty · Academic Block A, Lecture Hall 101 ·
                  Photo attachment verified.
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-[#BFDBFE] bg-[#EAF3FF] p-4 lg:col-span-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Server-Side AI Recommendation (Phase 9)
                </div>
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[#52635D]">Suggested Category</dt>
                    <dd className="mt-0.5 font-semibold text-[#17231F]">
                      AV &amp; Classroom Equipment
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#52635D]">Recommended Priority</dt>
                    <dd className="mt-0.5 font-semibold text-[#17231F]">
                      High (Active Teaching Space)
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[#52635D]">Workload-Aware Routing</dt>
                    <dd className="mt-0.5 font-medium text-[#17231F]">
                      AV &amp; Electrical Team — lowest open work order load ·
                      Admin override always available
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="utilisation" className="mt-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#DCE5E0] bg-[#F8FAF8] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#17231F]">
                    Senate Seminar Hall (Cap. 80)
                  </span>
                  <StatusBadge status="available" />
                </div>
                <p className="mt-2 text-xs text-[#52635D]">
                  Conflict-free booking rules enforced at database level (`btree_gist`
                  in Phase 3/8). Recommended for overflow faculty workshops.
                </p>
              </div>

              <div className="rounded-xl border border-[#DCE5E0] bg-[#F8FAF8] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#17231F]">
                    Main Convocation Auditorium (Cap. 420)
                  </span>
                  <StatusBadge status="approved" />
                </div>
                <p className="mt-2 text-xs text-[#52635D]">
                  Utilisation analytics compare approved booking hours against
                  available schedule capacity using real PostgreSQL records.
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </SectionContainer>
  );
}
