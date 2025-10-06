"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import UserInfoBox from "./UserInfoBox";
import LogoutButton from "./LogoutButton";
import { PanelLeftClose, PanelRightClose } from "lucide-react";
import { Separator } from "@/components/ui/separator";
// Type ของ User และ Menu
interface User {
  name: string;
  email: string;
  imageUrl: string | null;
  position: { name: string } | null;
}

interface MenuItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface SidebarProps {
  menuItems: MenuItem[];
  user: User;
}

export default function Sidebar({ menuItems, user }: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "hidden md:flex flex-col justify-between border-r bg-background transition-all duration-300",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        <div>
          <div
            className={cn(
              "p-4",
              isCollapsed
                ? "flex justify-center"
                : "flex justify-between items-center"
            )}
          >
            {!isCollapsed && <UserInfoBox user={user} />}
          </div>
          <Separator />
          <nav className="p-2 space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon
              return isCollapsed ? (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link href={item.href}>
                      <Button
                        variant={isActive ? "secondary" : "ghost"}
                        size="icon"
                        className="w-full"
                      >
                        <item.icon className="h-5 w-5" />
                        <span className="sr-only">{item.label}</span>
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              ) : (
                <Link href={item.href} key={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className="w-full justify-start gap-2"
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-2 border-t">
          <div className={cn("mb-2", isCollapsed ? "hidden" : "block")}>
            <LogoutButton />
          </div>
          <Button
            variant="outline"
            size="icon"
            className="w-full"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? (
              <PanelRightClose className="h-5 w-5" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
