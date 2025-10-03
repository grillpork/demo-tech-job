"use client";

// ✅ 1. Import Component ใหม่เข้ามา
import { EmployeeProductivityChart } from "@/components/charts/EmployeeProductivityChart";
import { TotalCompletedJobsChart } from "@/components/charts/TotalCompletedJobsChart";
import { TopItemsChart } from "@/components/dashboard/TopItemsChart";
import { TopItemsList } from "@/components/dashboard/TopItemsList";

export default function AdminDashboardPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Admin Overview</h1>
      
      {/* ✅ 2. สร้าง Grid Layout เพื่อจัดวาง Component */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* อาจจะมี Card สรุปข้อมูลอื่นๆ ตรงนี้ */}
      </div>

      <div className="grid gap-6 mt-6 grid-cols-1 lg:grid-cols-2">
        <TotalCompletedJobsChart />
        <TopItemsList />
      </div>
    </div>
  );
}


