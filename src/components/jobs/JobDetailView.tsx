"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { TimeLogManager } from "./TimeLogManager";
// (อาจจะต้อง import MapDisplay และ Type JobDetail เข้ามาด้วย)

interface JobDetail {
  id: string;
  title: string;
  description: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  department: string | null;
  creator: { name: string };
  assignments: { user: { name: string } }[];
  timeLogs: { // ✅ เพิ่ม Type นี้
    id: string;
    startTime: string;
    endTime: string | null;
    durationMinutes: number | null;
  }[];
}

const fetchJobDetail = async (jobId: string): Promise<JobDetail> => {
  const { data } = await api.get(`/jobs/${jobId}`);
  return data;
};

export function JobDetailView({ jobId }: { jobId: string }) {
  const { data: job, isLoading, isError } = useQuery<JobDetail>({
    queryKey: ['jobDetail', jobId],
    queryFn: () => fetchJobDetail(jobId),
    enabled: !!jobId,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader>
        <CardContent><Skeleton className="h-20 w-full" /></CardContent>
      </Card>
    );
  }
  if (isError || !job) return <p className="text-red-500">Could not fetch job details.</p>;

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-2xl">{job.title}</CardTitle>
            <CardDescription>Department: {job.department || 'N/A'}</CardDescription>
          </div>
          <Badge className="capitalize text-base">{job.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold mb-2 text-lg">Description</h3>
          <p className="text-sm text-gray-700">{job.description || "No description provided."}</p>
        </div>
        <Separator />
        <div>
          <h3 className="font-semibold mb-2">Assigned To</h3>
          <p className="text-sm">
            {job.assignments.length > 0
              ? job.assignments.map(a => a.user.name).join(', ')
              : 'Unassigned'}
          </p>
        </div>
      </CardContent>

      <div className="space-y-6">
        {/* ✅ นำ Component มาวางที่นี่ */}
        {job && <TimeLogManager jobId={job.id} timeLogs={job.timeLogs} />}

        {/* (Optional) อาจจะมี Card อื่นๆ เช่น Assigned Users */}
      </div>
    </Card>
  );
}