"use client";

import { useRouter } from 'next/navigation';
import { Button } from './ui/button'; // Import Button จาก shadcn/ui

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = () => {
    // 1. ลบ accessToken ออกจาก localStorage
    localStorage.removeItem('accessToken');
    
    // 2. ส่งผู้ใช้กลับไปที่หน้า Login
    router.push('/login');
  };

  return (
    <Button variant="outline" onClick={handleLogout}>
      Logout
    </Button>
  );
}