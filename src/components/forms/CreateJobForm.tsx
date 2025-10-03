"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
// ✅ 1. Import component ที่จำเป็นสำหรับ Dropdown
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import dynamic from "next/dynamic"; // ✅ Import dynamic
import { useMemo } from "react";

import "leaflet/dist/leaflet.css";


// Zod Schema (ไม่ต้องแก้ไข)
const formSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    description: z.string().optional(),
    department: z.string().optional(),
    locationName: z.string().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
});

// ✅ 2. สร้างรายการแผนก (ในอนาคตอาจดึงมาจาก API)
const departments = [
    "Maintenance",
    "Installation",
    "IT Support",
    "Networking",
    "General",
];

const createJob = async (values: z.infer<typeof formSchema>) => {
    const { data } = await api.post('/jobs', values);
    return data;
};

export function CreateJobForm({ setOpen }: { setOpen: (open: boolean) => void }) {
    // ✅ ใช้ Dynamic import กับ MapPicker
    const MapPicker = useMemo(() => dynamic(() => import('@/components/map/MapPicker'), {
        ssr: false, // บอก Next.js ว่าไม่ต้อง render component นี้ที่ฝั่ง server
        loading: () => <p>Loading map...</p>
    }), []);


    const queryClient = useQueryClient();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            description: "",
            department: "",
            locationName: "",
            lat: undefined,
            lng: undefined,
        },
    });

    const mutation = useMutation({
        mutationFn: createJob,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            setOpen(false);
            console.log("Job created successfully!");
        },
        onError: (error) => {
            console.error("Failed to create job:", error);
        }
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        mutation.mutate(values);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Field: Title (เหมือนเดิม) */}
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Job Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Install new server" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* ✅ 3. แก้ไข Field: Department ให้เป็น Dropdown */}
                <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Department</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a department" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {departments.map((dept) => (
                                        <SelectItem key={dept} value={dept}>
                                            {dept}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="locationName"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Location Name (Optional)</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Building A, 5th Floor Server Room" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Field: Description (เหมือนเดิม) */}
                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Detailed description of the job..." {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormItem>
                    <FormLabel>Location (Click on the map)</FormLabel>
                    <MapPicker
                        onPositionChange={(pos) => {
                            // ใช้ form.setValue เพื่ออัปเดตค่าในฟอร์ม
                            form.setValue('lat', pos.lat);
                            form.setValue('lng', pos.lng);
                        }}
                    />
                </FormItem>



                <Button className="w-full" type="submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Creating...' : 'Create Job'}
                </Button>
            </form>


        </Form>

    );
}