"use client"

import { useQuery } from "@tanstack/react-query"
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "../ui/chart"

// กำหนด Type ของข้อมูลที่จะได้รับ
interface ProductivityData {
    employeeName: string
    completedJobs: number
}

// ฟังก์ชันดึงข้อมูลจาก Backend
const fetchProductivityData = async (): Promise<ProductivityData[]> => {
    const { data } = await api.get('/reports/employee-productivity')
    return data
}

export function EmployeeProductivityChart() {
  const { data, isLoading, isError } = useQuery<ProductivityData[]>({
    queryKey: ['employeeProductivity'],
    queryFn: fetchProductivityData,
  })

  if (isLoading) return <div>Loading Chart...</div>
  if (isError) return <div>Failed to load chart data.</div>

  // 👉 1. เรียงอันดับพนักงาน
  const rankedData = [...(data ?? [])].sort(
    (a, b) => b.completedJobs - a.completedJobs
  ).map((item, index) => ({
    ...item,
    rank: index + 1,
  }))

  // 👉 2. หาจำนวนรวมทั้งหมด
  const totalJobs = rankedData.reduce((sum, item) => sum + item.completedJobs, 0)

  // 👉 3. หาว่า department ไหนใช้มากสุด
  const departmentUsage: Record<string, number> = {}
  rankedData.forEach((item) => {
    departmentUsage[item.department] =
      (departmentUsage[item.department] || 0) + item.completedJobs
  })
  const topDepartment = Object.entries(departmentUsage).sort(
    (a, b) => b[1] - a[1]
  )[0]

  const chartConfig: ChartConfig = {
    completedJobs: {
      label: "Completed Jobs",
      color: "#4F46E5",
    },
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Completed Jobs by Employee (Last 30 Days)</CardTitle>
        <p className="text-sm text-muted-foreground">
          ✅ Total Jobs: {totalJobs} | 🏆 Top Department: {topDepartment?.[0]} ({topDepartment?.[1]})
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <ChartContainer config={chartConfig}>
            <AreaChart data={rankedData}>
              <XAxis dataKey="employeeName" stroke="#888888" fontSize={12} />
              <YAxis stroke="#888888" fontSize={12} />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Area
                type="monotone"
                dataKey="completedJobs"
                stroke="#4F46E5"
                fill="#C7D2FE"
                fillOpacity={0.4}
              />
            </AreaChart>
          </ChartContainer>
        </ResponsiveContainer>

        {/* แสดงอันดับ */}
        <div className="mt-4">
          <h3 className="font-semibold">Employee Ranking</h3>
          <ul className="text-sm mt-2 space-y-1">
            {rankedData.map((emp) => (
              <li key={emp.employeeName}>
                #{emp.rank} {emp.employeeName} — {emp.completedJobs} jobs
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
