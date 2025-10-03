import { CreateRequestForm } from "@/components/forms/CreateRequestForm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";

export default function InventoryRequestPage() {
    return (
        <div className="container mx-auto py-8">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Inventory Request</CardTitle>
                            <CardDescription>Request items or materials for your job.</CardDescription>
                        </div>
                        <Link href="/employee/my-reports" className="text-sm text-blue-600 hover:underline">
                            View My Requests
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    <CreateRequestForm />
                </CardContent>
            </Card>
        </div>
    );
}