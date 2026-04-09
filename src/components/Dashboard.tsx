import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Search, UserPlus, TrendingUp, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export default function Dashboard() {
  const [applicants, setApplicants] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const saved = localStorage.getItem("tenant_applicants");
      if (saved) {
        setApplicants(JSON.parse(saved));
      } else {
        // Initial demo data
        const demoData = [
          {
            id: "1",
            name: "Alex Johnson",
            email: "alex.j@example.com",
            status: "Approved",
            appliedDate: "2026-04-01",
            score: "Excellent",
            details: {
              employer: "Tech Solutions Inc.",
              position: "Senior Developer",
              income: "120000",
              dob: "1990-05-15",
              ssn: "000-00-1234",
              currentAddress: "123 Main St",
              city: "Seattle",
              state: "WA"
            },
            publicRecords: [
              {
                type: "Employment Verification",
                employer: "Tech Solutions Inc.",
                period: "2020 - Present",
                status: "Verified",
                position: "Senior Developer"
              }
            ],
            aiReport: {
              recommendation: "Approve",
              summary: "Applicant shows strong financial stability and verified employment. No eviction history found.",
              creditScoreEstimate: "Excellent",
              evictionRisk: "Low",
              redFlags: [],
              deepDivePreview: "Deeper analysis would confirm long-term employment stability and previous landlord references."
            }
          },
          {
            id: "2",
            name: "Sarah Miller",
            email: "sarah.m@example.com",
            status: "Pending",
            appliedDate: "2026-04-05",
            score: "Good",
            details: {
              employer: "Creative Designs LLC",
              position: "Graphic Designer",
              income: "65000",
              dob: "1995-08-22",
              ssn: "000-00-5678",
              currentAddress: "456 Oak Ave",
              city: "Portland",
              state: "OR"
            },
            publicRecords: [
              {
                type: "Employment Verification",
                employer: "Creative Designs LLC",
                period: "2022 - Present",
                status: "Verified",
                position: "Graphic Designer"
              }
            ],
            aiReport: {
              recommendation: "Approve",
              summary: "Applicant has stable income and good credit history. Suitable for tenancy.",
              creditScoreEstimate: "Good",
              evictionRisk: "Low",
              redFlags: [],
              deepDivePreview: "Deeper analysis would verify the exact length of current employment and check for any minor credit blemishes."
            }
          },
          {
            id: "3",
            name: "Michael Chen",
            email: "m.chen@example.com",
            status: "Review Required",
            appliedDate: "2026-04-07",
            score: "Fair",
            details: {
              employer: "Self-Employed",
              position: "Freelance Consultant",
              income: "45000",
              dob: "1988-11-03",
              ssn: "000-00-9012",
              currentAddress: "789 Pine Rd",
              city: "San Francisco",
              state: "CA"
            },
            publicRecords: [
              {
                type: "Eviction",
                date: "2021-03-15",
                location: "CA",
                status: "Dismissed",
                details: "Case dismissed due to settlement between parties."
              }
            ],
            aiReport: {
              recommendation: "Review Required",
              summary: "Applicant has a prior dismissed eviction case and self-reported income that requires further verification.",
              creditScoreEstimate: "Fair",
              evictionRisk: "Medium",
              redFlags: ["Prior eviction filing (dismissed)", "Self-employed income requires additional documentation"],
              deepDivePreview: "Deeper analysis would investigate the 2021 dismissed eviction in more detail and analyze bank statements for income consistency."
            }
          }
        ];
        setApplicants(demoData);
        localStorage.setItem("tenant_applicants", JSON.stringify(demoData));
      }
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none">Approved</Badge>;
      case "Pending":
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none">Pending</Badge>;
      case "Review Required":
        return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-none">Review Required</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Landlord Dashboard</h2>
          <p className="text-slate-500 mt-1">Manage your properties and screen new applicants.</p>
        </div>
        <Link to="/new-applicant">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <UserPlus className="w-4 h-4 mr-2" />
            New Applicant
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Applicants</CardTitle>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{applicants.length}</div>
            <p className="text-xs text-slate-400 mt-1">+2 from last week</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Pending Reviews</CardTitle>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {applicants.filter(a => a.status !== "Approved").length}
            </div>
            <p className="text-xs text-slate-400 mt-1">3 require immediate attention</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Occupancy Rate</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-slate-400 mt-1">2 units currently vacant</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-slate-100">
                <TableHead className="w-[200px]">Applicant</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Applied Date</TableHead>
                <TableHead>AI Score</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applicants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-slate-400">
                    No applicants found.
                  </TableCell>
                </TableRow>
              ) : (
                applicants.map((applicant) => (
                  <TableRow key={applicant.id} className="border-slate-100 hover:bg-slate-50 transition-colors">
                    <TableCell className="font-medium">
                      <div>
                        <p>{applicant.name}</p>
                        <p className="text-xs text-slate-400 font-normal">{applicant.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(applicant.status)}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{applicant.appliedDate}</TableCell>
                    <TableCell>
                      <span className={`text-sm font-semibold ${
                        applicant.score === "Excellent" ? "text-emerald-600" : 
                        applicant.score === "Good" ? "text-blue-600" : "text-amber-600"
                      }`}>
                        {applicant.score}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link to={`/report/${applicant.id}`}>
                        <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                          <FileText className="w-4 h-4 mr-2" />
                          View Report
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

