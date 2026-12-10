import type { ObjectId } from "mongodb";

export type User = {
    _id: ObjectId;
    provider: string;
    providerAccountId: string;

    name: string | null;
    email: string | null;
    image: string | null;

    createdAt: Date;
};