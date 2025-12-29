"use client";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from "next/image";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const handleLogout = async () => {
    const tenantId = session?.tenantId || "common";
    const postLogoutRedirectUri = window.location.origin;
    const logoutUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/logout?post_logout_redirect_uri=${encodeURIComponent(
      postLogoutRedirectUri
    )}`;

    // First sign out of NextAuth
    await signOut({ redirect: false });

    // Then redirect to Microsoft logout
    window.location.href = logoutUrl;
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
          <p className="text-xl font-semibold text-gray-700">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Header */}
      <header className="relative border-b border-indigo-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-xl bg-gradient-to-r from-red-500 to-pink-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-95"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Welcome Card */}
        <div className="mb-10 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-10 text-white shadow-2xl">
          <div className="flex items-center gap-8">
            {session.user?.image ? (
              <Image
                src={session.user.image}
                alt="User avatar"
                width={96}
                height={96}
                className="rounded-full border-4 border-white/40 shadow-2xl"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/40 bg-white/20 text-4xl font-bold shadow-2xl backdrop-blur-sm">
                {session.user?.name?.charAt(0) ||
                  session.user?.email?.charAt(0) ||
                  "U"}
              </div>
            )}
            <div>
              <h2 className="text-4xl font-extrabold">
                Welcome back{session.user?.name ? `, ${session.user.name}` : ""}
                !
              </h2>
              <p className="mt-3 text-xl text-indigo-100">
                You are successfully authenticated with Azure AD
              </p>
            </div>
          </div>
        </div>
        User Information Cards
        <div>
          <h3>Session Details</h3>
          <div>
            <pre>{JSON.stringify(session, null, 2)}</pre>
          </div>
        </div>
      </main>
    </div>
  );
}
