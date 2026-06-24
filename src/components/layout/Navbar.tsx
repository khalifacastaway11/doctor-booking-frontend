"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";

type User = {
  name: string;
  email: string;
  role: "PATIENT" | "DOCTOR" | "ADMIN";
};

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem("user");
    if (rawUser) setUser(JSON.parse(rawUser));

    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/90 shadow-md backdrop-blur"
          : "bg-white/80 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="text-2xl font-bold bg-linear-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent"
        >
        MediBook
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/doctors"
            className="text-sm font-medium text-gray-700 hover:text-indigo-600"
          >
            Doctors
          </Link>
          <Link
            href="/my-appointments"
            className="text-sm font-medium text-gray-700 hover:text-indigo-600"
          >
            My Appointments
          </Link>
          {user?.role === "DOCTOR" && (
            <Link
              href="/doctor/dashboard"
              className="text-sm font-medium text-gray-700 hover:text-indigo-600"
            >
              Dashboard
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">{user.name}</span>
              <button
                onClick={handleLogout}
                className="rounded-full bg-linear-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:scale-105"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-linear-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Login
            </Link>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden"
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="bg-white px-4 pb-4 pt-2 shadow-lg md:hidden">
          <nav className="flex flex-col gap-3">
            <Link
              href="/doctors"
              className="text-sm font-medium text-gray-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              Doctors
            </Link>
            <Link
              href="/my-appointments"
              className="text-sm font-medium text-gray-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              My Appointments
            </Link>
            {user?.role === "DOCTOR" && (
              <Link
                href="/doctor/dashboard"
                className="text-sm font-medium text-gray-700"
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
            )}
            {user ? (
              <>
                <span className="text-sm text-gray-600">{user.name}</span>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-full bg-linear-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-linear-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-center text-sm font-semibold text-white"
              >
                Login
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
