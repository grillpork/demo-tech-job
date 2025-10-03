"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Type ของ User ที่รับเข้ามา
interface User {
  id: string;
  name: string;
  role: 'admin' | 'employee';
  positionId: string | null;
}

// Type ของ Position ที่ดึงมาจาก API
interface Position {
  id: string;
  name: string;
}

const formSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(['admin', 'employee']).optional(),
  positionId: z.string().uuid().optional(),
});

const fetchPositions = async (): Promise<Position[]> => {
  const { data } = await api.get('/positions');
  return data;
};

const editUser = async ({ userId, values }: { userId: string, values: z.infer<typeof formSchema>}) => {
  const { data } = await api.patch(`/users/${userId}`, values);
  return data;
};

export function EditUserForm({ user, setOpen }: { user: User, setOpen: (open: boolean) => void }) {
  const queryClient = useQueryClient();

  const { data: positions, isLoading: isLoadingPositions } = useQuery<Position[]>({
    queryKey: ['positions'],
    queryFn: fetchPositions,
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    // highlight-start
    // แก้ไขตรงนี้: ให้ใช้ 'user' prop ไม่ใช่ 'job'
    defaultValues: {
      name: user.name,
      role: user.role,
      positionId: user.positionId || undefined,
    },
    // highlight-end
  });

  const mutation = useMutation({
    mutationFn: editUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setOpen(false);
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate({ userId: user.id, values });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Name Field */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl><Input {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Role Field */}
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="employee">Employee</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Position Field */}
        <FormField
          control={form.control}
          name="positionId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Position</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || ""}>
                <FormControl>
                  <SelectTrigger disabled={isLoadingPositions}>
                    <SelectValue placeholder="Select a position" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {isLoadingPositions ? (
                    <SelectItem value="loading" disabled>Loading...</SelectItem>
                  ) : (
                    positions?.map((pos) => (
                      <SelectItem key={pos.id} value={pos.id}>
                        {pos.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </Form>
  );
}