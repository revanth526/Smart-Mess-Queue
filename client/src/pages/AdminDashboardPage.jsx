import { lazy, Suspense, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { OperationalOverviewBar } from '../components/admin/OperationalOverviewBar.jsx';
import { AppShell } from '../components/common/AppShell.jsx';
import {
  CalendarIcon,
  ChartBarIcon,
  SettingsIcon,
  StarIcon,
  TicketIcon,
  UtensilsIcon,
} from '../components/common/Icons.jsx';

// Lazy-load heavy admin tab components — only the active tab's code is fetched.
const MessSettingsTab = lazy(() =>
  import('../components/admin/MessSettingsTab.jsx').then((m) => ({ default: m.MessSettingsTab })),
);
const MenuItemsTab = lazy(() =>
  import('../components/admin/MenuItemsTab.jsx').then((m) => ({ default: m.MenuItemsTab })),
);
const DailyMenuTab = lazy(() =>
  import('../components/admin/DailyMenuTab.jsx').then((m) => ({ default: m.DailyMenuTab })),
);
const LiveQueueTab = lazy(() =>
  import('../components/admin/LiveQueueTab.jsx').then((m) => ({ default: m.LiveQueueTab })),
);
const FoodWasteTab = lazy(() =>
  import('../components/admin/FoodWasteTab.jsx').then((m) => ({ default: m.FoodWasteTab })),
);
const AdminFeedbackTab = lazy(() =>
  import('../components/admin/AdminFeedbackTab.jsx').then((m) => ({ default: m.AdminFeedbackTab })),
);

/** Minimal inline fallback – shown while a tab chunk is being fetched. */
function TabSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-48 rounded-lg bg-mess-raised" />
      <div className="h-40 rounded-xl bg-mess-surface border border-mess-border shadow-[0_1px_2px_rgba(29,41,57,0.05)]" />
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('menus');

  const navItems = [
    { id: 'queue', label: 'Live Service & Queue', icon: TicketIcon },
    { id: 'menus', label: 'Daily Menus & Slots', icon: CalendarIcon },
    { id: 'items', label: 'Menu Items Catalog', icon: UtensilsIcon },
    { id: 'waste', label: 'Food Waste & Analytics', icon: ChartBarIcon },
    { id: 'feedback', label: 'Student Feedback & Ratings', icon: StarIcon },
    { id: 'mess', label: 'Mess Settings & Timings', icon: SettingsIcon },
  ];

  return (
    <AppShell
      portalTitle="Smart Mess Admin"
      portalSubtitle="Mess, Queue & Food Waste"
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={setActiveTab}
      user={user}
      onLogout={logout}
    >
      <div className="space-y-6 animate-enter-calm">
        {/* Operational Overview KPI summary */}
        <OperationalOverviewBar />

        {/* Tab Content */}
        <Suspense fallback={<TabSkeleton />}>
          {activeTab === 'queue' && <LiveQueueTab />}
          {activeTab === 'menus' && <DailyMenuTab />}
          {activeTab === 'items' && <MenuItemsTab />}
          {activeTab === 'waste' && <FoodWasteTab />}
          {activeTab === 'feedback' && <AdminFeedbackTab />}
          {activeTab === 'mess' && <MessSettingsTab />}
        </Suspense>
      </div>
    </AppShell>
  );
}
