import NextAuth from "next-auth";
import AzureADProvider from "next-auth/providers/azure-ad";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    idToken?: string;
    refreshToken?: string;
    tenantId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    idToken?: string;
    refreshToken?: string;
    tenantId?: string;
  }
}

const authHandler = NextAuth({
  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID,
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log(">>> [SignIn Callback] Started", {
        userEmail: user?.email,
        provider: account?.provider,
      });
      console.log(">>> [SignIn Callback] Profile:", profile);
      return true;
    },
    async jwt({ token, account, user, profile }) {
      try {
        console.log(">>> [JWT Callback] Started", {
          hasAccount: !!account,
          hasUser: !!user,
          hasProfile: !!profile,
        });

        if (account) {
          console.log(
            ">>> [JWT Callback] Initial Sign-In Detected. Storing tokens."
          );
          token.accessToken = account.access_token;
          token.idToken = account.id_token;
          token.refreshToken = account.refresh_token;
          token.tenantId =
            (profile as { tid?: string })?.tid ||
            process.env.AZURE_AD_TENANT_ID ||
            "common";
          console.log(">>> [JWT Callback] Tokens stored:", {
            hasAccessToken: !!token.accessToken,
            hasIdToken: !!token.idToken,
            tenantId: token.tenantId,
          });
        }
        return token;
      } catch (error) {
        console.error(">>> [JWT Callback] ERROR:", error);
        return token;
      }
    },
    async session({ session, token }) {
      try {
        console.log(">>> [Session Callback] Started", { hasToken: !!token });
        session.accessToken = token.accessToken as string;
        session.idToken = token.idToken as string;
        session.refreshToken = token.refreshToken as string;
        session.tenantId = token.tenantId as string;
        console.log(">>> [Session Callback] Session enriched with tokens");
        return session;
      } catch (error) {
        console.error(">>> [Session Callback] ERROR:", error);
        return session;
      }
    },
    async redirect({ url, baseUrl }) {
      console.log(">>> [Redirect Callback]", { url, baseUrl });
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      try {
        const urlObj = new URL(url);
        if (urlObj.origin === baseUrl) return url;
      } catch (e) {
        console.error(">>> [Redirect Callback] URL parsing error:", e);
      }
      return baseUrl;
    },
  },
  session: {
    strategy: "jwt",
  },
  debug: true,
  logger: {
    error(code, metadata) {
      console.error("[NextAuth Logger ERROR]", code, metadata);
    },
    warn(code) {
      console.warn("[NextAuth Logger WARNING]", code);
    },
    debug(code, metadata) {
      console.log("[NextAuth Logger DEBUG]", code, metadata);
    },
  },
});

const handler = async (req: { url: string | URL }, res: never) => {
  const url = new URL(req.url);
  const authCode = url.searchParams.get("code");

  if (authCode) {
    console.log("AUTH-CODE:", authCode);

    console.log("\n" + "=".repeat(50));
    console.log("!!! DETECTED AUTHORIZATION CODE IN URL !!!");
    console.log("CODE:", authCode.substring(0, 30) + "...");
    console.log("TIMESTAMP:", new Date().toLocaleTimeString());
    console.log("=".repeat(50) + "\n");
  }

  return authHandler(req, res);
};

export { handler as GET, handler as POST };
