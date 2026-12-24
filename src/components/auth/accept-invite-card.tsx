"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AcceptInviteCard({ token }: { token: string }) {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleAccept() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to accept invitation.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while accepting invitation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Accept Institutional Invitation</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-[#52635D]">
        <p>
          Confirm acceptance to link your verified Civora account to the invited
          institution and role.
        </p>
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}
        <Button
          type="button"
          variant="primary"
          className="w-full"
          disabled={!token || submitting}
          onClick={handleAccept}
        >
          {submitting ? "Activating Membership..." : "Accept & Enter Workspace"}
        </Button>
      </CardContent>
    </Card>
  );
}
