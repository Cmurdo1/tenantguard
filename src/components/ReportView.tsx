import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  ArrowLeft, 
  Zap, 
  CreditCard, 
  History, 
  Briefcase,
  Search, 
  Loader2,
  Lock
} from "lucide-react";
import { performDeepDive } from "@/src/lib/gemini";
import { toast } from "sonner";

export default function ReportView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [applicant, setApplicant] = useState<any>(null);
  const [deepDiveData, setDeepDiveData] = useState<any>(null);
  const [loadingDeepDive, setLoadingDeepDive] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("tenant_applicants");
    if (saved) {
      const list = JSON.parse(saved);
      const found = list.find((a: any) => a.id === id);
      if (found) {
        setApplicant(found);
      }
    }
  }, [id]);

  const handleDeepDive = async () => {
    setLoadingDeepDive(true);
    try {
      toast.info("Initiating Deep Dive...", { description: "AI is analyzing patterns and long-term stability." });
      const result = await performDeepDive(applicant.aiReport);
      setDeepDiveData(result);
      toast.success("Deep Dive Complete", { description: "Advanced analysis is now available." });
    } catch (error) {
      console.error(error);
      toast.error("Deep Dive Failed");
    } finally {
      setLoadingDeepDive(false);
    }
  };

  if (!applicant) return <div>Loading report...</div>;
  if (!applicant.aiReport) return <div className="p-8 text-center text-slate-500">Report data is incomplete or missing. Please run a new background check.</div>;

  const { aiReport, details, publicRecords } = applicant;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={() => navigate("/")} className="text-slate-500">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" size="sm">
            Share with Owner
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Summary & Recommendation */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-sm overflow-hidden">
            <div className={`h-2 w-full ${
              aiReport.recommendation === "Approve" ? "bg-emerald-500" : "bg-amber-500"
            }`} />
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-2xl font-bold">{applicant.name}</CardTitle>
                <CardDescription>Screening Report generated on {applicant.appliedDate}</CardDescription>
              </div>
              <Badge className={`${
                aiReport.recommendation === "Approve" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
              } border-none px-4 py-1 text-sm font-bold`}>
                {aiReport.recommendation.toUpperCase()}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 italic text-slate-700">
                "{aiReport.summary}"
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Credit Health</p>
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-lg">{aiReport.creditScoreEstimate}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Eviction Risk</p>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`w-4 h-4 ${aiReport.evictionRisk === "Low" ? "text-emerald-500" : "text-amber-500"}`} />
                    <span className="font-bold text-lg">{aiReport.evictionRisk}</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-bold flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-600" />
                  AI Analysis Findings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aiReport.redFlags.map((flag: string, i: number) => (
                    <div key={i} className="flex gap-3 p-3 bg-rose-50 border border-rose-100 rounded-lg">
                      <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
                      <p className="text-sm text-rose-700 font-medium">{flag}</p>
                    </div>
                  ))}
                  {aiReport.redFlags.length === 0 && (
                    <div className="flex gap-3 p-3 bg-emerald-50 border border-emerald-100 rounded-lg col-span-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <p className="text-sm text-emerald-700 font-medium">No significant red flags detected in public records.</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Public Records Section */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Search className="w-5 h-5 text-slate-400" />
                Public Record Details
              </CardTitle>
              <CardDescription>Direct findings from open-source court and employment indices.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {publicRecords.map((record: any, i: number) => (
                  <div key={i} className="p-4 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-slate-900">{record.type}</h4>
                      <Badge variant="outline">{record.status}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <p className="text-slate-500">
                        {record.date && `Date: ${record.date}`}
                        {record.employer && `Employer: ${record.employer}`}
                      </p>
                      <p className="text-slate-500 text-right">
                        {record.location && `Location: ${record.location}`}
                        {record.position && `Position: ${record.position}`}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600 bg-slate-50 p-2 rounded mt-2">{record.details || "Verified via automated index search."}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Deep Dive & Details */}
        <div className="space-y-8">
          {/* Deep Dive Card */}
          <Card className="border-none shadow-lg bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap className="w-24 h-24" />
            </div>
            <CardHeader>
              <div className="flex items-center gap-2 text-blue-400 mb-2">
                <Zap className="w-5 h-5 fill-current" />
                <span className="text-xs font-bold uppercase tracking-widest">Premium Analysis</span>
              </div>
              <CardTitle className="text-xl font-bold">AI Deep Dive</CardTitle>
              <CardDescription className="text-slate-400">
                Go beyond the basics. Analyze behavioral patterns and long-term stability.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!deepDiveData ? (
                <>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                    <p className="text-sm italic text-slate-300">
                      "{aiReport.deepDivePreview}"
                    </p>
                  </div>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-xs text-slate-400">
                      <CheckCircle2 className="w-3 h-3 text-blue-400" />
                      Behavioral risk assessment
                    </li>
                    <li className="flex items-center gap-2 text-xs text-slate-400">
                      <CheckCircle2 className="w-3 h-3 text-blue-400" />
                      Social stability indicators
                    </li>
                    <li className="flex items-center gap-2 text-xs text-slate-400">
                      <CheckCircle2 className="w-3 h-3 text-blue-400" />
                      24-month reliability projection
                    </li>
                  </ul>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                    <p className="text-sm leading-relaxed text-slate-200">
                      {deepDiveData.detailedAnalysis}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-blue-400 uppercase">Risk Mitigation</p>
                    {deepDiveData.riskMitigationTips.map((tip: string, i: number) => (
                      <p key={i} className="text-xs text-slate-300">• {tip}</p>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              {!deepDiveData ? (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12"
                  onClick={handleDeepDive}
                  disabled={loadingDeepDive}
                >
                  {loadingDeepDive ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      Unlock Deep Dive for $28.74
                    </>
                  )}
                </Button>
              ) : (
                <div className="w-full text-center py-2 border-t border-white/10">
                  <p className="text-xs text-slate-500 font-medium">Premium Analysis Included</p>
                </div>
              )}
            </CardFooter>
          </Card>

          {/* Applicant Info Card */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase text-slate-400 tracking-wider">Applicant Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Briefcase className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-sm font-bold">{details.employer}</p>
                  <p className="text-xs text-slate-500">{details.position}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CreditCard className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-sm font-bold">${parseInt(details.income).toLocaleString()}/year</p>
                  <p className="text-xs text-slate-500">Self-reported income</p>
                </div>
              </div>
              <Separator />
              <div className="text-xs text-slate-400 space-y-1">
                <p>DOB: {details.dob}</p>
                <p>SSN: ***-**-{details.ssn.slice(-4)}</p>
                <p>Address: {details.currentAddress}, {details.city}, {details.state}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
