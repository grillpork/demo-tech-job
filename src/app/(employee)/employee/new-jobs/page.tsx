"use client";

import { useState } from "react";
import api from '@/lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ProjectCard } from "@/components/jobs/ProjectCard";
import { JobDetailPanel } from "@/components/jobs/JobDetailPanel";

// ... (Type Definitions และ API Functions เหมือนเดิม) ...
interface MeData { id: string; }
interface Job {
  id: string;
  title: string;
  description: string | null;
  creator: { name: string };
  createdAt: string;
}

const fetchUnassignedJobs = async (): Promise<Job[]> => {
  const { data } = await api.get('/jobs/unassigned');
  return data;
};

const acceptJob = ({ jobId, userId }: { jobId: string, userId: string}) => {
    return api.post(`/jobs/${jobId}/assign`, { userId });
};

export default function NewJobsPage() {
  const queryClient = useQueryClient();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const me = queryClient.getQueryData<MeData>(['me']);

  const { data: jobs, isLoading } = useQuery<Job[]>({
    queryKey: ['unassignedJobs'],
    queryFn: fetchUnassignedJobs,
  });
  
  const acceptMutation = useMutation({
    mutationFn: acceptJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unassignedJobs'] });
      queryClient.invalidateQueries({ queryKey: ['myJobs'] });
      setSelectedJob(null);
    }
  });

  const handleAcceptJob = (jobId: string) => {
    if (!me?.id) return;
    acceptMutation.mutate({ jobId, userId: me.id });
  };

  return (
    <main className="bg-dark-bg min-h-screen text-white p-6 flex gap-6">
      
      <div className={`transition-all duration-300 ${selectedJob ? 'w-1/2 lg:w-2/5' : 'w-full'}`}>
  

        {isLoading ? <p>Loading projects...</p> : (
            // ✅ แก้ไข Class ของ div นี้
            <div className={`grid ${selectedJob ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'} gap-6 overflow-y-auto pr-2`}>
                {jobs?.map((job) => (
                    <ProjectCard 
                        key={job.id} 
                        job={job} 
                        onClick={() => setSelectedJob(job)}
                        isSelected={selectedJob?.id === job.id}
                    />
                ))}
            </div>
        )}
      </div>

      {selectedJob && (
        <div className="w-1/2 lg:w-3/5 sticky top-6 self-start">
            <JobDetailPanel 
                job={selectedJob} 
                onAccept={handleAcceptJob} 
                onClose={() => setSelectedJob(null)}
            />
        </div>
      )}

    </main>
  );
}