import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import getMongoClientPromise from "./mongodb";

export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    CredentialsProvider({
      name: "Owner",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (
          typeof credentials?.email !== "string" ||
          typeof credentials?.password !== "string" ||
          !credentials.email ||
          !credentials.password ||
          credentials.email.length > 254 ||
          Buffer.byteLength(credentials.password, "utf8") > 72
        ) return null;

        const client = await getMongoClientPromise();
        const database = client.db();
        const email = credentials.email.trim().toLowerCase();
        const admin = await database.collection("admins").findOne({
          _id: email,
          role: "owner",
        });

        if (!admin) return null;

        const windowMs = 15 * 60 * 1000;
        const windowId = Math.floor(Date.now() / windowMs);
        const attemptId = `${email}:${windowId}`;
        const attempts = database.collection("adminLoginAttempts");
        await attempts.updateOne(
          { _id: attemptId },
          {
            $setOnInsert: { expiresAt: new Date((windowId + 2) * windowMs) },
            $inc: { count: 1 },
          },
          { upsert: true },
        );

        const attemptRecord = await attempts.findOne({ _id: attemptId });
        if (attemptRecord.count > 10) return null;
        if (!(await compare(credentials.password, admin.passwordHash))) return null;

        await attempts.deleteOne({ _id: attemptId });

        return { id: admin._id, email: admin._id, role: admin.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub;
        session.user.role = token.role;
      }
      return session;
    },
  },
};
