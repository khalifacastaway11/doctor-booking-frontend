"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Filter, X, ChevronDown } from "lucide-react";
import { api } from "@/lib/api";
import Navbar from "@/components/layout/Navbar";

type Doctor = {
  id: string;
  speciality: string;
  city: string;
  price: number;
  bio?: string;
  user: { name: string; email: string };
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [cities, setCities] = useState<string[]>([]);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "price_asc" | "price_desc">(
    "name",
  );
  const [showFilters, setShowFilters] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch cities on mount
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await api.get("/doctors/cities");
        setCities(res.data.cities || []);
      } catch (err) {
        console.error("Failed to fetch cities:", err);
      }
    };
    fetchCities();
  }, []);

  // Fetch doctors whenever filters change
  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.append("search", debouncedSearch);
        if (selectedCity) params.append("city", selectedCity);
        if (priceMin) params.append("minPrice", priceMin);
        if (priceMax) params.append("maxPrice", priceMax);
        if (sortBy !== "name") params.append("sort", sortBy);

        const res = await api.get(`/doctors?${params.toString()}`);
        setDoctors(res.data.doctors || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [debouncedSearch, selectedCity, priceMin, priceMax, sortBy]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCity("");
    setPriceMin("");
    setPriceMax("");
    setSortBy("name");
  };

  const hasActiveFilters = searchTerm || selectedCity || priceMin || priceMax;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-10">
        <div className="mx-auto max-w-7xl px-4">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900">
              Find Your Doctor
            </h1>
            <p className="mt-2 text-gray-600">
              Search, filter, and book appointments with trusted doctors
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by doctor name or speciality..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <Filter className="h-4 w-4" />
              Filters
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showFilters ? "rotate-180" : ""}`}
              />
            </button>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    City
                  </label>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-indigo-500"
                  >
                    <option value="">All Cities</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Min Price (EGP)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 200"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Max Price (EGP)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 1000"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-indigo-500"
                  >
                    <option value="name">Name (A-Z)</option>
                    <option value="price_asc">Price (Low to High)</option>
                    <option value="price_desc">Price (High to Low)</option>
                  </select>
                </div>
              </div>
              {hasActiveFilters && (
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1 rounded-lg px-3 py-1 text-sm text-indigo-600 hover:bg-indigo-50"
                  >
                    <X className="h-3 w-3" /> Clear all filters
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Results count */}
          <div className="mb-4 flex justify-between text-sm text-gray-500">
            <span>
              {doctors.length} doctor{doctors.length !== 1 ? "s" : ""} found
            </span>
          </div>

          {/* Doctors Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
            </div>
          ) : doctors.length === 0 ? (
            <div className="rounded-xl bg-white p-12 text-center shadow-sm">
              <p className="text-gray-500">No doctors match your criteria.</p>
              <button
                onClick={clearFilters}
                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor, idx) => (
                <motion.div
                  key={doctor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {doctor.user.name}
                      </h2>
                      <p className="text-sm text-indigo-600">
                        {doctor.speciality}
                      </p>
                    </div>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                      {doctor.city}
                    </span>
                  </div>
                  <p className="mb-4 line-clamp-2 text-sm text-gray-600">
                    {doctor.bio ||
                      "Experienced doctor dedicated to providing quality healthcare."}
                  </p>
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-lg font-bold text-gray-900">
                      {doctor.price} EGP
                    </span>
                    <span className="text-sm text-gray-500">per consult</span>
                  </div>
                  <Link
                    href={`/doctors/${doctor.id}`}
                    className="block w-full rounded-xl bg-linear-to-r from-indigo-600 to-cyan-600 py-3 text-center text-sm font-semibold text-white transition-all hover:opacity-90"
                  >
                    View Profile
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
