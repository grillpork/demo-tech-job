"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

interface TimeLog {
  id: string;
  startTime: string;
  endTime: string | null;
  durationMinutes: number | null;
}

interface TimeLogManagerProps {
  jobId: string;
  timeLogs: TimeLog[];
}

const startTimer = (jobId: string) => api.post(`/jobs/${jobId}/timelog/start`);
const stopTimer = (jobId: string) => api.post(`/jobs/${jobId}/timelog/stop`);

export function TimeLogManager({ jobId, timeLogs }: TimeLogManagerProps) {
  const queryClient = useQueryClient();

  // หาว่ามี Timer ที่กำลังทำงานอยู่หรือไม่
  const activeLog = timeLogs.find(log => log.endTime === null);

  const mutationOptions = {
    onSuccess: () => {
      toast.success("Timer updated!");
      queryClient.invalidateQueries({ queryKey: ['jobDetail', jobId] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "An error occurred.");
    }
  }

  const startMutation = useMutation({ mutationFn: startTimer, ...mutationOptions });
  const stopMutation = useMutation({ mutationFn: stopTimer, ...mutationOptions });

  const totalDuration = timeLogs.reduce((acc, log) => acc + (log.durationMinutes || 0), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Time Tracking</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium">Total Time Logged</p>
          <p className="text-2xl font-bold">{totalDuration} minutes</p>
        </div>
        
        {activeLog ? (
          <div className="space-y-2">
            <p className="text-sm text-green-600">
              Timer is currently running... (Started at: {new Date(activeLog.startTime).toLocaleTimeString()})
            </p>
            <Button 
              className="w-full" 
              variant="destructive"
              onClick={() => stopMutation.mutate(jobId)}
              disabled={stopMutation.isPending}
            >
              Stop Timer
            </Button>
          </div>
        ) : (
          <Button 
            className="w-full"
            onClick={() => startMutation.mutate(jobId)}
            disabled={startMutation.isPending}
          >
            Start Timer
          </Button>
        )}
      </CardContent>
    </Card>
  );
}