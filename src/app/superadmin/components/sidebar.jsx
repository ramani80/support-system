// 'use client';

// import { useState } from 'react';
// import Link from 'next/link';
// import { usePathname } from 'next/navigation';
// import { cn } from '../../../lib/utils';
// import { Button } from '../../../components/ui/button';
// import {
//   LayoutDashboard,
//   Users,
//   Ticket,
//   LineChart,
//   Settings,
//   Bot,
//   BookOpen,
//   ShieldCheck,
//   AppWindow,
//   ChevronLeft,
//   ChevronRight,
//   Building2
// } from 'lucide-react';

// const Sidebar = ({ isCollapsed, onToggle }) => {
//   const pathname = usePathname();

//   const menuItems = [
//     { href: '/superadmin', icon: LayoutDashboard, label: 'Dashboard' },
//     { href: '/superadmin/contacts', icon: Users, label: 'Contacts' },
//     { href: '/superadmin/company', icon: Building2, label: 'Company' },
//     { href: '/superadmin/tickets', icon: Ticket, label: 'Tickets' },
//     // { href: '/reports', icon: LineChart, label: 'Reports' },
//     // { href: '/settings', icon: Settings, label: 'Settings' },
//     // { href: '/automation', icon: Bot, label: 'Automation' },
//     { href: '/superadmin/solutions', icon: BookOpen, label: 'Solutions' },
//     { href: '/superadmin/settings', icon: ShieldCheck, label: 'Settings' },
//   ];

//   const bottomMenuItems = [
//     { href: '/superadmin/apps', icon: AppWindow, label: 'Apps' },
//   ];

//   return (
//     <div
//       className={cn(
//         "flex flex-col h-screen bg-slate-800 text-white transition-all duration-300 border-r border-slate-700 sticky top-0 left-0",
//         isCollapsed ? "w-16" : "w-60"
//       )}
//     >
//       {/* Header */}
//       <div className="p-4 flex items-center justify-between">
//         <div className="flex items-center">
//           <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold">
//             H
//           </div>
//           {!isCollapsed && (
//             <span className="ml-2 font-semibold text-lg truncate">
//               Bizdesk
//             </span>
//           )}
//         </div>
//         <Button
//           variant="ghost"
//           size="icon"
//           onClick={onToggle}
//           className={cn(
//             "text-slate-400 hover:text-white hover:bg-slate-700",
//             isCollapsed && "ml-auto"
//           )}
//         >
//           {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
//         </Button>
//       </div>

//       <div className="h-px bg-slate-700" />

//       {/* Main Menu */}
//       <div className="flex-grow py-2">
//         <nav className="space-y-1">
//           {menuItems.map((item) => {
//             const Icon = item.icon;
//             const isActive = pathname === item.href;
//             return (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={cn(
//                   "flex items-center px-3 py-2 text-sm font-medium transition-colors",
//                   isCollapsed ? "justify-center" : "justify-start",
//                   isActive
//                     ? "bg-blue-600 text-white border-r-2 border-blue-400"
//                     : "text-slate-300 hover:bg-slate-700 hover:text-white"
//                 )}
//               >
//                 <Icon className={cn("h-5 w-5 flex-shrink-0", !isCollapsed && "mr-3")} />
//                 {!isCollapsed && <span className="truncate">{item.label}</span>}
//               </Link>
//             );
//           })}
//         </nav>
//       </div>

//       <div className="h-px bg-slate-700" />

//       {/* Bottom Menu */}
//       <div className="py-2">
//         <nav className="space-y-1">
//           {bottomMenuItems.map((item) => {
//             const Icon = item.icon;
//             const isActive = pathname === item.href;
//             return (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={cn(
//                   "flex items-center px-3 py-2 text-sm font-medium transition-colors",
//                   isCollapsed ? "justify-center" : "justify-start",
//                   isActive
//                     ? "bg-blue-600 text-white border-r-2 border-blue-400"
//                     : "text-slate-300 hover:bg-slate-700 hover:text-white"
//                 )}
//               >
//                 <Icon className={cn("h-5 w-5 flex-shrink-0", !isCollapsed && "mr-3")} />
//                 {!isCollapsed && <span className="truncate">{item.label}</span>}
//               </Link>
//             );
//           })}
//         </nav>
//       </div>
//     </div>
//   );
// };


