'use client';

// import './globals.css';
import Sidebar from './components/sidebar';
import Navbar from './components/navbar';
// import { AuthProvider } from '../contexts/AuthContext';
import { SessionProvider, useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function AppContent({ children }) {
  const [menuOpen, setMenuOpen] = useState(false); // For mobile hamburger
const [menuCollapsed, setMenuCollapsed] = useState(false); // For desktop collapse
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const loading = status === 'loading';

  




  // For protected routes, show sidebar and navbar
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
     
<Sidebar 
  isOpen={menuOpen} 
  onToggle={() => setMenuOpen(!menuOpen)}
  isCollapsed={menuCollapsed}
  onToggleCollapse={() => setMenuCollapsed(!menuCollapsed)}
/>
      
      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Navbar */}
        <Navbar />
        
        {/* Page content */}
        <main className="flex-1 p-6 overflow-x-hidden">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <SessionProvider>
          
            <AppContent>
              {children}
            </AppContent>
        
        </SessionProvider>
      </body>
    </html>
  );
}