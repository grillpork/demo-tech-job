"use client";
import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface Job {
  id: string;
}

// Type ของอุปกรณ์ที่เบิกสำหรับงานนี้
interface BorrowedItem {
  id: string; // This is the request ID
  quantity: number;
  item: {
    id: string;
    name: string;
    type: 'reusable' | 'consumable';
  }
}

// Zod Schema
const returnedItemSchema = z.object({
  requestId: z.string().uuid(),
  returnStatus: z.enum(['returned', 'damaged', 'lost']),
  returnNotes: z.string().optional(),
});

const formSchema = z.object({
  // description สำหรับ job_history
  description: z.string().min(10, "Please provide a summary of the work done."),
  // Array ของอุปกรณ์ที่ต้องแจ้งสถานะตอนคืน
  returnedItems: z.array(returnedItemSchema),
});

// API Functions
const fetchBorrowedItems = async (jobId: string): Promise<BorrowedItem[]> => {
  // TODO: You might need a specific backend endpoint for this
  // For now, we assume this info might come from the main job detail endpoint
  // Let's return a mock for now. Replace with a real API call.
  // const { data } = await api.get(`/jobs/${jobId}/borrowed-items`);
  // return data;
  return []; // Replace with actual API call
};

const completeJob = ( { jobId, values }: { jobId: string, values: z.infer<typeof formSchema> } ) => {
    // ใช้ Endpoint ที่เราสร้างไว้สำหรับจบงานและคืนของ
    return api.post(`/jobs/${jobId}/complete`, values);
};

export function CompleteJobForm({ job, setOpen }: { job: Job, setOpen: (open: boolean) => void }) {
  const queryClient = useQueryClient();

  // (Optional) ดึงรายการของที่ยืมไปสำหรับงานนี้โดยเฉพาะ
  const { data: borrowedItems, isLoading: isLoadingItems } = useQuery<BorrowedItem[]>({
    queryKey: ['borrowedItems', job.id],
    queryFn: () => fetchBorrowedItems(job.id),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      returnedItems: borrowedItems?.filter(i => i.item.type === 'reusable').map(i => ({
        requestId: i.id,
        returnStatus: 'returned',
        returnNotes: ''
      })) || [],
    },
  });
  
  // Update defaultValues when borrowedItems are loaded
  React.useEffect(() => {
    if (borrowedItems) {
      form.reset({
        description: "",
        returnedItems: borrowedItems.filter(i => i.item.type === 'reusable').map(i => ({
          requestId: i.id,
          returnStatus: 'returned',
          returnNotes: ''
        }))
      });
    }
  }, [borrowedItems, form]);

  const mutation = useMutation({
    mutationFn: completeJob,
    onSuccess: () => {
      toast.success("Job completed successfully!");
      queryClient.invalidateQueries({ queryKey: ['myJobs'] });
      setOpen(false);
    },
    onError: () => toast.error("Failed to complete job."),
  });
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(d => mutation.mutate({ jobId: job.id, values: d }))} className="space-y-4">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Work Summary</FormLabel>
              <FormControl><Textarea placeholder="Describe the work you have completed..." {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {isLoadingItems && <p>Loading borrowed items...</p>}
        {borrowedItems && borrowedItems.filter(i => i.item.type === 'reusable').length > 0 && (
          <>
            <Separator />
            <h3 className="font-semibold">Return Status for Reusable Items</h3>
            <div className="space-y-4">
              {form.getValues('returnedItems').map((item, index) => {
                 const borrowedItem = borrowedItems.find(bi => bi.id === item.requestId);
                 if (!borrowedItem) return null;
                 return (
                    <div key={item.requestId} className="grid grid-cols-2 gap-4 items-center">
                       <p>{borrowedItem.item.name} (x{borrowedItem.quantity})</p>
                       <FormField
                         control={form.control}
                         name={`returnedItems.${index}.returnStatus`}
                         render={({ field }) => (
                            <FormItem>
                               <Select onValueChange={field.onChange} defaultValue={field.value}>
                                 <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                 <SelectContent>
                                   <SelectItem value="returned">Returned</SelectItem>
                                   <SelectItem value="damaged">Damaged</SelectItem>
                                   <SelectItem value="lost">Lost</SelectItem>
                                 </SelectContent>
                               </Select>
                            </FormItem>
                         )}
                       />
                    </div>
                 )
              })}
            </div>
          </>
        )}
        
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Submitting...' : 'Confirm & Complete Job'}
        </Button>
      </form>
    </Form>
  );
}