import { CreateTicketForm } from "@/components/forms/CreateTicketForm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function ReportProblemPage() {
    return (
        <div className="container mx-auto py-8">
            <Card className="max-w-3xl mx-auto">
                <CardHeader>
                    <CardTitle className="text-2xl">Report a New Problem</CardTitle>
                    <CardDescription>
                        Please describe the issue in detail. An admin will review it shortly.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <CreateTicketForm />
                </CardContent>
            </Card>
        </div>
    );
}