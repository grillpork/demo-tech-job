"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

// กำหนด Type ของข้อมูล user ที่จะรับเข้ามา
interface User {
  name: string;
  email: string;
  imageUrl: string | null;
  position: { name: string } | null;
}

interface UserInfoBoxProps {
  user: User;
}

export default function UserInfoBox({ user }: UserInfoBoxProps) {
  return (
    <div className="mb-4">
      <CardContent className="p-4 flex items-center gap-4">
        <Avatar className="h-8 w-8">
          <AvatarImage src={user.imageUrl || undefined} alt={user.name} />
          <AvatarFallback>{user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="text-sm">
          <p className="font-semibold">{user.name}</p>
          <p className="text-gray-500 text-xs">{user.email}</p>
          <p className="text-gray-500 ">{user.position?.name || "No position"}</p>
        </div>
      </CardContent>
    </div>
  );
}