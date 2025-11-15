import { useLanguage } from './LanguageContext';

/**
 * Custom hook for translations
 * Usage: const { t } = useTranslation();
 *        t('common.buttons.signIn')
 */
export const useTranslation = () => {
  const { t } = useLanguage();
  return { t };
};

