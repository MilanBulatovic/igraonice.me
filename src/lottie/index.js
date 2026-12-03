// Dve animacije: jedna za hover logo, druga za favorite burst.
// Zameni putanje ispod ako želiš druge fajlove (uvek `?url` za .lottie / .json).

// import logoLottieUrl from "./Jiggling Giraffe.lottie?url";
import logoLottieUrl from "./skatergirl.lottie?url";
// import logoLottieUrl from "./Cat Crying emojiSticker animation.lottie?url";
import favoritesLottieUrl from "./Tiktok Heart.lottie?url";
import shopOpenLottieUrl from "./Store.lottie?url";
import footballLottieUrl from "./football.lottie?url";

/**
 * - `logo` → header hover (`LottieInteractive mode="hover" src={LOTTIE.logo}`)
 * - `favorites` → srce na kartici (`LottieInteractive mode="burst" src={LOTTIE.favorites}`)
 * - `shopOpen` → broj igraonica (`LottieInteractive mode="once"` ili eksplicitno `src={LOTTIE.shopOpen}`)
 * - `football` → prazna lista na početnoj (`LottieInteractive mode="loop" src={LOTTIE.football}`)
 */
export const LOTTIE = {
  logo: logoLottieUrl,
  favorites: favoritesLottieUrl,
  /** Pored broja igraonica u filter baru — zameni putanju po želji */
  countBadge: logoLottieUrl,
  shopOpen: shopOpenLottieUrl,
  football: footballLottieUrl,
};

/** @deprecated koristi `LOTTIE.logo` */
export const HEADER_LOTTIE_SRC = LOTTIE.logo;
/** @deprecated koristi `LOTTIE.favorites` */
export const FAVORITE_LOTTIE_SRC = LOTTIE.favorites;
