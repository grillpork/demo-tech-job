"use client";
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { Home, Briefcase, Users, Warehouse, Siren } from 'lucide-react';

// ฟังก์ชันดึงข้อมูลโปรไฟล์ตัวเอง
const fetchMe = async () => {
    const { data } = await api.get('/users/me');
    return data;
};

// สร้างรายการเมนูสำหรับ Admin
const adminMenuItems = [
    { href: '/admin', label: 'Overview', icon: Home },
    { href: '/admin/jobs', label: 'Job Management', icon: Briefcase },
    { href: '/admin/users', label: 'User Management', icon: Users },
    { href: '/admin/inventory', label: 'Inventory', icon: Warehouse },
    { href: '/admin/problem-reports', label: 'Problem Reports', icon: Siren },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { data: user, isLoading, isError } = useQuery({ queryKey: ['me'], queryFn: fetchMe });

    useEffect(() => {
        // ถ้าโหลดเสร็จแล้วพบว่าไม่ใช่ admin หรือมี error (เช่น token หมดอายุ)
        if (!isLoading && (isError || user?.role !== 'admin')) {
            router.push('/login'); // ให้กลับไปหน้า login
        }
    }, [user, isLoading, isError, router]);

    if (isLoading || !user) {
        return <div>Loading & Verifying Access...</div>;
    }

    return (
        // ✅ 1. เปลี่ยน div หลักให้เป็น flex-row (หรือ flex เฉยๆ)
        <div className="flex min-h-screen w-full bg-muted/40">
            <Sidebar menuItems={adminMenuItems} user={user} />
            {/* ✅ 2. สร้าง div ครอบ Header และ main content */}
            <div className="flex flex-col flex-1">
                <Header menuItems={adminMenuItems} />
                <main className="flex-1 p-4 sm:px-6 sm:py-6">
                    {children}
                </main>
            </div>
        </div>
    );
}