"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  };

  return (
    <>
      <Navbar />
      <main className="overflow-hidden">
        {/* Hero Section with animated gradient */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-linear-to-br from-indigo-50 via-white to-cyan-50">
          <div className="absolute inset-0 bg-grid-black/[0.02] bg-size[50px_50px]" />
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-7xl px-4 py-32 text-center sm:py-40">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
            >
              <motion.div variants={fadeInUp}>
                <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-800 mb-6">
                  🩺 Trusted by 10,000+ patients
                </span>
              </motion.div>
              <motion.h1
                variants={fadeInUp}
                className="text-5xl font-extrabold tracking-tight text-gray-900 sm:text-7xl"
              >
                Book doctor appointments{" "}
                <span className="bg-linear-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
                  in seconds
                </span>
              </motion.h1>
              <motion.p
                variants={fadeInUp}
                className="mx-auto mt-6 max-w-2xl text-xl text-gray-600"
              >
                Find the best doctors, check real-time availability, and book
                your next appointment instantly. Your health, simplified.
              </motion.p>
              <motion.div
                variants={fadeInUp}
                className="mt-10 flex flex-wrap justify-center gap-4"
              >
                <Link
                  href="/doctors"
                  className="rounded-full bg-linear-to-r from-indigo-600 to-cyan-600 px-8 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                >
                  Find a Doctor
                </Link>
                {!isLoggedIn && (
                  <Link
                    href="/register"
                    className="rounded-full border border-gray-300 bg-white px-8 py-3 text-sm font-semibold text-gray-800 shadow-sm transition-all hover:scale-105 hover:bg-gray-50"
                  >
                    Create Account
                  </Link>
                )}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Features Section with glass cards */}
        <section className="py-24 bg-white">
          <div className="mx-auto max-w-7xl px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Why choose DoctorBooking?
              </h2>
              <p className="mt-3 text-lg text-gray-600">
                Modern, fast, and secure healthcare booking platform
              </p>
            </div>
            <div className="mt-16 grid gap-8 md:grid-cols-3">
              {features.map((feature, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  className="group rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-all hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="text-4xl">{feature.icon}</div>
                  <h3 className="mt-4 text-xl font-semibold text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-gray-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-gray-50 py-24">
          <div className="mx-auto max-w-7xl px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                Loved by patients and doctors
              </h2>
            </div>
            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="rounded-2xl bg-white p-6 shadow-md"
                >
                  <p className="text-gray-600">"{t.text}"</p>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-linear-to-br from-indigo-400 to-cyan-400" />
                    <div>
                      <p className="font-semibold">{t.name}</p>
                      <p className="text-sm text-gray-500">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24">
          <div className="mx-auto max-w-4xl rounded-3xl bg-linear-to-r from-indigo-600 to-cyan-600 px-6 py-16 text-center text-white shadow-xl sm:px-12">
            <h2 className="text-3xl font-bold">
              Ready to simplify your health?
            </h2>
            <p className="mt-3 text-indigo-100">
              Join thousands of users already booking appointments effortlessly.
            </p>
            <div className="mt-8">
              <Link
                href={isLoggedIn ? "/doctors" : "/register"}
                className="inline-block rounded-full bg-white px-8 py-3 text-sm font-semibold text-indigo-600 transition-all hover:scale-105 hover:shadow-lg"
              >
                {isLoggedIn ? "Find a Doctor" : "Get Started Free"}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

const features = [
  {
    icon: "🔍",
    title: "Smart Search",
    description:
      "Filter doctors by speciality, city, or price to find your perfect match.",
  },
  {
    icon: "📅",
    title: "Instant Booking",
    description: "See real-time availability and book appointments in seconds.",
  },
  {
    icon: "🔔",
    title: "Reminders",
    description:
      "Get email and SMS reminders so you never miss an appointment.",
  },
];

const testimonials = [
  {
    text: "I found a specialist in minutes and booked online. The process was smooth and fast!",
    name: "Sarah Ahmed",
    role: "Patient",
  },
  {
    text: "As a doctor, managing my schedule has never been easier. My patients love the system.",
    name: "Dr. Mahmoud",
    role: "Cardiologist",
  },
  {
    text: "The platform is intuitive and reliable. Highly recommend for clinics.",
    name: "Nour Clinic",
    role: "Healthcare Provider",
  },
];
