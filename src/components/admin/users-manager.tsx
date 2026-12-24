"use client";

import * as React from "react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface MembershipRow {
  id: string;
  userEmail: string;
  userFullName: string;
  role: "student" | "faculty" | "maintenance" | "admin";
  status: "pending_approval" | "active" | "suspended";
  createdAt: string;
}

export function UsersManager({
  initialMemberships,
}: {
  initialMemberships: MembershipRow[];
}) {
  const [memberships, setMemberships] =
    React.useState<MembershipRow[]>(initialMemberships);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState<
    "faculty" | "maintenance" | "admin"
  >("maintenance");
  const [inviteResult, setInviteResult] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  async function updateMember(
    id: string,
    patch: { status?: MembershipRow["status"]; role?: MembershipRow["role"] }
  ) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/memberships/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to update membership.");
        return;
      }
      setMemberships((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, status: json.data.status, role: json.data.role }
            : m
        )
      );
    } catch {
      setError("Network error while updating membership.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInviteResult(null);
    try {
      const res = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Failed to create invitation.");
        return;
      }
      setInviteResult(`Invitation link created: ${json.data.inviteUrl}`);
      setInviteEmail("");
    } catch {
      setError("Network error while creating invitation.");
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Invite Staff or Administrator</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleInvite}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="inviteEmail">Institutional Email</Label>
              <Input
                id="inviteEmail"
                type="email"
                placeholder="staff@institution.edu"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
            </div>
            <div className="w-full space-y-1.5 sm:w-48">
              <Label htmlFor="inviteRole">Role</Label>
              <select
                id="inviteRole"
                value={inviteRole}
                onChange={(e) =>
                  setInviteRole(
                    e.target.value as "faculty" | "maintenance" | "admin"
                  )
                }
                className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 py-2 text-sm text-[#17231F]"
              >
                <option value="maintenance">Maintenance</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <Button type="submit" variant="primary">
              Create Invitation
            </Button>
          </form>
          {inviteResult && (
            <p className="mt-3 rounded-lg border border-[#DCE5E0] bg-[#EAF3FF] px-3 py-2 text-xs text-[#17231F]">
              {inviteResult}
            </p>
          )}
          {error && (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Institutional Memberships ({memberships.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {memberships.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <p className="font-medium text-[#17231F]">{m.userFullName}</p>
                    <p className="text-xs text-[#52635D]">{m.userEmail}</p>
                  </TableCell>
                  <TableCell className="capitalize">{m.role}</TableCell>
                  <TableCell>
                    <StatusBadge
                      status={
                        m.status === "active"
                          ? "active"
                          : m.status === "pending_approval"
                            ? "pending_approval"
                            : "closed"
                      }
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {m.status !== "active" && (
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={busyId === m.id}
                          onClick={() => updateMember(m.id, { status: "active" })}
                        >
                          Approve
                        </Button>
                      )}
                      {m.status === "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === m.id}
                          onClick={() =>
                            updateMember(m.id, { status: "suspended" })
                          }
                        >
                          Suspend
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
