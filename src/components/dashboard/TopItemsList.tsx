"use client"

import { useQuery } from "@tanstack/react-query"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

// ✅ 1. เพิ่ม remainingQuantity เข้าไปใน Type
interface TopItemData {
  itemName: string
  totalRequested: number
  remainingQuantity: number 
}

const fetchTopItems = async (): Promise<TopItemData[]> => {
  const { data } = await api.get('/reports/top-inventory-items')
  return data
}

export function TopItemsList() {
  const { data, isLoading, isError } = useQuery<TopItemData[]>({
    queryKey: ['topInventoryItems'],
    queryFn: fetchTopItems,
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top 5 Most Requested Items</CardTitle>
        <CardDescription>Based on all approved requests.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        ) : isError ? (
          <p className="text-red-500">Failed to load data.</p>
        ) : (
          // ✅ 2. ปรับปรุงการแสดงผล List ทั้งหมด
          <ol className="space-y-4">
            {data?.map((item, index) => (
              <li key={item.itemName} className="flex items-center text-sm gap-4">
                <span className="text-lg font-bold text-gray-400 w-6 text-center">{index + 1}.</span>
                <div className="flex-grow">
                  <p className="font-semibold">{item.itemName}</p>
                  <p className="text-xs text-gray-500">
                    Remaining Stock: <span className="font-medium text-gray-800">{item.remainingQuantity}</span>
                  </p>
                </div>
                <span className="font-bold text-base text-right">
                  {item.totalRequested} <span className="font-normal text-gray-600">units requested</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}