//src/app/auth/AuthShell.tsx
import { ReactNode } from "react";

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-linear-to-bar from-gray-50 via-white to-gray-100 px-4 py-10">
      <div className="mx-auto flex min-h-[80vh] max-w-6xl items-center justify-center">
        <div className="grid w-full items-center gap-10 lg:grid-cols-2">
          <div className="hidden lg:block">
            <div className="max-w-lg">
              <p className="mb-3 inline-block rounded-full border px-3 py-1 text-xs font-medium text-gray-600">
                Doctor Booking Platform
              </p>
              <h2 className="text-5xl font-bold leading-tight text-gray-900">
                Book doctor appointments with a clean modern workflow.
              </h2>
              <p className="mt-5 text-lg text-gray-600">
                Patients can browse doctors and book visits, while doctors can
                manage their profile and appointment slots.
              </p>
            </div>
          </div>

          <div className="flex justify-center">{children}</div>
        </div>
      </div>
    </div>
  );
}
