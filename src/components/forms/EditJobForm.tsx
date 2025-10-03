"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import dynamic from "next/dynamic";
import { useMemo } from "react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Type ของ Job ที่รับเข้ามาเป็น props
interface Job {
  id: string;
  title: string;
  description: string | null;
  department: string | null;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  lat: number | null;
  lng: number | null;
}

// Zod Schema สำหรับ validation
const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  description: z.string().optional(),
  department: z.string().optional(),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
});

// รายการแผนกและสถานะ (ในอนาคตอาจดึงมาจาก API)
const departments = [
  "Maintenance",
  "Installation",
  "IT Support",
  "Networking",
  "General",
];
const statuses: Job["status"][] = [
  "pending",
  "in_progress",
  "completed",
  "cancelled",
];

// ฟังก์ชันสำหรับส่งข้อมูลแก้ไขไปที่ Backend
const editJob = async ({
  jobId,
  values,
}: {
  jobId: string;
  values: z.infer<typeof formSchema>;
}) => {
  const { data } = await api.patch(`/jobs/${jobId}`, values);
  return data;
};

// Main Component
export function EditJobForm({
  job,
  setOpen,
}: {
  job: Job;
  setOpen: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();

  // ใช้ Dynamic Import กับ MapPicker เพื่อป้องกันปัญหา SSR
  const MapPicker = useMemo(
    () =>
      dynamic(() => import("@/components/map/MapPicker"), {
        ssr: false,
        loading: () => <p>Loading map...</p>,
      }),
    []
  );

  // ตั้งค่า React Hook Form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    // กำหนดค่าเริ่มต้นของฟอร์มจากข้อมูล job ที่ได้รับมา
    defaultValues: {
      title: job.title || "",
      description: job.description || "",
      department: job.department || "",
      status: job.status,
      lat: job.lat,
      lng: job.lng,
    },
  });

  // ตั้งค่า TanStack Mutation
  const mutation = useMutation({
    mutationFn: editJob,
    onSuccess: () => {
      // เมื่อสำเร็จ ให้ refetch ข้อมูล jobs ใหม่เพื่ออัปเดตตาราง
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      setOpen(false); // ปิด Dialog
    },
  });

  // ฟังก์ชันที่ทำงานเมื่อกด Submit
  function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate({ jobId: job.id, values });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Department (Select) */}
        <FormField
          control={form.control}
          name="department"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Department</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value || ""}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Status (Select) */}
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {statuses.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Detailed description of the job..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Map Picker */}
        <FormItem>
          <FormLabel>Location (Click on the map)</FormLabel>
          <MapPicker
            onPositionChange={(pos) => {
              form.setValue("lat", pos.lat);
              form.setValue("lng", pos.lng);
            }}
          />
        </FormItem>
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="lat"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Latitude</FormLabel>
                <FormControl>
                  <Input {...field} value={field.value ?? ''} readOnly placeholder="Select on map" />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lng"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Longitude</FormLabel>
                <FormControl>
                  <Input {...field} value={field.value ?? ''} readOnly placeholder="Select on map" />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </Form>
  );
}
