"use client";

import * as React from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface FormValues {
  name: string;
  email: string;
  institution: string;
  role: string;
  enquiryType: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  institution: "",
  role: "administrator",
  enquiryType: "demo",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Frontend-validated institutional enquiry form.
 * Explicitly operates in Phase 2 demonstration mode without backend dispatch.
 */
export function ContactEnquiryForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submittedPreview, setSubmittedPreview] = React.useState(false);

  const validate = (data: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    if (data.name.trim().length < 2) {
      nextErrors.name = "Please enter your full name (at least 2 characters).";
    }
    if (!EMAIL_PATTERN.test(data.email.trim())) {
      nextErrors.email = "Please enter a valid institutional email address.";
    }
    if (data.institution.trim().length < 2) {
      nextErrors.institution = "Please enter your institution or campus name.";
    }
    if (data.message.trim().length < 15) {
      nextErrors.message =
        "Please provide at least 15 characters describing your enquiry.";
    }
    return nextErrors;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setSubmittedPreview(false);
      return;
    }
    setSubmittedPreview(true);
  };

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Card>
      <CardHeader className="space-y-3">
        <CardTitle className="text-xl">Institutional Enquiry Form</CardTitle>
        <div className="flex items-start gap-2.5 rounded-lg border border-[#BFDBFE] bg-[#EAF3FF] p-3 text-xs text-[#17231F]">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            <strong>Phase 2 Demonstration Notice:</strong> This form validates
            your inputs locally in the browser and does not dispatch or store
            enquiries on a server yet.
          </p>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-name">Full Name</Label>
              <Input
                id="contact-name"
                value={values.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Dr. Ananya Rao"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
              {errors.name && (
                <p id="contact-name-error" className="text-xs text-[#B91C1C]">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact-email">Institutional Email</Label>
              <Input
                id="contact-email"
                type="email"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="name@institution.edu"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "contact-email-error" : undefined
                }
              />
              {errors.email && (
                <p id="contact-email-error" className="text-xs text-[#B91C1C]">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-institution">
                Institution / University
              </Label>
              <Input
                id="contact-institution"
                value={values.institution}
                onChange={(e) => updateField("institution", e.target.value)}
                placeholder="Your University or College"
                aria-invalid={Boolean(errors.institution)}
                aria-describedby={
                  errors.institution ? "contact-institution-error" : undefined
                }
              />
              {errors.institution && (
                <p
                  id="contact-institution-error"
                  className="text-xs text-[#B91C1C]"
                >
                  {errors.institution}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact-role">Your Role</Label>
              <Select
                id="contact-role"
                value={values.role}
                onChange={(e) => updateField("role", e.target.value)}
              >
                <option value="administrator">Campus Administrator</option>
                <option value="faculty">Faculty / Department Head</option>
                <option value="operations">Operations / Maintenance Lead</option>
                <option value="it">IT / Systems Team</option>
                <option value="other">Other</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-type">Enquiry Type</Label>
            <Select
              id="contact-type"
              value={values.enquiryType}
              onChange={(e) => updateField("enquiryType", e.target.value)}
            >
              <option value="demo">Institutional Demo Walkthrough</option>
              <option value="deployment">Campus Deployment Discussion</option>
              <option value="architecture">Technical &amp; PS-01 Enquiry</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-message">Enquiry Details</Label>
            <Textarea
              id="contact-message"
              rows={4}
              value={values.message}
              onChange={(e) => updateField("message", e.target.value)}
              placeholder="Share your campus structure, operational priorities, or questions..."
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? "contact-message-error" : undefined
              }
            />
            {errors.message && (
              <p id="contact-message-error" className="text-xs text-[#B91C1C]">
                {errors.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button type="submit" variant="primary">
              Validate Demonstration Form
            </Button>
            {submittedPreview && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setValues(INITIAL_VALUES);
                  setSubmittedPreview(false);
                }}
              >
                Clear Form
              </Button>
            )}
          </div>

          {submittedPreview && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-lg border border-[#2F9E72]/40 bg-[#E8F7F0] p-4 text-sm text-[#145C45]"
            >
              <p className="font-semibold">
                Form validated locally (Demonstration Only — Not Sent)
              </p>
              <p className="mt-1 text-xs text-[#17231F]">
                Thank you, {values.name}. No enquiry was transmitted because
                backend submission is scheduled for a later phase.
              </p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
