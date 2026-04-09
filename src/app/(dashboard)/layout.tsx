'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  ClipboardList, 
  LifeBuoy, 
  LogOut 
} from 'lucide-react';
import { NotificationBell } from '@/components/NotificationBell';
import { useRealtimeNotifications, requestBrowserNotificationPermission } from '@/hooks/useRealtimeNotifications';
import { useNotification } from '@/context/NotificationContext';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { getUnreadCountByCategory } = useNotification();

  // Setup real-time notifications
  useRealtimeNotifications();

  // Request browser notification permission on first load
  useEffect(() => {
    requestBrowserNotificationPermission();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      // Force full page reload to clear all cached data and redirect to login
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
      // Still redirect on error
      window.location.href = '/login';
    }
  };

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, category: null },
    { name: 'Products', href: '/dashboard/products', icon: Package, category: null },
    { name: 'Orders', href: '/dashboard/orders', icon: ShoppingCart, category: 'order' },
    { name: 'Surveys', href: '/dashboard/surveys', icon: ClipboardList, category: 'survey' },
    { name: 'Support', href: '/dashboard/support', icon: LifeBuoy, category: 'support' },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <Link href="/dashboard" className="text-xl font-bold text-[#FF5A5A]">SolventZ</Link>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            const notificationCount = item.category ? getUnreadCountByCategory(item.category) : 0;
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                  isActive 
                    ? 'bg-red-50 text-[#FF5A5A]' 
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center">
                  <item.icon className={`mr-3 h-5 w-5 flex-shrink-0 ${isActive ? 'text-[#FF5A5A]' : 'text-gray-400'}`} />
                  {item.name}
                </div>
                {notificationCount > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold leading-none text-white transform translate-x-0 bg-red-600 rounded-full">
                    {notificationCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5 text-gray-400" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sm:px-8">
          <div className="md:hidden">
            <span className="text-xl font-bold text-[#FF5A5A]">SolventZ</span>
          </div>
          <div className="flex items-center gap-4">
            <NotificationBell />
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6 sm:p-8 bg-gray-50">
          {children}
        </div>
      </main>
    </div>
  );
}
