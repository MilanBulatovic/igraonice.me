import useAuth from "@/utils/useAuth";
import { useTranslation } from "@/i18n/useTranslation";

function MainComponent() {
  const { t } = useTranslation();
  const { signOut } = useAuth();
  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
  };
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-xl">
        <h1 className="mb-8 text-center text-3xl font-bold text-gray-800">
          {t("navigation.signOut")}
        </h1>

        <button
          onClick={handleSignOut}
          className="w-full rounded-[0.4rem] bg-[#357AFF] px-4 py-3 text-base font-medium text-white transition-colors hover:bg-[#2E69DE] focus:outline-none focus:ring-2 focus:ring-[#357AFF] focus:ring-offset-2 disabled:opacity-50"
        >
          {t("navigation.signOut")}
        </button>
      </div>
    </div>
  );
}

export default MainComponent;
