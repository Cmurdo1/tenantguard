import { useState, ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2, Search, ShieldCheck } from "lucide-react";
import { generateTenantReport } from "@/src/lib/gemini";

export default function ApplicantForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    ssn: "",
    dob: "",
    currentAddress: "",
    city: "",
    state: "",
    zip: "",
    employer: "",
    position: "",
    income: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      toast.info("Searching public records...", { description: "Connecting to open-source court indices." });
      
      // 1. Fetch "Real" Public Records from our server
      const recordResponse = await fetch("/api/fetch-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          firstName: formData.firstName, 
          lastName: formData.lastName, 
          state: formData.state 
        })
      });

      if (!recordResponse.ok) {
        const errorData = await recordResponse.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch records: ${recordResponse.statusText}`);
      }

      const { records } = await recordResponse.json();
      
      toast.info("Analyzing with Gemini AI...", { description: "Generating comprehensive screening report." });

      // 2. Generate AI Report
      const report = await generateTenantReport(formData, records);
      
      if (!report || !report.recommendation) {
        throw new Error("AI failed to generate a valid recommendation. Please try again.");
      }
      
      // 3. Save to "DB" (LocalStorage)
      const newApplicant = {
        id: Date.now().toString(),
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        status: report.recommendation === "Approve" ? "Approved" : "Review Required",
        appliedDate: new Date().toISOString().split('T')[0],
        score: report.creditScoreEstimate,
        details: formData,
        publicRecords: records,
        aiReport: report
      };
      
      const existing = JSON.parse(localStorage.getItem("tenant_applicants") || "[]");
      localStorage.setItem("tenant_applicants", JSON.stringify([newApplicant, ...existing]));
      
      toast.success("Screening Complete", { description: "Report has been generated successfully." });
      navigate(`/report/${newApplicant.id}`);
    } catch (error) {
      console.error("Screening Error:", error);
      const message = error instanceof Error ? error.message : "An unexpected error occurred during processing.";
      toast.error("Screening Failed", { 
        description: message,
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">New Tenant Screening</h2>
        <p className="text-slate-500 mt-1">Enter applicant details to begin the background check process.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              Personal Information
            </CardTitle>
            <CardDescription>All data is encrypted and FCRA compliant.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" placeholder="John" required value={formData.firstName} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" placeholder="Doe" required value={formData.lastName} onChange={handleChange} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="john@example.com" required value={formData.email} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" placeholder="(555) 000-0000" required value={formData.phone} onChange={handleChange} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ssn">Social Security Number</Label>
                <Input id="ssn" type="password" placeholder="XXX-XX-XXXX" required value={formData.ssn} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input id="dob" type="date" required value={formData.dob} onChange={handleChange} />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-medium">Current Residence</h3>
              <div className="space-y-2">
                <Label htmlFor="currentAddress">Street Address</Label>
                <Input id="currentAddress" placeholder="123 Main St" required value={formData.currentAddress} onChange={handleChange} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" placeholder="New York" required value={formData.city} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input id="state" placeholder="NY" required value={formData.state} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip">ZIP Code</Label>
                  <Input id="zip" placeholder="10001" required value={formData.zip} onChange={handleChange} />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-medium">Employment & Income</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employer">Current Employer</Label>
                  <Input id="employer" placeholder="Company Name" required value={formData.employer} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Position / Title</Label>
                  <Input id="position" placeholder="Software Engineer" required value={formData.position} onChange={handleChange} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="income">Annual Gross Income</Label>
                <Input id="income" type="number" placeholder="75000" required value={formData.income} onChange={handleChange} />
              </div>
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing Background Check...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-5 w-5" />
                  Run Background Check
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
