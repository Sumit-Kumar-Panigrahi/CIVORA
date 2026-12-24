"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface InstitutionOption {
  id: string;
  name: string;
  code: string;
  isDemo: boolean;
}

export function OnboardingForm({
  institutions,
  defaultFullName,
}: {
  institutions: InstitutionOption[];
  defaultFullName: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = React.useState(defaultFullName);
  const [institutionId, setInstitutionId] = React.useState(
    institutions[0]?.id ?? ""
  );
  const [requestedRole, setRequestedRole] = React.useState<"student" | "faculty">(
    "student"
  );
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, institutionId, requestedRole }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Could not complete onboarding.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while submitting onboarding request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Complete Institutional Onboarding</CardTitle>
      </CardHeader>
      <CardContent>
        {institutions.length === 0 ? (
          <p className="text-sm text-[#52635D]">
            No active institutions are currently available for self-registration.
            If you received an administrator invitation, open your invite link.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="institutionId">Institution</Label>
              <select
                id="institutionId"
                value={institutionId}
                onChange={(e) => setInstitutionId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 py-2 text-sm text-[#17231F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45]"
                required
              >
                {institutions.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.name} ({inst.code}){inst.isDemo ? " — Demo" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="requestedRole">Requested Role</Label>
              <select
                id="requestedRole"
                value={requestedRole}
                onChange={(e) =>
                  setRequestedRole(e.target.value as "student" | "faculty")
                }
                className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 py-2 text-sm text-[#17231F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45]"
              >
                <option value="student">Student</option>
                <option value="faculty">Faculty Member</option>
              </select>
              <p className="text-xs text-[#52635D]">
                Maintenance and Administrator accounts require an administrator invitation.
              </p>
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
              {submitting ? "Submitting Request..." : "Request Institutional Access"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
