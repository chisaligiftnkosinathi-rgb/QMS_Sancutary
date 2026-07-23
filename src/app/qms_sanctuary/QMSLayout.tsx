"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { WitnessProvider } from "@/context/WitnessContext";
import { ScrollProvider } from "@/context/ScrollContext";
import NavBar from "@/components/NavBar";

const navGroups = [
  {
    title: "1. Governance & Leadership",
    items: [
      { name: "Management Review", href: "/qms_sanctuary/management-review" },
      { name: "Review Agenda", href: "/qms_sanctuary/management-review-agenda" },
      { name: "Review Log", href: "/qms_sanctuary/management-review-log" },
      { name: "Quality Manual", href: "/qms_sanctuary/governance/manual" },
      { name: "Governance Map", href: "/qms_governance" }
    ],
  },
  {
    title: "2. Documented Information",
    items: [
      { name: "Document Control", href: "/qms_sanctuary/document-control" },
      { name: "Master List", href: "/qms_sanctuary/document-master-list" },
      { name: "SOP Index", href: "/qms_sanctuary/document-index-SOP" },
      { name: "Change Control", href: "/qms_sanctuary/document-change-control-log" },
      { name: "Document Creator", href: "/qms_sanctuary/document-creator" }
    ],
  },
  {
    title: "3. Operational Control",
    items: [
      { name: "Sample Logging", href: "/qms_sanctuary/sample-logging" },
      { name: "Operation Control", href: "/qms_sanctuary/operation-control" },
      { name: "Product Release", href: "/qms_sanctuary/product-release-form" },
      { name: "The Ledger Room", href: "/qms_sanctuary/ledger-room" }
    ],
  },
  {
    title: "4. Resources & Assets",
    items: [
      { name: "Equipment Register", href: "/qms_sanctuary/equipment-register" },
      { name: "Maintenance Log", href: "/qms_sanctuary/equipment-maintenance-log" },
      { name: "Calibration Log", href: "/qms_sanctuary/calibration-maintenance-log" },
      { name: "Stock Control", href: "/qms_sanctuary/stock-control" },
      { name: "Approved Suppliers", href: "/qms_sanctuary/approved-suppliers-list" }
    ],
  },
  {
    title: "5. People & Competence",
    items: [
      { name: "Personnel Register", href: "/qms_sanctuary/personnel-register" },
      { name: "Competence Tracker", href: "/qms_sanctuary/competence-training-tracker" },
      { name: "Training Log", href: "/qms_sanctuary/training-log" },
      { name: "Competency Mapping", href: "/qms_sanctuary/training-competency" }
    ],
  },
  {
    title: "6. Quality Assurance",
    items: [
      { name: "Nonconformities", href: "/qms_sanctuary/nonconformities" },
      { name: "CAPA Log", href: "/qms_sanctuary/capa-log" },
      { name: "Improvement Tracker", href: "/qms_sanctuary/continual-improvement-tracker" },
      { name: "Customer Feedback", href: "/qms_sanctuary/customer-feedback" }
    ],
  },
  {
    title: "7. Risk & Planning",
    items: [
      { name: "Risk Register", href: "/qms_sanctuary/risk-register" },
      { name: "Risks & Opportunities", href: "/qms_sanctuary/risks-opportunities" },
      { name: "Quality Objectives", href: "/qms_sanctuary/quality-objectives" }
    ],
  },
  {
    title: "8. Audits & Compliance",
    items: [
      { name: "Audit Planner", href: "/qms_sanctuary/internal-audit-planner" },
      { name: "Audit Tracker", href: "/qms_sanctuary/audit-tracker" },
      { name: "ISO 9001 Checklist", href: "/qms_sanctuary/iso-9001" },
      { name: "ISO 17025 Checklist", href: "/qms_sanctuary/iso-17025" }
    ],
  },
  {
    title: "9. Performance Insight",
    items: [
      { name: "Quality Dashboard", href: "/qms_sanctuary/quality-dashboard" },
      { name: "Rest Scrolls", href: "/qms_sanctuary/rest-scrolls" }
    ],
  },
];

export default function SanctuaryLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <WitnessProvider>
      <ScrollProvider>
        <div className="flex h-screen bg-white font-sans">
          {/* 🏛 THE SIDEBAR: THE ORDERED COURT */}
          <aside className="w-72 bg-blue-900 text-white flex flex-col shadow-2xl z-30 overflow-hidden border-r border-blue-800">
            <div className="p-6 border-b border-blue-800 flex items-center gap-3 bg-blue-950">
              <span className="text-2xl drop-shadow-md">🏛</span>
              <div>
                <h1 className="text-lg font-bold text-gold leading-tight tracking-tight">QMS Sanctuary</h1>
                <p className="text-[10px] text-blue-300 tracking-[0.2em] uppercase font-semibold">Ordered Integrity</p>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-8 scrollbar-hide">
              {navGroups.map((group) => (
                <div key={group.title} className="group/chamber">
                  <h3 className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.15em] mb-3 px-3 border-l border-blue-700/50">
                    {group.title}
                  </h3>
                  <ul className="space-y-1">
                    {group.items.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className={`flex items-center px-3 py-2 text-sm rounded-md transition-all duration-200 ${
                              isActive
                                ? "bg-gold text-blue-900 font-bold shadow-md transform translate-x-1"
                                : "text-blue-100 hover:bg-blue-800/50 hover:text-white hover:translate-x-1"
                            }`}
                          >
                            {item.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="p-4 bg-blue-950 text-center border-t border-blue-900">
              <p className="text-[10px] text-blue-400/80 italic font-serif">“Soli Deo Gloria”</p>
            </div>
          </aside>

          {/* 🚀 THE CONTENT AREA */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Top Identity Bar */}
            <NavBar /> 
            
            {/* The Altar of Work */}
            <main className="flex-1 overflow-y-auto p-8 bg-gray-50/50 scroll-smooth">
              <div className="max-w-6xl mx-auto">
                {children}
              </div>
            </main>
          </div>
        </div>
      </ScrollProvider>
    </WitnessProvider>
  );
}