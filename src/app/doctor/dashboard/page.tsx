"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Building,
  Stethoscope,
  User,
  Mail,
  CheckCircle,
  XCircle,
  PlusCircle,
  TrendingUp,
  FileText,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import { api } from "@/lib/api";

type User = { id: string; name: string; email: string; role: string };
type Slot = {
  id: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
};
type Doctor = {
  id: string;
  speciality: string;
  bio?: string;
  city: string;
  clinicAddress: string;
  price: number;
  user: { id: string; name: string; email: string };
};

export default function DoctorDashboardPage() {
  const router = useRouter();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return router.push("/login");

      const meRes = await api.get("/auth/me");
      const user = meRes.data.user;
      if (user.role !== "DOCTOR") return router.push("/doctors");

      const doctorsRes = await api.get("/doctors");
      const myDoctor = doctorsRes.data.doctors.find(
        (d: Doctor) => d.user.id === user.id,
      );
      if (!myDoctor) return router.push("/doctor/create-profile");

      setDoctor(myDoctor);
      // Use the endpoint that returns ALL slots for the doctor (including booked)
      const slotsRes = await api.get("/slots/my");
      setSlots(slotsRes.data.slots || []);
    } catch (err: any) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("token");
        router.push("/login");
      }
      setMessage(err?.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setMessage("");
    try {
      if (!date || !startTime || !endTime) {
        setMessage("Please fill all slot fields");
        return;
      }
      await api.post("/slots", { date, startTime, endTime });
      setMessage("Slot created successfully!");
      setDate("");
      setStartTime("");
      setEndTime("");
      await loadDashboard(); // refresh slots
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Failed to create slot");
    } finally {
      setCreating(false);
    }
  };

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return {
      date: date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      full: date.toLocaleString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const bookedCount = slots.filter((s) => s.isBooked).length;
  const availableCount = slots.filter((s) => !s.isBooked).length;
  const totalEarnings = bookedCount * (doctor?.price || 0);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Doctor Dashboard
            </h1>
            <p className="text-gray-600">
              Manage your schedule and track performance
            </p>
          </div>

          {message && (
            <div
              className={`mb-6 rounded-xl p-4 ${message.includes("success") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
            >
              {message}
            </div>
          )}

          {/* Stats Cards */}
          <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <Calendar className="h-8 w-8 text-indigo-600" />
                <span className="text-2xl font-bold text-gray-800">
                  {slots.length}
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-500">Total Slots</p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <span className="text-2xl font-bold text-gray-800">
                  {bookedCount}
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-500">Booked Appointments</p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <Clock className="h-8 w-8 text-amber-600" />
                <span className="text-2xl font-bold text-gray-800">
                  {availableCount}
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-500">Available Slots</p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <TrendingUp className="h-8 w-8 text-emerald-600" />
                <span className="text-2xl font-bold text-gray-800">
                  {totalEarnings} EGP
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-500">Total Earnings</p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Profile Card - Enhanced Clarity */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <User className="h-5 w-5 text-indigo-600" /> Profile Information
              </h2>
              <div className="mt-4 space-y-3">
                <div className="flex items-start gap-3 text-gray-700">
                  <User className="h-4 w-4 mt-0.5 text-indigo-500" />
                  <div>
                    <span className="font-medium">Name:</span>{" "}
                    {doctor?.user.name}
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-700">
                  <Mail className="h-4 w-4 mt-0.5 text-indigo-500" />
                  <div>
                    <span className="font-medium">Email:</span>{" "}
                    {doctor?.user.email}
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-700">
                  <Stethoscope className="h-4 w-4 mt-0.5 text-indigo-500" />
                  <div>
                    <span className="font-medium">Speciality:</span>{" "}
                    {doctor?.speciality}
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-700">
                  <MapPin className="h-4 w-4 mt-0.5 text-indigo-500" />
                  <div>
                    <span className="font-medium">City:</span> {doctor?.city}
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-700">
                  <Building className="h-4 w-4 mt-0.5 text-indigo-500" />
                  <div>
                    <span className="font-medium">Clinic:</span>{" "}
                    {doctor?.clinicAddress}
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-700">
                  <DollarSign className="h-4 w-4 mt-0.5 text-indigo-500" />
                  <div>
                    <span className="font-medium">Price:</span> {doctor?.price}{" "}
                    EGP
                  </div>
                </div>
                {doctor?.bio && (
                  <div className="flex items-start gap-3 text-gray-700">
                    <FileText className="h-4 w-4 mt-0.5 text-indigo-500" />
                    <div>
                      <span className="font-medium">Bio:</span> {doctor.bio}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Create Slot Form - Improved Layout */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-indigo-600" /> Create New
                Slot
              </h2>
              <form onSubmit={handleCreateSlot} className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-xl bg-linear-to-r from-indigo-600 to-cyan-600 py-3 text-white font-semibold transition-all hover:scale-[1.02] disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Add Slot"}
                </button>
              </form>
            </div>
          </div>

          {/* Slots List - Enhanced Visibility */}
          <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-600" /> Your Appointment
              Slots
            </h2>
            {slots.length === 0 ? (
              <div className="mt-4 rounded-xl bg-gray-50 p-8 text-center text-gray-500">
                No slots created yet. Use the form above to add your
                availability.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {slots.map((slot) => {
                  const {
                    date: slotDate,
                    time: startTimeFormatted,
                    full: fullStart,
                  } = formatDateTime(slot.startTime);
                  const { time: endTimeFormatted } = formatDateTime(
                    slot.endTime,
                  );
                  return (
                    <div
                      key={slot.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-xl border border-gray-100 p-4 hover:shadow-md transition"
                    >
                      <div className="flex items-start gap-3">
                        <div className="bg-indigo-50 p-2 rounded-lg">
                          <Calendar className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            {slotDate}
                          </p>
                          <p className="text-sm text-gray-500">
                            {startTimeFormatted} – {endTimeFormatted}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 sm:mt-0 flex items-center gap-2">
                        {slot.isBooked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                            <XCircle className="h-3 w-3" /> Booked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                            <CheckCircle className="h-3 w-3" /> Available
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
