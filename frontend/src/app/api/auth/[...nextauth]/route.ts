import NextAuth from "next-auth";
import { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { Session } from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
  }
}

interface ApiToken {
  access_token: string;
  token_type: string;
}

interface AuthorizeUser {
  id: string;
  email: string;
  jwt: string; 
}

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<AuthorizeUser | null> {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/token`, {
            method: 'POST',
            body: new URLSearchParams({ 
              username: credentials?.email || '', 
              password: credentials?.password || '' 
            }),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          });

          const data: ApiToken = await res.json();

          if (res.ok && data.access_token) {
            return { 
              id: credentials?.email || 'admin', 
              email: credentials?.email || 'admin', 
              jwt: data.access_token 
            };
          } else {
            return null; // Login failed
          }
        } catch (e) {
          console.error("Authorize error:", e);
          return null; // Error
        }
      },
    }),
  ],

  pages: {
    signIn: '/', 
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (user as AuthorizeUser).jwt;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
});

export { handler as GET, handler as POST };

