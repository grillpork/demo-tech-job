"use client";

import { useState } from "react";
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CompleteJobForm } from "@/components/forms/CompleteJobForm";

interface MyJob {
  id: string;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  department: string | null;
  createdAt: string;
  creator: { name: string };
}

const fetchMyJobs = async (): Promise<MyJob[]> => {
  const { data } = await api.get('/jobs/me');
  return data;
};

const getStatusVariant = (status: MyJob['status']) => {
  switch (status) {
    case 'completed': return 'default';
    case 'in_progress': return 'secondary';
    case 'cancelled': return 'destructive';
    default: return 'outline';
  }
}

export default function MyJobsPage() {
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<MyJob | null>(null);

  // ✅ แก้ไขบรรทัดนี้
  const { data: jobs, isLoading, isError, error } = useQuery<MyJob[]>({
    queryKey: ['myJobs'],
    queryFn: fetchMyJobs,
  });

  const handleCompleteClick = (job: MyJob) => {
    setSelectedJob(job);
    setIsCompleteDialogOpen(true);
  };
  
  if (isLoading) return <div className="p-8">Loading your jobs...</div>;
  if (isError) return <div className="p-8 text-red-500">Error fetching your jobs: {error.message}</div>;

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader><CardTitle>My Assigned Jobs</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs && jobs.length > 0 ? jobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="font-medium">{job.title}</TableCell>
                  <TableCell><Badge variant={getStatusVariant(job.status)}>{job.status}</Badge></TableCell>
                  <TableCell>{job.department || 'N/A'}</TableCell>
                  <TableCell className="text-right">
                    {job.status === 'in_progress' && (
                      <Button size="sm" onClick={() => handleCompleteClick(job)}>
                        Complete Job
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow><TableCell colSpan={4} className="text-center h-24">You have no assigned jobs.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isCompleteDialogOpen} onOpenChange={setIsCompleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Job: {selectedJob?.title}</DialogTitle>
          </DialogHeader>
          {selectedJob && <CompleteJobForm job={selectedJob} setOpen={setIsCompleteDialogOpen} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}