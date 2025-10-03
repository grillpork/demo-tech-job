"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

// ✅ 1. Import component ที่ขาดไป
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


interface Item {
  id: string;
  name: string;
  quantity: number;
  type: 'consumable' | 'reusable';
}

const formSchema = z.object({
  name: z.string().min(3),
  quantity: z.coerce.number().int().min(0),
  type: z.enum(['consumable', 'reusable']),
});

const editItem = ({ itemId, values }: { itemId: string, values: z.infer<typeof formSchema>}) => api.patch(`/inventory/items/${itemId}`, values);

export function EditItemForm({ item, setOpen }: { item: Item, setOpen: (open: boolean) => void }) {
  const queryClient = useQueryClient();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: item.name, quantity: item.quantity, type: item.type },
  });

  const mutation = useMutation({
    mutationFn: editItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventoryItems'] });
      setOpen(false);
    },
  });

  return (
    // ✅ 2. ตอนนี้ <Form> จะถูกรู้จักแล้ว
    <Form {...form}>
       <form onSubmit={form.handleSubmit(d => mutation.mutate({ itemId: item.id, values: d }))} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Item Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
        <FormField control={form.control} name="quantity" render={({ field }) => ( <FormItem><FormLabel>Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )} />
        <FormField control={form.control} name="type" render={({ field }) => ( <FormItem><FormLabel>Item Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="consumable">Consumable</SelectItem><SelectItem value="reusable">Reusable</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
        <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : 'Save Changes'}</Button>
      </form>
    </Form>
  );
}