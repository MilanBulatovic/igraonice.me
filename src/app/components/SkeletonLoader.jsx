"use client";

import React from "react";

/**
 * Skeleton Loader Component with gradient shimmer effect
 */
export function SkeletonLoader({ className = "", variant = "default" }) {
  return (
    <div
      className={`animate-shimmer ${className}`}
    />
  );
}

/**
 * Playroom Card Skeleton
 */
export function PlayroomCardSkeleton() {
  return (
    <div className="group cursor-pointer">
      <div className="relative mb-3">
        <div className="aspect-square rounded-xl overflow-hidden">
          <SkeletonLoader className="w-full h-full" />
        </div>
        <div className="absolute top-3 right-3 p-2">
          <div className="w-6 h-6 rounded-full bg-white/70" />
        </div>
      </div>

      <div className="space-y-2">
        <SkeletonLoader className="h-5 w-3/4 rounded" />
        <div className="flex items-center space-x-1">
          <SkeletonLoader className="h-4 w-4 rounded" />
          <SkeletonLoader className="h-4 w-12 rounded" />
        </div>
        <SkeletonLoader className="h-4 w-full rounded" />
        <SkeletonLoader className="h-4 w-2/3 rounded" />
        <SkeletonLoader className="h-4 w-1/2 rounded" />
        <div className="pt-1">
          <SkeletonLoader className="h-5 w-16 rounded" />
        </div>
      </div>
    </div>
  );
}

/**
 * Text Skeleton
 */
export function TextSkeleton({ lines = 1, className = "" }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLoader
          key={i}
          className={`h-4 rounded ${
            i === lines - 1 ? "w-3/4" : "w-full"
          }`}
        />
      ))}
    </div>
  );
}

/**
 * Avatar Skeleton
 */
export function AvatarSkeleton({ size = 8 }) {
  return (
    <SkeletonLoader
      className={`w-${size} h-${size} rounded-full`}
    />
  );
}

/**
 * Button Skeleton
 */
export function ButtonSkeleton({ width = "w-24" }) {
  return (
    <SkeletonLoader className={`h-10 ${width} rounded-xl`} />
  );
}

/**
 * Profile Page Skeleton
 */
export function ProfilePageSkeleton() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="mb-8">
            <SkeletonLoader className="h-10 w-64 rounded mb-2" />
            <SkeletonLoader className="h-6 w-96 rounded" />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
            {/* Profile Header */}
            <div className="flex items-center space-x-6 mb-8 pb-8 border-b border-gray-200">
              <SkeletonLoader className="w-24 h-24 rounded-full" />
              <div className="flex-1">
                <SkeletonLoader className="h-8 w-48 rounded mb-2" />
                <SkeletonLoader className="h-4 w-64 rounded" />
              </div>
              <SkeletonLoader className="h-10 w-32 rounded-xl" />
            </div>

            {/* Form Fields */}
            <div className="space-y-6">
              <div>
                <SkeletonLoader className="h-4 w-24 rounded mb-2" />
                <SkeletonLoader className="h-12 w-full rounded-xl" />
              </div>
              <div>
                <SkeletonLoader className="h-4 w-32 rounded mb-2" />
                <SkeletonLoader className="h-12 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Host Form Page Skeleton
 */
export function HostFormSkeleton() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="mb-8">
            <SkeletonLoader className="h-10 w-64 rounded mb-2" />
            <SkeletonLoader className="h-6 w-96 rounded" />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
            <div className="space-y-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i}>
                  <SkeletonLoader className="h-4 w-32 rounded mb-2" />
                  <SkeletonLoader className="h-12 w-full rounded-xl" />
                </div>
              ))}
              <div>
                <SkeletonLoader className="h-4 w-40 rounded mb-2" />
                <SkeletonLoader className="h-32 w-full rounded-xl" />
              </div>
              <div>
                <SkeletonLoader className="h-4 w-48 rounded mb-4" />
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <SkeletonLoader key={i} className="h-16 rounded-xl" />
                  ))}
                </div>
              </div>
              <SkeletonLoader className="h-12 w-48 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Playroom Detail Page Skeleton
 */
export function PlayroomDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      {/* Image Gallery - Hero Section - Full Width */}
      <div className="w-full mb-8">
        {/* Desktop Grid Layout */}
        <div className="hidden md:block">
          <div className="grid grid-cols-2 gap-2 rounded-none" style={{ height: "80vh" }}>
            {/* Left side - Full height main image */}
            <div className="relative overflow-hidden rounded-lg h-full w-full">
              <SkeletonLoader className="w-full h-full rounded-lg" />
            </div>
            
            {/* Right side - 2x2 grid for 4 smaller images */}
            <div className="grid grid-cols-2 gap-2 h-full">
              <div className="relative overflow-hidden rounded-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                <SkeletonLoader className="w-full h-full rounded-lg" />
              </div>
              <div className="relative overflow-hidden rounded-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                <SkeletonLoader className="w-full h-full rounded-lg" />
              </div>
              <div className="relative overflow-hidden rounded-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                <SkeletonLoader className="w-full h-full rounded-lg" />
              </div>
              <div className="relative overflow-hidden rounded-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                <SkeletonLoader className="w-full h-full rounded-lg" />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Slider */}
        <div className="md:hidden relative">
          <div className="relative w-full" style={{ height: "400px" }}>
            <SkeletonLoader className="w-full h-full rounded-xl" />
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-2">
            <SkeletonLoader className="h-8 w-48 rounded mb-4" />
            <div className="space-y-3 mb-8">
              <SkeletonLoader className="h-4 w-full rounded" />
              <SkeletonLoader className="h-4 w-full rounded" />
              <SkeletonLoader className="h-4 w-3/4 rounded" />
            </div>

            <SkeletonLoader className="h-8 w-48 rounded mb-4" />
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonLoader key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="border border-gray-200 rounded-xl p-6">
              <SkeletonLoader className="h-8 w-32 rounded mb-4" />
              <SkeletonLoader className="h-12 w-full rounded-xl mb-4" />
              <div className="space-y-3">
                <SkeletonLoader className="h-4 w-full rounded" />
                <SkeletonLoader className="h-4 w-2/3 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

