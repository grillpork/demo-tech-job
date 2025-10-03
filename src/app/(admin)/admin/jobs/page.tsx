"use client"

import * as React from "react"
import {
    closestCenter,
    DndContext,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
    type UniqueIdentifier,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
    arrayMove,
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { MoreHorizontal, GripVertical } from "lucide-react"
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    Row,
    useReactTable,
} from "@tanstack/react-table"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import api from "@/lib/api"
import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { DataTablePagination } from "@/components/ui/data-table-pagination"
import { CreateJobForm } from "@/components/forms/CreateJobForm"
import { EditJobForm } from "@/components/forms/EditJobForm"

// Zod Schema and Type for Job
const jobSchema = z.object({
    id: z.string().uuid(),
    title: z.string(),
    description: z.string().nullable(),
    status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']),
    department: z.string().nullable(),
    lat: z.number().nullable(),
    lng: z.number().nullable(),
    createdAt: z.string(),
    creator: z.object({ name: z.string() }),
    assignments: z.array(z.object({ user: z.object({ name: z.string() }) })),
});
type Job = z.infer<typeof jobSchema>;

interface PaginatedJobsResponse {
    data: Job[];
    meta: { total: number; page: number; limit: number; totalPages: number; };
}

// API Functions
const fetchJobs = async (page: number, pageSize: number): Promise<PaginatedJobsResponse> => {
    const { data } = await api.get('/jobs', { params: { page, limit: pageSize } });
    return data;
};
const deleteJob = async (jobId: string) => api.delete(`/jobs/${jobId}`);

// Sub-components for Draggable Table
function DragHandle({ id }: { id: string }) {
    const { attributes, listeners } = useSortable({ id });
    return (
        <Button {...attributes} {...listeners} variant="ghost" size="icon" className="text-muted-foreground size-7 hover:bg-transparent cursor-grab active:cursor-grabbing">
            <GripVertical className="text-muted-foreground size-4" />
            <span className="sr-only">Drag to reorder</span>
        </Button>
    )
}

function DraggableRow({ row }: { row: Row<Job> }) {
    const { transform, transition, setNodeRef, isDragging } = useSortable({ id: row.original.id });
    return (
        <TableRow data-state={row.getIsSelected() && "selected"} data-dragging={isDragging} ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}>
            {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
            ))}
        </TableRow>
    )
}

// Main Page Component
export default function JobManagementPage() {
    const queryClient = useQueryClient();
    const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
    const [rowSelection, setRowSelection] = React.useState({});

    const { data: paginatedData, isLoading } = useQuery<PaginatedJobsResponse, Error>({
        queryKey: ['jobs', pagination.pageIndex + 1, pagination.pageSize],
        queryFn: () => fetchJobs(pagination.pageIndex + 1, pagination.pageSize),
        keepPreviousData: true,
    });

    const [data, setData] = React.useState<Job[]>([]);
    React.useEffect(() => {
        if (paginatedData?.data) setData(paginatedData.data);
    }, [paginatedData]);

    const [isCreateOpen, setIsCreateOpen] = React.useState(false);
    const [isEditOpen, setIsEditOpen] = React.useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
    const [selectedJob, setSelectedJob] = React.useState<Job | null>(null);

    const deleteMutation = useMutation({
        mutationFn: deleteJob,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            setIsDeleteOpen(false);
        }
    });

    const dataIds = React.useMemo<UniqueIdentifier[]>(() => data?.map(({ id }) => id) || [], [data]);

    const columns: ColumnDef<Job>[] = [
        { id: "drag", header: () => null, cell: ({ row }) => <DragHandle id={row.original.id} /> },
        { id: "select", header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} />, cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} /> },
        { accessorKey: "title", header: "Title" },
        { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge className="capitalize">{row.original.status}</Badge> },
        { accessorKey: "assignments", header: "Assigned To", cell: ({ row }) => row.original.assignments.length > 0 ? row.original.assignments.map(a => a.user.name).join(', ') : <span className="text-muted-foreground">Unassigned</span> },
        { accessorKey: "creator", header: "Created By", cell: ({ row }) => row.original.creator.name },
        { accessorKey: "createdAt", header: "Date Created", cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString() },
        {
            id: "actions", cell: ({ row }) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setSelectedJob(row.original); setIsEditOpen(true); }}>Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setSelectedJob(row.original); setIsDeleteOpen(true); }} className="text-red-600">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    const table = useReactTable({
        data,
        columns,
        state: { rowSelection, pagination },
        getRowId: (row) => row.id,
        enableRowSelection: true,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        manualPagination: true,
        pageCount: paginatedData?.meta.totalPages ?? -1,
    });

    const sensors = useSensors(useSensor(MouseSensor, {}), useSensor(TouchSensor, {}), useSensor(KeyboardSensor, {}));

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        if (active && over && active.id !== over.id) {
            setData((currentData) => {
                const oldIndex = dataIds.indexOf(active.id);
                const newIndex = dataIds.indexOf(over.id);
                // Note: This only reorders on the client. A backend call is needed to persist.
                return arrayMove(currentData, oldIndex, newIndex);
            });
        }
    }

    if (isLoading && !paginatedData) return <div className="p-8">Loading jobs...</div>;

    const meta = paginatedData?.meta;

    return (
        <div className="container mx-auto py-8">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Job Management</CardTitle>
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild><Button>+ Add New Job</Button></DialogTrigger>
                        <DialogContent><DialogHeader><DialogTitle>Create a New Job</DialogTitle><DialogDescription>Fill in the details below to create a new job.</DialogDescription></DialogHeader><CreateJobForm setOpen={setIsCreateOpen} /></DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent>
                    <div className="overflow-hidden rounded-lg border">
                        <DndContext collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd} sensors={sensors}>
                            <Table>
                                <TableHeader>
                                    {table.getHeaderGroups().map((headerGroup) => (
                                        <TableRow key={headerGroup.id}>{headerGroup.headers.map((header) => (<TableHead key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</TableHead>))}</TableRow>
                                    ))}
                                </TableHeader>
                                <TableBody>
                                    {table.getRowModel().rows?.length ? (
                                        <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
                                            {table.getRowModel().rows.map((row) => (<DraggableRow key={row.id} row={row} />))}
                                        </SortableContext>
                                    ) : (<TableRow><TableCell colSpan={columns.length} className="h-24 text-center">No jobs found on this page.</TableCell></TableRow>)}
                                </TableBody>
                            </Table>
                        </DndContext>
                    </div>
                    {meta && (
                        <DataTablePagination
                            page={meta.page}
                            totalPages={meta.totalPages}
                            pageSize={meta.limit}
                            setPageSize={(size) => table.setPageSize(size)}
                            goToPage={(page) => table.setPageIndex(page - 1)}
                            selectedCount={table.getFilteredSelectedRowModel().rows.length}
                            totalRows={meta.total}
                        />
                    )}
                </CardContent>
            </Card>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}><DialogContent><DialogHeader><DialogTitle>Edit Job: {selectedJob?.title}</DialogTitle></DialogHeader>{selectedJob && <EditJobForm job={selectedJob} setOpen={setIsEditOpen} />}</DialogContent></Dialog>
            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete the job titled "{selectedJob?.title}".</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => selectedJob && deleteMutation.mutate(selectedJob.id)}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
        </div>
    );
}