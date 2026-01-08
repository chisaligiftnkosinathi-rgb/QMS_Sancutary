import React, { useState, useEffect, useMemo } from 'react';
import { Search, FileText, CheckCircle, Clock } from 'lucide-react';

// Define the structure for a QMS Document
const documents = [
  // HLS 4 & 5: Context, Leadership, Policy
  // Keeping the Quality Manual at the root level for easy access
  { id: 'QMS-001', title: 'Quality Manual & Context Procedure', clause: '4.0 & 5.0', status: 'Completed', filepath: 'qms_sanctuary/quality_manual_and_context.md' },
  
  // HLS 6: Planning - All procedures now in 'procedures/' folder
  { id: 'QMS-002', title: 'Risk and Opportunity Management Procedure', clause: '6.1', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-002_risk_opportunity.md' },
  { id: 'QMS-003', title: 'Quality Objectives Procedure', clause: '6.2', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-003_quality_objectives.md' },
  
  // HLS 7: Support - All procedures now in 'procedures/' folder
  { id: 'QMS-004', title: 'Resources and Competence Procedure', clause: '7.1 & 7.2', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-004_resources_competence.md' },
  { id: 'QMS-005', title: 'Documented Information Procedure', clause: '7.5', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-005_documented_info.md' },
  
  // HLS 8: Operation
  { id: 'QMS-008', title: 'Operational Planning and Control Procedure', clause: '8.1', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-008_operational_planning.md' },
  // UPDATED: Status is now 'Completed' and filepath is added.
  { id: 'QMS-010', title: 'Control of External Providers (Purchasing)', clause: '8.4', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-010_external_providers.md' },

  // HLS 9: Performance Evaluation (Check Phase) - All procedures now in 'procedures/' folder
  { id: 'QMS-006', title: 'QMS Internal Audit Procedure', clause: '9.2', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-006_audit.md' },
  { id: 'QMS-007', title: 'Management Review Procedure', clause: '9.3', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-007_management_review.md' },
  
  // HLS 10: Improvement (Act Phase) - All procedures now in 'procedures/' folder
  { id: 'QMS-009', title: 'Corrective Action Procedure (CAPA)', clause: '10.2', status: 'Completed', filepath: 'qms_sanctuary/procedures/qms-009_capa.md' },
];

// Helper component for styled badges
const StatusBadge = ({ status }) => {
  let colorClass = '';
  let Icon = Clock;

  switch (status) {
    case 'Completed':
      colorClass = 'bg-green-100 text-green-700';
      Icon = CheckCircle;
      break;
    case 'Drafting':
      colorClass = 'bg-yellow-100 text-yellow-700';
      Icon = Clock;
      break;
    case 'Pending':
      colorClass = 'bg-red-100 text-red-700';
      Icon = Clock;
      break;
    default:
      colorClass = 'bg-gray-100 text-gray-700';
  }

  return (
    <span className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full ${colorClass}`}>
      <Icon className="w-3 h-3 mr-1" />
      {status}
    </span>
  );
};

// Main App Component
const App = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter documents based on the search term
  const filteredDocuments = useMemo(() => {
    const lowerCaseSearch = searchTerm.toLowerCase();
    return documents.filter(doc =>
      doc.title.toLowerCase().includes(lowerCaseSearch) ||
      doc.id.toLowerCase().includes(lowerCaseSearch) ||
      doc.clause.includes(searchTerm)
    ).sort((a, b) => {
        // Simple sort to keep the list organized by ID (ascending)
        const aIdNum = parseInt(a.id.split('-')[1]);
        const bIdNum = parseInt(b.id.split('-')[1]);
        return aIdNum - bIdNum;
    });
  }, [searchTerm]);
  
  // Stats calculation
  const totalCount = documents.length;
  const completedCount = documents.filter(doc => doc.status === 'Completed').length;
  const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-inter">
      <div className="max-w-5xl mx-auto">
        
        {/* Header and Progress Bar */}
        <header className="mb-8 p-6 bg-white rounded-xl shadow-lg border-t-4 border-indigo-600">
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center mb-2">
            <FileText className="w-8 h-8 text-indigo-600 mr-3" />
            QMS Document Index Dashboard
          </h1>
          <p className="text-gray-600 mb-4 text-sm">
            Central dashboard for all Standard Operating Procedures (SOPs) and Quality Management System documentation, organized by ISO 9001:2015 High-Level Structure (HLS). **All procedures are now located in the `qms_sanctuary/procedures` folder.**
          </p>

          {/* Progress Bar */}
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-1">
              QMS Documentation Progress: **{completedCount} / {totalCount}** Documents Completed ({progressPercentage}%)
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        </header>

        {/* Search Bar */}
        <div className="mb-6 relative">
          <input
            type="text"
            placeholder="Search by Title, ID, or ISO Clause (e.g., QMS-001, Audit, 8.1)"
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>

        {/* Document Table */}
        <div className="bg-white shadow-xl rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Document ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Procedure Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ISO Clause (HLS)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDocuments.length > 0 ? (
                  filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-indigo-50 transition duration-150">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-indigo-700">
                        {doc.id}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {doc.title}
                        {doc.status === 'Completed' && (
                           <div className="mt-1 text-xs text-indigo-500 font-mono italic">
                            Path: {doc.filepath}
                           </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {doc.clause}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={doc.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500 italic">
                      No procedures found matching "{searchTerm}". Try a different term.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;