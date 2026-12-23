"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionContainer } from "@/components/public/section-container";
import { StatusBadge } from "@/components/shared/status-badge";
import { ROLE_WORKFLOWS } from "@/lib/public-demo-data";

/**
 * Interactive 4-role campus workflow switcher.
 */
export function RoleWorkflowTabs() {
  return (
    <SectionContainer surface="white" aria-labelledby="roles-heading">
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="default">Role-Based Workspaces</Badge>
        <h2
          id="roles-heading"
          className="mt-3 font-display text-2xl font-bold tracking-tight text-[#17231F] sm:text-3xl"
        >
          One platform, tailored to every campus role
        </h2>
        <p className="mt-3 text-base text-[#52635D]">
          Each user group works inside a dedicated, permission-enforced
          workspace backed by PostgreSQL Row Level Security.
        </p>
      </div>

      <div className="mt-10">
        <Tabs defaultValue="student">
          <div className="flex justify-center">
            <TabsList className="flex-wrap">
              {ROLE_WORKFLOWS.map((role) => (
                <TabsTrigger key={role.id} value={role.id}>
                  {role.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {ROLE_WORKFLOWS.map((role) => (
            <TabsContent key={role.id} value={role.id} className="mt-6">
              <div className="grid gap-8 rounded-2xl border border-[#DCE5E0] bg-[#F8FAF8] p-6 lg:grid-cols-12 lg:p-8">
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#145C45]">
                      {`${role.workspaceRoute}/*`}
                    </span>
                    <Badge variant="neutral">Phase 4–10 Workspace</Badge>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#17231F] sm:text-2xl">
                    {role.headline}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#52635D] sm:text-base">
                    {role.summary}
                  </p>
                  <ul className="grid gap-2.5 pt-2 sm:grid-cols-2">
                    {role.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-start gap-2 text-sm text-[#17231F]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#2F9E72]"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-center lg:col-span-5">
                  <div className="rounded-xl border border-[#DCE5E0] bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#52635D]">
                      {role.samplePreview.contextLabel}
                    </p>
                    <p className="mt-3 font-display text-base font-semibold text-[#17231F]">
                      {role.samplePreview.primaryItem}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <StatusBadge status={role.samplePreview.status} />
                    </div>
                    <p className="mt-3 border-t border-[#DCE5E0] pt-3 text-xs text-[#52635D]">
                      {role.samplePreview.detail}
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </SectionContainer>
  );
}
