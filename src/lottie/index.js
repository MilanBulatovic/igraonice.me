// Dve animacije: jedna za hover logo, druga za favorite burst.
// Zameni putanje ispod ako želiš druge fajlove (uvek `?url` za .lottie / .json).

// import logoLottieUrl from "./Jiggling Giraffe.lottie?url";
// import logoLottieUrl from "./Sample Animation.json?url";
import logoLottieUrl from "./Cat Crying emojiSticker animation.lottie?url";
import favoritesLottieUrl from "./Tiktok Heart.lottie?url";

/**
 * - `logo` → header hover (`LottieInteractive mode="hover" src={LOTTIE.logo}`)
 * - `favorites` → srce na kartici (`LottieInteractive mode="burst" src={LOTTIE.favorites}`)
 */
export const LOTTIE = {
  logo: logoLottieUrl,
  favorites: favoritesLottieUrl,
};

/** @deprecated koristi `LOTTIE.logo` */
export const HEADER_LOTTIE_SRC = LOTTIE.logo;
/** @deprecated koristi `LOTTIE.favorites` */
export const FAVORITE_LOTTIE_SRC = LOTTIE.favorites;
