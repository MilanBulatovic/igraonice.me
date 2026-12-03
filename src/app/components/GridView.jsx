"use client";

import React from "react";
import { useTranslation } from "@/i18n/useTranslation";
import PlayroomCard from "./PlayroomCard";
import { PlayroomCardSkeleton } from "./SkeletonLoader";
import LottieInteractive from "./LottieInteractive.jsx";
import { LOTTIE } from "@/lottie";

export default function GridView({
  playrooms,
  isLoadingPlayrooms,
  isLoadingMore,
  hasMore,
  observerTarget,
  onPlayroomClick,
  onFavoriteToggle,
  isFavorite,
}) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
        {isLoadingPlayrooms ? (
          // Show skeleton loaders while loading/filtering
          Array.from({ length: 8 }).map((_, index) => (
            <PlayroomCardSkeleton key={`skeleton-${index}`} />
          ))
        ) : playrooms.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-8">
            <LottieInteractive mode="loop" src={LOTTIE.logo} />
            
            <p className="text-gray-600 text-lg">{t("common.messages.noPlayroomsFound")}</p>
            {/* <p className="text-gray-400 text-sm mt-2">{t("common.messages.makeSureApproved")}</p> */}
           
          </div>
        ) : (
          playrooms.map((playroom) => (
            <PlayroomCard
              key={playroom.id}
              playroom={{
                ...playroom,
                image: playroom.image,
                firstImage: playroom.image,
                isFirstVideo: playroom.isFirstVideo,
              }}
              onClick={() => onPlayroomClick(playroom)}
              onFavoriteToggle={() => onFavoriteToggle(playroom.id)}
              isFavorite={isFavorite(playroom.id)}
            />
          ))
        )}
      </div>
      
      {/* Infinite scroll trigger and loading indicator */}
      {!isLoadingPlayrooms && playrooms.length > 0 && (
        <div ref={observerTarget} className="mt-8 flex justify-center">
          {isLoadingMore ? (
            <div className="flex items-center space-x-2 text-gray-600">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600"></div>
              <span>{t("common.messages.loadingMore")}</span>
            </div>
          ) : hasMore ? (
            <div className="text-gray-500 text-sm">
              {t("common.messages.scrollToLoad")}
            </div>
          ) : (
            <div className="text-gray-500 text-sm">
              {t("common.messages.noMorePlayrooms")}
            </div>
          )}
        </div>
      )}
    </>
  );
}

