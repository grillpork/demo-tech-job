"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { MoreHorizontal } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { CreateItemForm } from "@/components/forms/CreateItemForm";
import { EditItemForm } from "@/components/forms/EditItemForm";

interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  type: 'consumable' | 'reusable';
  lastRestockDate: string | null;
}

const fetchInventoryItems = async (): Promise<InventoryItem[]> => {
  const { data } = await api.get('/inventory/items');
  return data;
}

const deleteItem = (itemId: string) => api.delete(`/inventory/items/${itemId}`);

export function StockManagementTab() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const { data: items, isLoading, isError } = useQuery<InventoryItem[]>({
    queryKey: ['inventoryItems'],
    queryFn: fetchInventoryItems,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventoryItems'] });
      setIsDeleteOpen(false);
    }
  });

  if (isLoading) return <div>Loading stock...</div>;
  if (isError) return <div>Failed to load stock data.</div>;

  return (
    <div>
      <div className="text-right mb-4">
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild><Button>+ Add New Item</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add New Inventory Item</DialogTitle></DialogHeader>
            <CreateItemForm setOpen={setIsCreateOpen} />
          </DialogContent>
        </Dialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Quantity on Hand</TableHead>
            <TableHead>Last Restock</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items?.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell>{item.type}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{item.lastRestockDate ? new Date(item.lastRestockDate).toLocaleDateString() : 'N/A'}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => { setSelectedItem(item); setIsEditOpen(true); }}>Edit</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => { setSelectedItem(item); setIsDeleteOpen(true); }} className="text-red-600">Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Dialog for Editing Item */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit {selectedItem?.name}</DialogTitle></DialogHeader>
          {selectedItem && <EditItemForm item={selectedItem} setOpen={setIsEditOpen} />}
        </DialogContent>
      </Dialog>

      {/* Alert Dialog for Deleting Item */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle></AlertDialogHeader>
          <AlertDialogDescription>This will permanently delete "{selectedItem?.name}".</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => selectedItem && deleteMutation.mutate(selectedItem.id)}>
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}