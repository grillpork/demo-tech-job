"use client"

import { useQuery } from "@tanstack/react-query"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

// กำหนด Type ของข้อมูลที่จะได้รับ
interface TopItemData {
  itemName: string
  totalRequested: number
}

// ฟังก์ชันดึงข้อมูลจาก Backend
const fetchTopItems = async (): Promise<TopItemData[]> => {
  const { data } = await api.get('/reports/top-inventory-items')
  return data
}

export function TopItemsChart() {
  const { data, isLoading, isError } = useQuery<TopItemData[]>({
    queryKey: ['topInventoryItems'],
    queryFn: fetchTopItems,
  })

  if (isLoading) return <div>Loading Chart...</div>
  if (isError || !data) return <div>Failed to load chart data.</div>

  return (
    <Card>
        <CardHeader>
            <CardTitle>Top 5 Most Requested Items</CardTitle>
            <CardDescription>Based on all approved requests.</CardDescription>
        </CardHeader>
        <CardContent>
            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis
                        dataKey="itemName"
                        type="category"
                        stroke="#888888"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={120}
                    />
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Bar
                        dataKey="totalRequested"
                        fill="currentColor"
                        radius={[0, 4, 4, 0]}
                        className="fill-primary"
                    />
                </BarChart>
            </ResponsiveContainer>
        </CardContent>
    </Card>
  )
}