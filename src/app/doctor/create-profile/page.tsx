"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Stethoscope,
  MapPin,
  Building,
  DollarSign,
  FileText,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import { api } from "@/lib/api";

export default function CreateDoctorProfilePage() {
  const router = useRouter();

  const [speciality, setSpeciality] = useState("");
  const [bio, setBio] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");
  const [city, setCity] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Check if user is logged in and is a doctor
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    // Optional: verify role via /auth/me
    const checkRole = async () => {
      try {
        const res = await api.get("/auth/me");
        if (res.data.user.role !== "DOCTOR") {
          router.push("/doctors");
        }
      } catch {
        router.push("/login");
      }
    };
    checkRole();
  }, [router]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!speciality.trim()) errors.speciality = "Speciality is required";
    if (!city.trim()) errors.city = "City is required";
    if (!clinicAddress.trim())
      errors.clinicAddress = "Clinic address is required";
    if (!price) errors.price = "Price is required";
    else if (Number(price) <= 0) errors.price = "Price must be greater than 0";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setMessage("");

    try {
      const res = await api.post("/doctors", {
        speciality,
        bio,
        clinicAddress,
        city,
        price: Number(price),
      });
      setMessage(res.data.message || "Profile created successfully!");
      // Redirect after short delay
      setTimeout(() => router.push("/doctor/dashboard"), 1500);
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Failed to create profile");
    } finally {
      setLoading(false);
    }
  };

  const formFields = [
    {
      id: "speciality",
      label: "Speciality",
      icon: Stethoscope,
      placeholder: "e.g., Cardiologist, Dermatologist",
      value: speciality,
      setter: setSpeciality,
      type: "text",
    },
    {
      id: "city",
      label: "City",
      icon: MapPin,
      placeholder: "e.g., Cairo, Alexandria",
      value: city,
      setter: setCity,
      type: "text",
    },
    {
      id: "clinicAddress",
      label: "Clinic Address",
      icon: Building,
      placeholder: "Full address of your clinic",
      value: clinicAddress,
      setter: setClinicAddress,
      type: "text",
    },
    {
      id: "price",
      label: "Consultation Price (EGP)",
      icon: DollarSign,
      placeholder: "e.g., 500",
      value: price,
      setter: setPrice,
      type: "number",
    },
  ];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-cyan-50 py-12">
        <div className="mx-auto max-w-3xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden rounded-3xl bg-white shadow-xl"
          >
            <div className="bg-linear-to-r from-indigo-600 to-cyan-600 px-6 py-8 text-white sm:px-8">
              <h1 className="text-3xl font-bold">Welcome, Doctor</h1>
              <p className="mt-2 text-indigo-100">
                Complete your profile to start accepting appointments
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8">
              {message && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`mb-6 flex items-center gap-2 rounded-xl p-4 ${
                    message.includes("success")
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {message.includes("success") ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <AlertCircle className="h-5 w-5" />
                  )}
                  <span>{message}</span>
                </motion.div>
              )}

              <div className="space-y-5">
                {formFields.map((field) => (
                  <div key={field.id}>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      {field.label}
                    </label>
                    <div className="relative">
                      <field.icon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                      <input
                        type={field.type}
                        placeholder={field.placeholder}
                        value={field.value}
                        onChange={(e) => field.setter(e.target.value)}
                        className={`w-full rounded-xl border ${
                          fieldErrors[field.id]
                            ? "border-red-500"
                            : "border-gray-200"
                        } py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200`}
                      />
                    </div>
                    {fieldErrors[field.id] && (
                      <p className="mt-1 text-xs text-red-500">
                        {fieldErrors[field.id]}
                      </p>
                    )}
                  </div>
                ))}

                {/* Bio textarea */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Bio (Optional)
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <textarea
                      placeholder="Tell patients about your experience, education, and approach"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={4}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-8 w-full rounded-xl bg-linear-to-r from-indigo-600 to-cyan-600 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl disabled:opacity-70"
              >
                {loading ? "Creating Profile..." : "Create Profile & Continue"}
              </button>

              <p className="mt-4 text-center text-xs text-gray-500">
                By creating a profile, you agree to our terms and privacy
                policy.
              </p>
            </form>
          </motion.div>
        </div>
      </main>
    </>
  );
}
