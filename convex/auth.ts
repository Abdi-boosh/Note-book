import { Password } from "@convex-dev/auth/providers/Password";
import { convexAuth } from "@convex-dev/auth/server";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({
      profile(params) {
        const email = String(params.email ?? "").trim().toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
          throw new Error("Please enter a valid email address.");
        }
        const rawName =
          typeof params.name === "string" ? params.name.trim().slice(0, 100) : "";
        return {
          email,
          ...(rawName ? { name: rawName } : {}),
        };
      },
      validatePasswordRequirements(password: string) {
        if (!password || password.length < 8) {
          throw new Error("Password must be at least 8 characters long.");
        }
      },
    }),
  ],
});
