import { protectPage } from '@/lib/checkRole';
import LogoutButton from '../../components/LogoutButton';


export default async function UserPage() {
  const session = await protectPage(['user', 'agent', 'admin', 'superadmin']);

  return (
    <main className="p-6">
      <h1 className="text-3xl font-bold">User Dashboard</h1>
      <p>Welcome {session.user.name} ({session.user.role})</p>
       <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Welcome, User!</h1>
      <LogoutButton />
    </div>
    </main>
  );
}
