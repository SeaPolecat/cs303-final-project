import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import {findOrCreateUser} from "@/lib/userStore";

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [Google, GitHub],
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({ token, account, user }) {
            if (account && user) {
                const dbUser = await findOrCreateUser(
                    account.provider,
                    account.providerAccountId,
                    user.name ?? null,
                    user.email ?? null,
                    user.image ?? null
                );

                token.userId = dbUser._id.toString();
            }

            return token;
        },

        async session({ session, token }) {
            // add app user field to session
            if (typeof token.userId === "string") {
                session.user.id = token.userId;
            }
            return session;
        },
    },
});