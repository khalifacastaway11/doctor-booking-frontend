"use client";

import { api } from "@/lib/api";
import Navbar from "@/components/layout/Navbar";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  Star,
  Phone,
  Mail,
  Award,
  CheckCircle,
} from "lucide-react";

type Slot = {
  id: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
};

type Doctor = {
  id: string;
  speciality: string;
  city: string;
  price: number;
  bio?: string;
  clinicAddress: string;
  user: {
    name: string;
    email: string;
  };
  slots: Slot[];
};

export default function DoctorDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingMessage, setBookingMessage] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [userReview, setUserReview] = useState<any>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await api.get(`/doctors/${id}`);
        setDoctor(res.data.doctor);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDoctor();

    const user = localStorage.getItem("user");
    if (user) {
      const parsed = JSON.parse(user);
      setUserRole(parsed.role);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      //fetch reviews
      const fetchReviews = async () => {
        try {
          const res = await api.get(`/reviews/doctor/${id}`);
          setReviews(res.data.reviews);
          setAvgRating(res.data.averageRating);
          setTotalReviews(res.data.totalReviews);
        } catch (err) {
          console.error(err);
        }
      };
      fetchReviews();

      //if logged in as patient, check if they have review
      const user = localStorage.getItem("user");
      if (user) {
        const parsed = JSON.parse(user);
        if (parsed.role === "PATIENT") {
          api
            .get(`reviews/my/${id}`)
            .then((res) => setUserReview(res.data.review))
            .catch(() => {});
        }
      }
    }
  }, [id]);

  const handleSubmitReview = async () => {
    setSubmitting(true);
    try {
      await api.post("/reviews", { doctorId: id, rating, comment });
      //refresh review
      const res = await api.get(`/reviews/doctor/${id}`);
      setReviews(res.data.reviews);
      setAvgRating(res.data.averageRating);
      setTotalReviews(res.data.totalReviews);
      setShowReviewForm(false);
      setRating(5);
      setComment("");
    } catch (err: any) {
      alert(err?.response?.data?.message || "failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBook = async (slot: Slot) => {
    if (!userRole) {
      router.push("/login");
      return;
    }
    if (userRole !== "PATIENT") {
      setBookingMessage(
        "Only patients can book appointments. Please register as a patient.",
      );
      return;
    }

    setIsBooking(true);
    setBookingMessage("");
    try {
      const res = await api.post("/appointments", {
        slotId: slot.id,
        notes: `Booked via web - ${new Date().toLocaleString()}`,
      });
      setBookingMessage(res.data.message || "Appointment booked successfully!");
      // Refresh doctor data to update slots
      const updated = await api.get(`/doctors/${id}`);
      setDoctor(updated.data.doctor);
      setSelectedSlot(null);
    } catch (err: any) {
      console.error("BOOK ERROR:", err);
      setBookingMessage(
        err?.response?.data?.message || "Booking failed. Please try again.",
      );
    } finally {
      setIsBooking(false);
    }
  };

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

  if (!doctor) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800">
              Doctor not found
            </h2>
            <button
              onClick={() => router.push("/doctors")}
              className="mt-4 rounded-xl bg-indigo-600 px-6 py-2 text-white"
            >
              Back to Doctors
            </button>
          </div>
        </div>
      </>
    );
  }

  const availableSlots = doctor.slots.filter((slot) => !slot.isBooked);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-linear-to-b from-gray-50 to-white py-10">
        <div className="mx-auto max-w-7xl px-4">
          {/* Back button */}
          <button
            onClick={() => router.back()}
            className="mb-6 flex items-center gap-2 text-sm text-indigo-600 hover:underline"
          >
            ← Back to doctors
          </button>

          {/* Doctor Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden rounded-3xl bg-white shadow-lg"
          >
            <div className="relative h-48 bg-linear-to-r from-indigo-600 to-cyan-600 sm:h-64">
              <div className="absolute inset-0 bg-black/20" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <h1 className="text-3xl font-bold">{doctor.user.name}</h1>
                <p className="text-lg opacity-90">{doctor.speciality}</p>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap gap-6 border-b pb-6">
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="h-5 w-5 text-indigo-600" />
                  <span>{doctor.city}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <DollarSign className="h-5 w-5 text-indigo-600" />
                  <span>{doctor.price} EGP per consultation</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Award className="h-5 w-5 text-indigo-600" />
                  <span>Verified Doctor</span>
                </div>
              </div>
              <div className="mt-6">
                <h2 className="text-xl font-semibold text-gray-900">About</h2>
                <p className="mt-2 text-gray-700">
                  {doctor.bio ||
                    "Experienced doctor dedicated to providing quality healthcare. Committed to patient well-being and professional excellence."}
                </p>
              </div>
              <div className="mt-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Clinic Address
                </h2>
                <p className="mt-2 text-gray-700">{doctor.clinicAddress}</p>
              </div>
            </div>
          </motion.div>

          {/* Booking Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mt-10 rounded-3xl bg-white p-6 shadow-lg sm:p-8"
          >
            <div className="mb-6 flex items-center gap-3">
              <Calendar className="h-7 w-7 text-indigo-600" />
              <h2 className="text-2xl font-bold text-gray-900">
                Available Appointments
              </h2>
            </div>

            {bookingMessage && (
              <div
                className={`mb-6 rounded-xl p-4 ${
                  bookingMessage.includes("success")
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {bookingMessage}
              </div>
            )}

            {availableSlots.length === 0 ? (
              <div className="rounded-xl bg-gray-50 p-8 text-center">
                <p className="text-gray-600">
                  No available slots at the moment. Please check back later.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {availableSlots.map((slot, idx) => (
                  <motion.div
                    key={slot.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`rounded-2xl border p-4 transition-all ${
                      selectedSlot?.id === slot.id
                        ? "border-indigo-600 bg-indigo-50 shadow-md"
                        : "border-gray-200 hover:border-indigo-300 hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-gray-700">
                      <Clock className="h-4 w-4 text-indigo-600" />
                      <span className="font-medium">
                        {new Date(slot.startTime).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      {new Date(slot.endTime).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <button
                      onClick={() => setSelectedSlot(slot)}
                      className="mt-3 w-full rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Select
                    </button>
                  </motion.div>
                ))}
              </div>
            )}

            {selectedSlot && (
              <div className="mt-8 rounded-xl border border-indigo-200 bg-indigo-50 p-5">
                <h3 className="font-semibold text-indigo-900">
                  Confirm Booking
                </h3>
                <p className="mt-1 text-sm text-indigo-700">
                  You are booking an appointment on{" "}
                  {new Date(selectedSlot.startTime).toLocaleString()}
                </p>
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => setSelectedSlot(null)}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleBook(selectedSlot)}
                    disabled={isBooking}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {isBooking ? "Booking..." : "Confirm Appointment"}
                  </button>
                </div>
              </div>
            )}
          </motion.div>

          {/* Reviews Section */}
          <div className="mt-10 rounded-3xl bg-white p-6 shadow-lg sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Patient Reviews
                  {totalReviews > 0 && (
                    <span className="ml-2 text-sm font-normal text-gray-500">
                      ({totalReviews})
                    </span>
                  )}
                </h2>
                {totalReviews > 0 && (
                  <div className="mt-1 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-5 w-5 ${
                          star <= avgRating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      {avgRating.toFixed(1)} out of 5
                    </span>
                  </div>
                )}
              </div>
              {!userReview && !showReviewForm && (
                <button
                  onClick={() => setShowReviewForm(true)}
                  className="rounded-xl border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  Write a Review
                </button>
              )}
            </div>

            {showReviewForm && (
              <div className="mt-6 rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold">Share your experience</h3>
                <div className="mt-3 flex gap-1">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button key={r} onClick={() => setRating(r)}>
                      <Star
                        className={`h-6 w-6 ${
                          r <= rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your review (optional)"
                  rows={3}
                  className="mt-3 w-full rounded-lg border border-gray-200 p-2 text-sm"
                />
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={handleSubmitReview}
                    disabled={submitting}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit"}
                  </button>
                  <button
                    onClick={() => setShowReviewForm(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-4">
              {reviews.length === 0 && !showReviewForm && (
                <p className="text-gray-500">
                  No reviews yet. Be the first to review!
                </p>
              )}
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="border-b border-gray-100 pb-4 last:border-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="font-semibold text-gray-800">
                        {review.patient.name}
                      </div>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-1 text-sm text-gray-600">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Additional Info / Testimonials (optional) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-10 rounded-3xl bg-white p-6 shadow-lg sm:p-8"
          >
            <h2 className="text-xl font-semibold text-gray-900">
              Why book with {doctor.user.name}?
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex gap-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-gray-700">Experienced professional</span>
              </div>
              <div className="flex gap-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-gray-700">Modern clinic equipment</span>
              </div>
              <div className="flex gap-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-gray-700">Flexible scheduling</span>
              </div>
              <div className="flex gap-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-gray-700">
                  Online booking & reminders
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </>
  );
}