// export default Sidebar;
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../../lib/utils';
import { Button } from '../../../components/ui/button';
import {
  LayoutDashboard,
  Users,
  Ticket,
  LineChart,
  Settings,
  Bot,
  BookOpen,
  ShieldCheck,
  AppWindow,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Building2
} from 'lucide-react';

const Sidebar = ({ isOpen, onToggle, isCollapsed, onToggleCollapse }) => {
  const pathname = usePathname();

  const menuItems = [
    { href: '/superadmin', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/superadmin/contacts', icon: Users, label: 'Contacts' },
    { href: '/superadmin/company', icon: Building2, label: 'Company' },
    { href: '/superadmin/tickets', icon: Ticket, label: 'Tickets' },
    // { href: '/reports', icon: LineChart, label: 'Reports' },
    // { href: '/settings', icon: Settings, label: 'Settings' },
    // { href: '/automation', icon: Bot, label: 'Automation' },
    { href: '/superadmin/solutions', icon: BookOpen, label: 'Solutions' },
    { href: '/superadmin/settings', icon: ShieldCheck, label: 'Settings' },
  ];

  const bottomMenuItems = [
    { href: '/superadmin/apps', icon: AppWindow, label: 'Apps' },
  ];

  return (
    <>
      {/* Hamburger Button - Mobile only */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 bg-slate-800 text-white hover:bg-slate-700 hover:text-white lg:hidden"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Overlay - Mobile only */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "h-screen bg-slate-800 text-white transition-all duration-300 border-r border-slate-700 z-40",
          "flex flex-col",
          // Mobile behavior
          "fixed top-0 left-0 w-60",
          isOpen ? "translate-x-0" : "-translate-x-full",
          // Desktop behavior
          "lg:relative lg:translate-x-0 lg:sticky lg:top-0",
          isCollapsed ? "lg:w-16" : "lg:w-60"
        )}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold">
              H
            </div>
            {(!isCollapsed || window.innerWidth < 1024) && (
              <span className="ml-2 font-semibold text-lg truncate">
                Bizdesk
              </span>
            )}
          </div>
          
          {/* Mobile close button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="text-slate-400 hover:text-white hover:bg-slate-700 lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>

          {/* Desktop collapse button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className={cn(
              "text-slate-400 hover:text-white hover:bg-slate-700 hidden lg:flex",
              isCollapsed && "ml-auto"
            )}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <div className="h-px bg-slate-700" />

        {/* Main Menu */}
        <div className="flex-grow py-2">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              const showLabel = !isCollapsed || window.innerWidth < 1024;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onToggle} // Close mobile menu when item is clicked
                  className={cn(
                    "flex items-center px-3 py-2 text-sm font-medium transition-colors",
                    isCollapsed && window.innerWidth >= 1024 ? "justify-center" : "justify-start",
                    isActive
                      ? "bg-blue-600 text-white border-r-2 border-blue-400"
                      : "text-slate-300 hover:bg-slate-700 hover:text-white"
                  )}
                  title={isCollapsed ? item.label : undefined} // Tooltip for collapsed state
                >
                  <Icon className={cn("h-5 w-5 flex-shrink-0", showLabel && "mr-3")} />
                  {showLabel && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="h-px bg-slate-700" />

        {/* Bottom Menu */}
        <div className="py-2">
          <nav className="space-y-1">
            {bottomMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              const showLabel = !isCollapsed || window.innerWidth < 1024;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onToggle} // Close mobile menu when item is clicked
                  className={cn(
                    "flex items-center px-3 py-2 text-sm font-medium transition-colors",
                    isCollapsed && window.innerWidth >= 1024 ? "justify-center" : "justify-start",
                    isActive
                      ? "bg-blue-600 text-white border-r-2 border-blue-400"
                      : "text-slate-300 hover:bg-slate-700 hover:text-white"
                  )}
                  title={isCollapsed ? item.label : undefined} // Tooltip for collapsed state
                >
                  <Icon className={cn("h-5 w-5 flex-shrink-0", showLabel && "mr-3")} />
                  {showLabel && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
};

export default Sidebar;