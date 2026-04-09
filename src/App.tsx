/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Dashboard from "@/src/components/Dashboard";
import ApplicantForm from "@/src/components/ApplicantForm";
import ReportView from "@/src/components/ReportView";
import { Shield, LayoutDashboard, UserPlus, FileText } from "lucide-react";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#f5f5f5] font-sans text-slate-900">
        {/* Sidebar */}
        <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 p-6 z-10 hidden md:block">
          <div className="flex items-center gap-2 mb-10">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">TenantGuard AI</h1>
          </div>
          
          <nav className="space-y-2">
            <Link to="/" className="flex items-center gap-3 px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
              <LayoutDashboard className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </Link>
            <Link to="/new-applicant" className="flex items-center gap-3 px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
              <UserPlus className="w-5 h-5" />
              <span className="font-medium">New Applicant</span>
            </Link>
          </nav>

          <div className="absolute bottom-10 left-6 right-6">
            <div className="bg-slate-900 rounded-xl p-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-60 mb-1">Current Plan</p>
              <p className="font-bold mb-3 text-sm">Landlord Pro</p>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-blue-500"></div>
              </div>
              <p className="text-[10px] mt-2 opacity-60">12/20 reports used this month</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="md:ml-64 p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/new-applicant" element={<ApplicantForm />} />
            <Route path="/report/:id" element={<ReportView />} />
          </Routes>
        </main>
        
        <Toaster position="top-right" />
      </div>
    </Router>
  );
}

