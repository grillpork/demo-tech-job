"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import dynamic from "next/dynamic";
import { useMemo } from "react";

// Type for Job Detail
interface JobDetail {
  id: string;
  title: string;
  description: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  department: string | null;
  creator: { name: string };
  assignments: { user: { name: string } }[];
  comments: { user: { name: string, imageUrl: string | null }, comment: string, createdAt: string }[];
  lat: number | null;
  lng: number | null;
}

// API function to fetch data
const fetchJobDetail = async (jobId: string): Promise<JobDetail> => {
  const { data } = await api.get(`/jobs/${jobId}`);
  return data;
};

export default function JobDetailPage() {
  const params = useParams();
  const jobId = params.jobId as string;

  // Dynamically import the map component to avoid SSR issues
  const MapDisplay = useMemo(() => dynamic(() => import('@/components/map/MapPicker'), {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full" />
  }), []);

  const { data: job, isLoading, isError } = useQuery<JobDetail>({
    queryKey: ['jobDetail', jobId], 
    queryFn: () => fetchJobDetail(jobId),
    enabled: !!jobId,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/4 mt-2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !job) {
    return <div className="p-8 text-center text-red-500">Could not fetch job details.</div>;
  }
  
  const getStatusVariant = (status: JobDetail['status']) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in_progress': return 'secondary';
      case 'cancelled': return 'destructive';
      default: return 'outline';
    }
  }

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">{job.title}</CardTitle>
              <CardDescription>Department: {job.department || 'N/A'}</CardDescription>
            </div>
            <Badge variant={getStatusVariant(job.status)} className="capitalize text-base">
              {job.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2 text-lg">Description</h3>
            <p className="text-sm text-gray-700">{job.description || "No description provided."}</p>
          </div>
          
          <Separator />

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Assigned To</h3>
              <p className="text-sm">
                {job.assignments.length > 0
                  ? job.assignments.map(a => a.user.name).join(', ')
                  : 'Unassigned'}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Created By</h3>
              <p className="text-sm">{job.creator.name}</p>
            </div>
          </div>
          
          {job.lat && job.lng && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2 text-lg">Location</h3>
                <div className="h-64 w-full rounded-md overflow-hidden">
                  {/* คุณจะต้องสร้าง MapDisplay component เอง ซึ่งจะคล้ายกับ MapPicker */}
                  {/* แต่ไม่มี onPositionChange และ Marker จะถูกกำหนดตำแหน่งตายตัว */}
                  {/* <MapDisplay position={[job.lat, job.lng]} /> */}
                   <p className="text-sm p-4 bg-gray-100 rounded-md">
                    Map will be displayed here. <br/>
                    Coordinates: (Lat: {job.lat}, Lng: {job.lng})
                  </p>
                </div>
              </div>
            </>
          )}

          {job.comments.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2 text-lg">Comments & History</h3>
                <div className="space-y-4">
                  {job.comments.map((comment, index) => (
                    <div key={index} className="flex items-start gap-3">
                      {/* Avatar can be added here */}
                      <div>
                        <p className="font-medium text-sm">{comment.user.name}</p>
                        <p className="text-sm text-gray-600">{comment.comment}</p>
                        <p className="text-xs text-gray-400 mt-1">{new Date(comment.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
          
        </CardContent>
      </Card>
    </div>
  );
}