import { getUsers } from "@/lib/mongo";

export async function findOrCreateUser(
    provider: string,
    providerAccountId: string,
    name: string | null,
    email: string | null,
    image: string | null
) {
    const users = await getUsers();

    await users.createIndex(
        { provider: 1, providerAccountId: 1 },
        { unique: true },
        {}
    );

    const user = await users.findOneAndUpdate(
        { provider, providerAccountId },
        {
            $setOnInsert: {
                provider,
                providerAccountId,
                name,
                email,
                image,
                createdAt: new Date(),
            },
        },
        {
            upsert: true,
            returnDocument: "after",
        }
    );

    if (!user) {
        throw new Error("Failed to persist user");
    }

    return user;
}