"use client";

import { useMemo } from "react";
import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from "@/components/ui/badge";

interface MyJob {
  id: string;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  department: string | null;
  createdAt: string;
}

const fetchMyJobs = async (): Promise<MyJob[]> => {
  const { data } = await api.get('/jobs/me');
  return data;
};

export default function CompletedJobsPage() {
  const { data: allJobs, isLoading } = useQuery<MyJob[]>({
    queryKey: ['myJobs'], // ใช้ key เดิมเพื่อให้ cache ทำงานร่วมกันได้
    queryFn: fetchMyJobs,
  });

  // กรองเฉพาะงานที่เสร็จแล้ว
  const completedJobs = useMemo(() => {
    return allJobs?.filter(job => job.status === 'completed') || [];
  }, [allJobs]);

  if (isLoading) return <div className="p-8">Loading job history...</div>;

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader><CardTitle>My Completed Jobs</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Date Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {completedJobs.length > 0 ? completedJobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="font-medium">{job.title}</TableCell>
                  <TableCell>
                    <Badge>{job.status}</Badge>
                  </TableCell>
                  <TableCell>{job.department || 'N/A'}</TableCell>
                  <TableCell>{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                    <TableCell colSpan={4} className="text-center h-24">
                      You have no completed jobs.
                    </TableCell>
                  </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}