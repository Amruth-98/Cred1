import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  ClipboardCheck,
  FilePlus2,
  FileSearch,
  FolderKanban,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  ScanText,
  ScrollText,
  ShieldCheck,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useCredSure } from '../services/credSureStore';
import type { UserRole } from '../types/credsure';
import { CredSureLogo } from './CredSureLogo';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

function getNavItems(role: UserRole): NavItem[] {
  if (role === 'institution') {
    return [
      {
        label: 'Dashboard',
        to: '/institution',
        icon: <LayoutDashboard className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Academic Records',
        to: '/institution/records',
        icon: <FolderKanban className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Add New Record',
        to: '/institution/add-record',
        icon: <FilePlus2 className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Verification Requests',
        to: '/institution/requests',
        icon: <ClipboardCheck className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Further Verification',
        to: '/institution/further-verification',
        icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Faculty Directory',
        to: '/institution/faculty',
        icon: <Users className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Profile',
        to: '/institution/profile',
        icon: <UserCircle2 className="h-4 w-4 shrink-0" />,
      },
    ];
  }

  if (role === 'agency') {
    return [
      {
        label: 'Dashboard',
        to: '/agency',
        icon: <LayoutDashboard className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Verify Certificate',
        to: '/agency/verify',
        icon: <ShieldCheck className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'OCR Certificate Upload',
        to: '/agency/ocr',
        icon: <ScanText className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Verification History',
        to: '/agency/history',
        icon: <History className="h-4 w-4 shrink-0" />,
      },
      {
        label: 'Profile',
        to: '/agency/profile',
        icon: <UserCircle2 className="h-4 w-4 shrink-0" />,
      },
    ];
  }

  return [
    {
      label: 'Dashboard',
      to: '/admin',
      icon: <LayoutDashboard className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'User Management',
      to: '/admin/users',
      icon: <Users className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'Institutions',
      to: '/admin/institutions',
      icon: <Building2 className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'Verification Records',
      to: '/admin/records',
      icon: <FileSearch className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'Audit Logs',
      to: '/admin/audit-logs',
      icon: <ScrollText className="h-4 w-4 shrink-0" />,
    },
    {
      label: 'Profile',
      to: '/admin/profile',
      icon: <UserCircle2 className="h-4 w-4 shrink-0" />,
    },
  ];
}

function formatRoleLabel(role: UserRole): string {
  if (role === 'institution') return 'Educational Institution';
  if (role === 'agency') return 'Verification Agency';
  return 'Administrator';
}

interface DashboardLayoutProps {
  title: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardLayout({
  title,
  headerRight,
  children,
}: DashboardLayoutProps) {
  const { currentUser, logout } = useCredSure();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!currentUser) return null;

  const navItems = getNavItems(currentUser.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B1433] border-r border-[#26336B]">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-[#26336B]/70">
          <div className="flex items-center gap-2.5">
            <CredSureLogo size={28} />
            <div>
              <div className="font-sora text-[17px] font-bold tracking-tight text-white leading-none">
                CredSure
              </div>
              <div className="font-fraunces italic text-[11px] text-[#D4A84B] mt-0.5">
                Trust, verified.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="md:hidden rounded-lg p-1 text-[#A9B4D6] hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main navigation" className="px-2.5 py-4 flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={
                item.to === '/admin' ||
                item.to === '/institution' ||
                item.to === '/agency'
              }
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#1B2552] text-white border border-[#26336B]'
                    : 'text-[#A9B4D6] hover:bg-[#1B2552]/50 hover:text-white border border-transparent'
                }`
              }
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Role Indicator & Logout */}
      <div className="border-t border-[#26336B]/70 p-3 flex flex-col gap-2.5">
        <div className="rounded-[10px] border border-[#26336B] bg-[#111A3D] px-3 py-2.5">
          <div className="text-[11px] font-medium text-[#D4A84B]">
            {formatRoleLabel(currentUser.role)}
          </div>
          <div className="mt-0.5 truncate text-[12px] font-semibold text-white">
            {currentUser.name}
          </div>
          <div className="truncate text-[11px] text-[#A9B4D6]">
            {currentUser.organization}
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-[10px] border border-[#26336B] bg-[#060B1E] px-3 py-2 text-[13px] font-medium text-[#C7D0EA] transition-colors hover:bg-[#1B2552] hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#060B1E] text-white flex flex-col md:flex-row">
      {/* Desktop Fixed Sidebar (~210-220px) */}
      <aside className="hidden md:block md:w-[216px] md:shrink-0 md:sticky md:top-0 md:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[230px] h-full">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-[#26336B]/80 bg-[#060B1E]/95 backdrop-blur-sm px-4 py-2.5 md:px-6 md:py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="md:hidden rounded-[10px] border border-[#26336B] bg-[#0B1433] p-2 text-[#C7D0EA] hover:text-white shrink-0"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <h1 className="font-sora text-[18px] sm:text-[22px] md:text-[24px] font-bold tracking-tight text-white truncate">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {headerRight ? (
                <div className="hidden sm:flex items-center gap-3">
                  {headerRight}
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => navigate(`/${currentUser.role}/profile`)}
                className="hidden sm:flex items-center gap-2 rounded-[10px] border border-[#26336B] bg-[#111A3D] px-3 py-1.5 text-left transition-colors hover:bg-[#1B2552]"
              >
                <UserCircle2 className="h-4 w-4 text-[#D4A84B] shrink-0" aria-hidden="true" />
                <span className="text-[12px] font-medium text-[#C7D0EA] whitespace-nowrap">
                  {currentUser.name}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 md:p-6">
          <div className="mx-auto max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
