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

// สร้างรายการเมนูสำหรับ Admin
const adminMenuItems = [
    { href: '/admin', label: 'Overview' },
    { href: '/admin/jobs', label: 'Job Management' },
    { href: '/admin/users', label: 'User Management' },
    { href: '/admin/inventory', label: 'Inventory' },
];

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
        <div className="flex h-screen overflow-hidden">
            <Sidebar menuItems={adminMenuItems} user={user}/>
            <main className="flex-1 p-3 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}