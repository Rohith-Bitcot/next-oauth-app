"use client";
import { useSession, signIn, signOut } from "next-auth/react";

export default function LoginBtn() {
  const { data: session } = useSession();

  if (session) {
    return (
      <div className="p-4 border rounded shadow-sm">
        <p>Signed in as {session.user?.email}</p>
        {/* If you requested an image scope, it might be here */}
        {session.user?.image && (
          <img
            src={session.user.image}
            alt="User"
            className="w-10 h-10 rounded-full"
          />
        )}
        <button
          onClick={() => signOut()}
          className="mt-2 px-4 py-2 bg-red-500 text-white rounded"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <p>Not signed in</p>
      <button
        onClick={() => signIn("azure-ad", { callbackUrl: "/dashboard" })}
        className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
      >
        Sign in with Microsoft
      </button>
    </div>
  );
}
