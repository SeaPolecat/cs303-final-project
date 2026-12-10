import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";
import {findOrCreateUser} from "@/lib/userStore";
import {randomUUID} from "node:crypto";

const Guest = Credentials({
    id: "guest",
    name: "Guest",

    credentials: {
        name: {
            label: "Nickname",
            type: "text",
        },
    },

    async authorize(credentials) {
        const name = credentials.name;

        if (typeof name !== "string") {
            return null;
        }

        const nickname = name.trim();

        if (!/^[A-Za-z0-9_-]{2,20}$/.test(nickname)) {
            return null;
        }

        return {
            id: `guest:${randomUUID()}`,
            name: nickname,
        };
    },
})

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [Google, GitHub, Guest],
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({ token, account, user }) {
            if (account && user) {
                if (account.provider === "guest") {
                    token.userId = user.id;
                    token.isGuest = true;
                } else {
                    const dbUser = await findOrCreateUser(
                        account.provider,
                        account.providerAccountId,
                        user.name ?? null,
                        user.email ?? null,
                        user.image ?? null
                    );

                    token.userId = dbUser._id.toString();
                    token.isGuest = false;
                }
            }

            return token;
        },

        async session({ session, token }) {
            if (typeof token.userId === "string") {
                session.user.id = token.userId;
            }

            session.user.isGuest = token.isGuest === true;

            return session;
        },
    },
});