"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner"; // Library สำหรับแสดง Toast notification

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Type ของ Item ที่ดึงมา
interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
}

// Zod Schema
const formSchema = z.object({
  itemId: z.string({ required_error: 'Please select an item.' }),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1."),
  reason: z.string().optional(),
});

// API Functions
const fetchAvailableItems = async (): Promise<InventoryItem[]> => {
  const { data } = await api.get('/inventory/items');
  return data;
};
const createRequest = (values: z.infer<typeof formSchema>) => api.post('/inventory/requests', values);

export function CreateRequestForm() {
  const queryClient = useQueryClient();

  // 1. ดึงข้อมูล Item มาเพื่อใส่ใน Dropdown
  const { data: items, isLoading: isLoadingItems } = useQuery<InventoryItem[]>({
    queryKey: ['availableItems'],
    queryFn: fetchAvailableItems,
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const mutation = useMutation({
    mutationFn: createRequest,
    onSuccess: () => {
      toast.success("Request submitted successfully!");
      queryClient.invalidateQueries({ queryKey: ['myRequests'] }); // ถ้ามีหน้า My Requests
      form.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to submit request.");
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(d => mutation.mutate(d))} className="space-y-4">
        <FormField
          control={form.control}
          name="itemId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Item</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger disabled={isLoadingItems}>
                    <SelectValue placeholder="Select an item to request..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {items?.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} (In Stock: {item.quantity})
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
          name="quantity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Quantity</FormLabel>
              <FormControl><Input type="number" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason (Optional)</FormLabel>
              <FormControl><Textarea {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Submitting...' : 'Submit Request'}
        </Button>
      </form>
    </Form>
  );
}