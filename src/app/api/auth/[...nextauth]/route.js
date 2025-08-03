// pages/api/auth/[...nextauth].js
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcrypt';
import dbConnect from '../../../lib/mongodb';
import User from '../../../models/User';
import Agent from '../../../models/Agent';

export const authOptions = {
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/login',
    error: '/',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        await dbConnect();

        const user = await User.findOne({ email: credentials.email });
        if (!user) {
          throw new Error('No user found with this email');
        }

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) {
          throw new Error('Invalid password');
        }

        let agentData = {};
        if (user.role === 'agent') {
          const agent = await Agent.findOne({ userId: user._id }).lean();
          if (agent) {
            agentData = {
              licenseNumber: agent.licenseNumber,
              agencyName: agent.agencyName,
              phoneNumber: agent.phoneNumber,
            };
          }
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          ...agentData,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        Object.keys(user).forEach((key) => {
          token[key] = user[key];
        });
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        Object.keys(token).forEach((key) => {
          session.user[key] = token[key];
        });
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
