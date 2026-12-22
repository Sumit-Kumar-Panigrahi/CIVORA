import { Wrench } from "lucide-react";
import { CivoraLogo } from "@/components/shared/civora-logo";

export default function MaintenanceModePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF8] px-4 text-center">
      <CivoraLogo className="mb-8" />
      <div className="max-w-md rounded-2xl border border-[#DCE5E0] bg-white p-8 shadow-2xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]">
          <Wrench className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
          Scheduled Maintenance
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#17231F]">
          Civora is currently undergoing maintenance
        </h1>
        <p className="mt-2 text-sm text-[#52635D]">
          We are applying platform updates to keep campus operations reliable.
          Please check back shortly.
        </p>
      </div>
    </div>
  );
}
