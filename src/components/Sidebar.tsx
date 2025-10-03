import Link from 'next/link';
import LogoutButton from './LogoutButton';
import UserInfoBox from './UserInfoBox'; // <-- 1. Import เข้ามา

// 2. กำหนด Type ของ user
interface User {
    name: string;
    email: string;
    imageUrl: string | null;
    position: { name: string } | null;
}

interface SidebarProps {
    menuItems: { href: string; label: string }[];
    user: User; // <-- 3. รับ user เป็น prop
}

export default function Sidebar({ menuItems, user }: SidebarProps) {
    return (
        <div className="w-64 bg-gray-100 p-4 flex flex-col justify-between border-r">
            <div>
                <UserInfoBox user={user} /> {/* <-- 4. นำ Component มาใช้งาน */}
                <h2 className="text-xl font-bold mb-4">Dashboard</h2>
                <nav>
                    <ul>
                        {menuItems.map((item) => (
                            <li key={item.href} className="mb-2">
                                <Link href={item.href} className="hover:text-blue-600">
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
            <LogoutButton />
        </div>
    );
}