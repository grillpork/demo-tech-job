"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

interface InventoryRequest {
  id: string;
  quantity: number;
  reason: string | null;
  status: string;
  requestedAt: string;
  requester: { name: string };
  item: { name: string };
}

const fetchPendingRequests = async (): Promise<InventoryRequest[]> => {
  const { data } = await api.get('/inventory/requests');
  return data;
}

const approveRequest = (requestId: string) => api.post(`/inventory/requests/${requestId}/approve`);
const rejectRequest = (requestId: string) => api.post(`/inventory/requests/${requestId}/reject`);

export function RequestManagementTab() {
  const queryClient = useQueryClient();
  const { data: requests, isLoading, isError } = useQuery<InventoryRequest[]>({
    queryKey: ['inventoryRequests'],
    queryFn: fetchPendingRequests,
  });

  const mutationOptions = {
    onSuccess: () => {
      // เมื่อ approve/reject สำเร็จ ให้ refetch ทั้ง requests และ items
      queryClient.invalidateQueries({ queryKey: ['inventoryRequests'] });
      queryClient.invalidateQueries({ queryKey: ['inventoryItems'] });
    }
  };

  const approveMutation = useMutation({ mutationFn: approveRequest, ...mutationOptions });
  const rejectMutation = useMutation({ mutationFn: rejectRequest, ...mutationOptions });

  if (isLoading) return <div>Loading requests...</div>;
  if (isError) return <div>Failed to load request data.</div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Item Name</TableHead>
          <TableHead>Quantity</TableHead>
          <TableHead>Requested By</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests?.map((req) => (
          <TableRow key={req.id}>
            <TableCell className="font-medium">{req.item.name}</TableCell>
            <TableCell>{req.quantity}</TableCell>
            <TableCell>{req.requester.name}</TableCell>
            <TableCell>{new Date(req.requestedAt).toLocaleString()}</TableCell>
            <TableCell className="text-right space-x-2">
              <Button 
                size="sm" 
                onClick={() => approveMutation.mutate(req.id)}
                disabled={approveMutation.isPending || rejectMutation.isPending}
              >
                Approve
              </Button>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={() => rejectMutation.mutate(req.id)}
                disabled={approveMutation.isPending || rejectMutation.isPending}
              >
                Reject
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}