"use client";

import api from '@/lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Typeสำหรับข้อมูล user ที่ดึงจาก cache
interface MeData {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
}

// Typeสำหรับ Job ที่ยังไม่มีคนรับผิดชอบ
interface UnassignedJob {
  id: string;
  title: string;
  department: string | null;
  createdAt: string;
  creator: { name: string };
}

// API Functions
const fetchUnassignedJobs = async (): Promise<UnassignedJob[]> => {
  const { data } = await api.get('/jobs/unassigned');
  return data;
};

const acceptJob = ({ jobId, userId }: { jobId: string, userId: string}) => {
    return api.post(`/jobs/${jobId}/assign`, { userId });
};

export default function NewJobsPage() {
  const queryClient = useQueryClient();
  
  const me = queryClient.getQueryData<MeData>(['me']);

  const { data: jobs, isLoading, isError, error } = useQuery<UnassignedJob[]>({
    queryKey: ['unassignedJobs'],
    queryFn: fetchUnassignedJobs,
  });
  
  const acceptMutation = useMutation({
    mutationFn: acceptJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unassignedJobs'] });
      queryClient.invalidateQueries({ queryKey: ['myJobs'] });
    }
  });

  const handleAcceptJob = (jobId: string) => {
    if (!me?.id) {
        alert("Could not verify user. Please try again later.");
        console.error("User data not available in cache yet.");
        return;
    }
    acceptMutation.mutate({ jobId, userId: me.id });
  }

  if (isLoading) return <div className="p-8">Loading available jobs...</div>;
  if (isError) return <div className="p-8 text-red-500">Error fetching jobs: {error.message}</div>;
  
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Available Jobs</h1>
      
      {jobs && jobs.length > 0 ? (
        // ✅ 1. เปลี่ยนจาก Table มาใช้ Grid Layout
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            // ✅ 2. แสดงผลแต่ละ Job เป็น Card
            <Card key={job.id} className="flex flex-col">
              <CardHeader>
                <CardTitle>{job.title}</CardTitle>
                <CardDescription>
                  Department: {job.department || 'N/A'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="text-sm text-gray-500">
                  <p>Posted by: {job.creator.name}</p>
                  <p>Date: {new Date(job.createdAt).toLocaleDateString()}</p>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full"
                  onClick={() => handleAcceptJob(job.id)}
                  disabled={acceptMutation.isPending && acceptMutation.variables?.jobId === job.id}
                >
                  {acceptMutation.isPending && acceptMutation.variables?.jobId === job.id 
                    ? 'Accepting...' 
                    : 'Accept Job'}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        // ✅ 3. แสดงผลเมื่อไม่มีงาน
        <div className="flex items-center justify-center h-64 border rounded-lg bg-gray-50">
          <p className="text-gray-500">No new jobs available at the moment.</p>
        </div>
      )}
    </div>
  );
}