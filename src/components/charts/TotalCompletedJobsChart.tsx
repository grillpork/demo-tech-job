"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

// กำหนด Type ของข้อมูล
type TrendPeriod = 'day' | 'month' | 'year'
interface TrendData {
  date: string
  count: number
}

// ฟังก์ชันดึงข้อมูลจาก Backend
const fetchTrendData = async (period: TrendPeriod): Promise<TrendData[]> => {
  const { data } = await api.get('/reports/completed-jobs-trend', { params: { period } })
  return data
}

export function TotalCompletedJobsChart() {
  const [period, setPeriod] = useState<TrendPeriod>('month')
  
  const { data, isLoading, isError } = useQuery<TrendData[]>({
    // เพิ่ม period เข้าไปใน queryKey เพื่อให้ refetch อัตโนมัติเมื่อเปลี่ยน Tab
    queryKey: ['completedJobsTrend', period],
    queryFn: () => fetchTrendData(period),
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Total Completed Jobs</CardTitle>
        <CardDescription>Trend of all completed jobs over time.</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <Tabs defaultValue="month" onValueChange={(value) => setPeriod(value as TrendPeriod)} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
            <TabsTrigger value="year">Year</TabsTrigger>
          </TabsList>
        </Tabs>
        
        {isLoading && <div>Loading Chart...</div>}
        {isError && <div>Failed to load chart data.</div>}
        
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data}>
            <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip />
            <Area type="monotone" dataKey="count" stroke="currentColor" fill="currentColor" className="fill-primary opacity-20" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}