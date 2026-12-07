import type { Plugin } from 'vite';

/**
 * @lottiefiles/dotlottie-react calls loadAnimation(animationId ?? "") on every
 * mount. When the prop is omitted that loads id "", and the player logs
 * "Failed to load animation with id:".
 */
export function fixDotlottieEmptyAnimationId(): Plugin {
  return {
    name: 'fix-dotlottie-empty-animation-id',
    transform(code, id) {
      if (!id.includes('@lottiefiles/dotlottie-react') || !code.includes('loadAnimation')) {
        return null;
      }

      const next = code.replace(
        /([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)+)\??\.loadAnimation\(([A-Za-z_$][\w$]*)\?\?``\)/g,
        '(typeof $2===`string`&&$2!==``?$1?.loadAnimation($2):void 0)',
      );

      if (next === code) return null;
      return { code: next, map: null };
    },
  };
}
