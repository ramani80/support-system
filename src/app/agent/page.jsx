import { protectPage } from '@/lib/checkRole';
import LogoutButton from '../../components/LogoutButton';


export default async function AgentPage() {
  const session = await protectPage(['agent', 'admin', 'superadmin']);

  return (
    <main className="p-6">
      <h1 className="text-3xl font-bold">Agent Dashboard</h1>
      <p>Welcome {session.user.name} ({session.user.role})</p>
      <LogoutButton />
    </main>
  );
}
