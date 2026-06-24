"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import Navbar from "@/components/layout/Navbar";
import {
  Calendar,
  Clock,
  XCircle,
  AlertCircle,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

type Appointment = {
  id: string;
  status: "BOOKED" | "CANCELLED" | "COMPLETED";
  notes?: string;
  doctor: {
    name: string;
    email: string;
  };
  slot: {
    startTime: string;
    endTime: string;
  };
};

type TabType = "upcoming" | "past" | "cancelled";

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filtered, setFiltered] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("upcoming");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [detailsTarget,setDetailsTarget] = useState<Appointment | null>(null)
  const fetchAppointments = async () => {
    try {
      const res = await api.get("/appointments/my");
      setAppointments(res.data.appointments || []);
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Compute counts
  const nowRef = React.useRef(new Date())
  const now = nowRef.current;
  const upcomingCount = appointments.filter(
    (a) => a.status === "BOOKED" && new Date(a.slot.startTime) > now,
  ).length;
  const pastCount = appointments.filter(
    (a) =>
      a.status === "COMPLETED" ||
      (a.status === "BOOKED" && new Date(a.slot.startTime) <= now),
  ).length;
  const cancelledCount = appointments.filter(
    (a) => a.status === "CANCELLED",
  ).length;

  
  // Filter and sort based on active tab
  useEffect(() => {
    const now = nowRef.current;
    let filteredList = [...appointments];
    if (activeTab === "upcoming") {
      filteredList = appointments.filter(
        (a) => a.status === "BOOKED" && new Date(a.slot.startTime) > now,
      );
      filteredList.sort(
        (a, b) =>
          new Date(a.slot.startTime).getTime() -
          new Date(b.slot.startTime).getTime(),
      );
    } else if (activeTab === "past") {
      filteredList = appointments.filter(
        (a) =>
          a.status === "COMPLETED" ||
          (a.status === "BOOKED" && new Date(a.slot.startTime) <= now),
      );
      filteredList.sort(
        (a, b) =>
          new Date(b.slot.startTime).getTime() -
          new Date(a.slot.startTime).getTime(),
      );
    } else {
      filteredList = appointments.filter((a) => a.status === "CANCELLED");
      filteredList.sort(
        (a, b) =>
          new Date(b.slot.startTime).getTime() -
          new Date(a.slot.startTime).getTime(),
      );
    }
    setFiltered(filteredList);
  }, [activeTab, appointments]);

  const handleCancel = async (appointment: Appointment) => {
    setCancelling(true);
    setMessage("");
    try {
      await api.patch(`/appointments/${appointment.id}/cancel`);
      setMessage("Appointment cancelled successfully");
      fetchAppointments();
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Cancel failed");
    } finally {
      setCancelling(false);
      setCancelTarget(null);
    }
  };

  const getStatusBadge = (status: string, startTime: string) => {
    const isPast = new Date(startTime) <= now;
    if (status === "CANCELLED") {
      return {
        label: "Cancelled",
        class: "bg-red-100 text-red-700 border-red-200",
      };
    }
    if (status === "COMPLETED" || (status === "BOOKED" && isPast)) {
      return {
        label: "Completed",
        class: "bg-green-100 text-green-700 border-green-200",
      };
    }
    return {
      label: "Upcoming",
      class: "bg-blue-100 text-blue-700 border-blue-200",
    };
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 py-10">
          <div className="mx-auto max-w-5xl px-4">
            <div className="mb-8 h-10 w-48 animate-pulse rounded bg-gray-200" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-40 animate-pulse rounded-2xl bg-gray-200"
                />
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-linear-to-b from-gray-50 to-white py-10">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900">
              My Appointments
            </h1>
            <p className="mt-2 text-gray-600">
              Manage and track your healthcare appointments
            </p>
          </div>

          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700"
              >
                {message}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tabs with counts */}
          <div className="mb-8 flex gap-2 border-b border-gray-200">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-all ${
                activeTab === "upcoming"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Upcoming
              {upcomingCount > 0 && (
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-600">
                  {upcomingCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("past")}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-all ${
                activeTab === "past"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Past
              {pastCount > 0 && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                  {pastCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("cancelled")}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-all ${
                activeTab === "cancelled"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Cancelled
              {cancelledCount > 0 && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                  {cancelledCount}
                </span>
              )}
            </button>
          </div>

          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-3xl bg-white p-12 text-center shadow-sm"
            >
              <CalendarDays className="mx-auto h-16 w-16 text-gray-300" />
              <h3 className="mt-4 text-xl font-semibold text-gray-700">
                No appointments found
              </h3>
              <p className="mt-2 text-gray-500">
                {activeTab === "upcoming"
                  ? "You don't have any upcoming appointments."
                  : activeTab === "past"
                    ? "No past appointments yet."
                    : "No cancelled appointments."}
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {filtered.map((appointment, idx) => {
                  const statusInfo = getStatusBadge(
                    appointment.status,
                    appointment.slot.startTime,
                  );
                  const isUpcoming = statusInfo.label === "Upcoming";
                  return (
                    <motion.div
                      key={appointment.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="mb-2 flex items-center gap-2">
                            <h2 className="text-xl font-bold text-gray-900">
                              {appointment.doctor.name}
                            </h2>
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusInfo.class}`}
                            >
                              {statusInfo.label}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">
                            {appointment.doctor.email}
                          </p>
                          <div className="mt-3 space-y-1 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-indigo-500" />
                              <span>
                                {formatDate(appointment.slot.startTime)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-indigo-500" />
                              <span>
                                {formatTime(appointment.slot.startTime)} -{" "}
                                {formatTime(appointment.slot.endTime)}
                              </span>
                            </div>
                            {appointment.notes && (
                              <div className="flex items-start gap-2">
                                <AlertCircle className="mt-0.5 h-4 w-4 text-gray-400" />
                                <span className="text-gray-500">
                                  Note: {appointment.notes}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {isUpcoming && (
                            <button
                              onClick={() => setCancelTarget(appointment)}
                              className="flex items-center gap-1 rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                              <XCircle className="h-4 w-4" />
                              Cancel
                            </button>
                          )}

                          {/* 👇 TEMPORARY TEST BUTTON – DELETE AFTER TESTING
                          {appointment.status === "BOOKED" && (
                            <button
                              onClick={async () => {
                                await api.patch(
                                  `/appointments/${appointment.id}/complete`,
                                );
                                fetchAppointments();
                              }}
                              className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700"
                            >
                              Mark Completed (test)
                            </button>
                          )} */}

                          <button
                            onClick={() => setDetailsTarget(appointment)}
                            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                          >
                            Details
                            <ChevronRight className="ml-1 inline h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-xl font-bold text-gray-900">
              Cancel Appointment
            </h3>
            <p className="mt-2 text-gray-600">
              Are you sure you want to cancel your appointment with{" "}
              <span className="font-semibold">{cancelTarget.doctor.name}</span>{" "}
              on {formatDate(cancelTarget.slot.startTime)} at{" "}
              {formatTime(cancelTarget.slot.startTime)}?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setCancelTarget(null)}
                className="flex-1 rounded-xl border border-gray-300 py-2 text-sm font-medium text-gray-700"
              >
                Keep
              </button>
              <button
                onClick={() => handleCancel(cancelTarget)}
                disabled={cancelling}
                className="flex-1 rounded-xl bg-red-600 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
      {/* Details Modal */}
      {detailsTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-xl font-bold text-gray-900">
              Appointment Details
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="font-medium text-gray-500">Doctor</p>
                <p className="text-gray-900">{detailsTarget.doctor.name}</p>
                <p className="text-gray-600">{detailsTarget.doctor.email}</p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Date & Time</p>
                <p className="text-gray-900">
                  {new Date(detailsTarget.slot.startTime).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Duration</p>
                <p className="text-gray-900">
                  {new Date(detailsTarget.slot.startTime).toLocaleTimeString(
                    [],
                    { hour: "2-digit", minute: "2-digit" },
                  )}{" "}
                  -{" "}
                  {new Date(detailsTarget.slot.endTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Status</p>
                <span
                  className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${
                    detailsTarget.status === "BOOKED"
                      ? "bg-blue-100 text-blue-700"
                      : detailsTarget.status === "CANCELLED"
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                  }`}
                >
                  {detailsTarget.status}
                </span>
              </div>
              {detailsTarget.notes && (
                <div>
                  <p className="font-medium text-gray-500">Notes</p>
                  <p className="text-gray-900">{detailsTarget.notes}</p>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setDetailsTarget(null)}
                className="rounded-xl bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
