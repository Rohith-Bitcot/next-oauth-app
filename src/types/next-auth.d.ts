import { DefaultSession } from "next-auth";

declare module "next-auth" {
  /**
   * Extends the built-in session types to include accessToken
   */
  interface Session {
    accessToken?: string;
    idToken?: string;
    refreshToken?: string;
    user: {
      id: string;
    } & DefaultSession["user"];
  }

  /**
   * Extends the built-in JWT types to include accessToken
   */
  interface JWT {
    accessToken?: string;
    idToken?: string;
    refreshToken?: string;
    id?: string;
  }
}
