"use client";

import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Separator } from "../ui/separator";
import { X } from "lucide-react";
// สมมติว่า Type ของ Job เป็นแบบนี้
interface Job {
    id: string;
    title: string;
    description: string | null;
    creator: { name: string };
    createdAt: string;
}

interface JobDetailPanelProps {
    job: Job | null;
    onAccept: (jobId: string) => void;
    onClose: () => void;
}

export function JobDetailPanel({ job, onAccept, onClose }: JobDetailPanelProps) {
    if (!job) {
        return (
            <div className="flex-1 p-6 bg-dark-card rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Select a project to see details</p>
            </div>
        )
    }

    return (
        <Card className="relative group p-6 bg-dark-card border-dark-border flex flex-col h-fit">
            <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-4 right-4 h-8 w-8 "
                onClick={onClose} 
            >
                <X className="h-5 w-5" />
                <span className="sr-only">Close</span>
            </Button>
            <CardHeader>
                <CardTitle className="text-2xl">{job.title}</CardTitle>
                <CardDescription>Created by {job.creator.name} on {new Date(job.createdAt).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-4 overflow-y-auto">
                <Separator className="bg-dark-border" />
                <div>
                    <h4 className="font-semibold mb-2">Description</h4>
                    <p className="text-sm ">{job.description || "No description."}</p>
                </div>
                {/* Map Component placeholder */}
                <div>
                    <h4 className="font-semibold mb-2">Location</h4>
                    <div className="h-48 bg-dark-bg rounded-md flex items-center justify-center ">Map Placeholder</div>
                </div>
                {/* Inventory List placeholder */}
                 <div>
                    <h4 className="font-semibold mb-2">Required Inventory</h4>
                    <ul className="text-sm  list-disc list-inside">
                        <li>Screws (50 units)</li>
                        <li>Power Drill (1 unit)</li>
                    </ul>
                </div>
            </CardContent>
            <div className="mt-auto pt-4 flex gap-4">
                 <Button  onClick={() => onAccept(job.id)}>
                    Accept Now
                 </Button>
                 <Button variant="outline">
                    Reject
                 </Button>
            </div>
        </Card>
    )
}