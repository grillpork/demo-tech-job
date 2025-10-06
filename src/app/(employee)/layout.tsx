"use client";
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { Briefcase, ListPlus, Warehouse, History, Siren } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const employeeMenuItems = [
  { href: '/employee', label: 'My Jobs', icon: Briefcase },
  { href: '/employee/new-jobs', label: 'New Jobs', icon: ListPlus },
  { href: '/employee/inventory', label: 'Inventory Request', icon: Warehouse },
  { href: '/employee/history', label: 'Completed Jobs', icon: History },
  { href: '/employee/report-problem', label: 'Report a Problem', icon: Siren },
];

const fetchMe = async () => {
  const { data } = await api.get('/users/me');
  return data;
};

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, isLoading, isError } = useQuery({ queryKey: ['me'], queryFn: fetchMe });

  useEffect(() => {
    if (!isLoading && (isError || user?.role !== 'employee')) {
      router.push('/login');
    }
  }, [user, isLoading, isError, router]);
  
  if (isLoading || !user) {
    return <div className="flex h-screen items-center justify-center">Loading & Verifying Access...</div>;
  }

  return (
    // ✅ 1. เปลี่ยน div หลักให้เป็น flex-row (หรือ flex เฉยๆ)
    <div className="flex min-h-screen w-full bg-muted/40">
      <Sidebar menuItems={employeeMenuItems} user={user} />
      {/* ✅ 2. สร้าง div ครอบ Header และ main content */}
      <div className="flex flex-col flex-1">
        <Header menuItems={employeeMenuItems} />
        <main className="flex-1 p-4 sm:px-6 sm:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}