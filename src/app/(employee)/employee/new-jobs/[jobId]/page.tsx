"use client";

import { JobDetailView } from "@/components/jobs/JobDetailView";
import { useParams } from "next/navigation";

export default function EmployeeJobDetailPage() {
  const params = useParams();
  const jobId = params.jobId as string;

  return (
    <div className="container mx-auto py-8">
      <JobDetailView jobId={jobId} />
    </div>
  );
}