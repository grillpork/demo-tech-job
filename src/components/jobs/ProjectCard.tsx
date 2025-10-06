"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress"; // ติดตั้งด้วย `npx shadcn-ui@latest add progress`

// สมมติว่า Type ของ Job เป็นแบบนี้
interface Job {
    id: string;
    title: string;
    creator: { name: string };
    createdAt: string;
    description: string | null;
}

interface ProjectCardProps {
    job: Job;
    onClick: () => void;
    isSelected: boolean;
}

export function ProjectCard({ job, onClick, }: ProjectCardProps) {
    return (
        <div
            className={`flex flex-col h-full bg-black p-2 rounded-3xl hover:shadow-xl  hover:shadow-black/30 transition-all`}
        >
            <Card
                onClick={onClick}
                className={`cursor-pointer border-none text-white bg-neutral-700 border-dark-border flex flex-row gap-2 pl-4`}
            >
                <div className="flex flex-col items-center  space-y-1">
                    <div className="w-2 h-2 bg-gray-300 rounded-full" />
                    <div className=" w-1 h-full bg-gradient-to-b rounded-full from-gray-300 to-transparent" />
                </div>
                <div className="w-full">
                    <CardHeader className="flex justify-between items-center ">
                        <CardTitle className="text-lg"> {job.title.length > 12 ? job.title.slice(0, 12) + '…' : job.title}</CardTitle>
                        <div className="flex -space-x-2">
                            <Avatar className="h-6 w-6 border-2 border-dark-card">
                                <AvatarFallback>
                                    {job.creator.name.substring(0, 1)}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    </CardHeader>

                    <CardContent className="">
                        <p className="text-sm line-clamp-1 ">{job.description || "No description."}</p>

                        <div className="flex flex-col ">
                            <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                        </div>
                    </CardContent>
                </div>
            </Card>
            <div className="px-4 flex items-center text-white gap-2">
                <span className="text-xs ">20%</span>
                <Progress value={20} className="h-2 mt-1  bg-neutral-600" />
            </div>
        </div>
    );
}
