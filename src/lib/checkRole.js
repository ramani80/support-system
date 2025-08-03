import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';

/**
 * Protects a page by requiring login + allowed roles.
 * @param {Array<string>} allowedRoles - roles that are allowed on this page
 */
export async function protectPage(allowedRoles) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/login');
  }

  if (!allowedRoles.includes(session.user.role)) {
    redirect('/not-authorized');
  }

  return session; // return session so page can use it
}
