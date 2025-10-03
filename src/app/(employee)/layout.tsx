"use client";
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Sidebar from '@/components/Sidebar';

// ฟังก์ชันดึงข้อมูลโปรไฟล์ตัวเอง
const fetchMe = async () => {
  const { data } = await api.get('/users/me');
  return data;
};

// const employeeMenuItems = [
//   { href: '/employee', label: 'My Jobs' },
//    { href: '/employee/new-jobs', label: 'New Jobs' },
//   { href: '/employee/inventory', label: 'Inventory Request' },
//   { href: '/employee/history', label: 'Completed Jobs' },
//   { href: '/employee/report-problem', label: 'My Reports' }
// ];

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, isLoading, isError } = useQuery({ queryKey: ['me'], queryFn: fetchMe });

  useEffect(() => {
    // ถ้าโหลดเสร็จแล้วพบว่าไม่ใช่ employee หรือมี error (เช่น token หมดอายุ)
    if (!isLoading && (isError || user?.role !== 'employee')) {
      router.push('/login'); // ให้กลับไปหน้า login
    }
  }, [user, isLoading, isError, router]);
  
  if (isLoading || !user) {
    return <div>Loading & Verifying Access...</div>;
  }

  return (
    <div className="flex h-screen">
      <Sidebar menuItems={employeeMenuItems} user={user}/>
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}