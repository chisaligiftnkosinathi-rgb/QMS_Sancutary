import React, { useState, useEffect, useMemo } from 'react';
import { FileText, Zap, Save, List, Edit, Trash, AlertTriangle, TrendingUp, Users, Clock, CheckCircle, FlaskConical, Gavel } from 'lucide-react';

// Firebase Imports (Global Variables are provided in the environment)
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, query } from 'firebase/firestore';

// --- Utility for simple Markdown to HTML conversion ---
const simpleMarkdownToHtml = (markdown) => {
  if (!markdown) return '';
  let html = markdown;
  // Metadata block removal
  html = html.replace(/---[\s\S]*?---/, '');
  
  // Headers
  html = html.replace(/^# (.*$)/gim, '<h2 class="text-2xl font-bold mt-4 mb-2">$1</h2>');
  html = html.replace(/^## (.*$)/gim, '<h3 class="text-xl font-semibold mt-3 mb-1 border-b pb-1">$1</h3>');
  html = html.replace(/^### (.*$)/gim, '<h4 class="text-lg font-medium mt-2 mb-1">$1</h4>');
  
  // Lists
  html = html.replace(/^\* (.*$)/gim, '<li class="ml-6 list-disc">$1</li>');
  
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Custom: Line breaks to paragraphs/breaks
  html = html.replace(/\n\n/g, '</p><p>');
  html = html.replace(/\n/g, '<br>');

  // Wrap content
  return `<div class="p-4 rounded-lg text-gray-700 leading-relaxed"><p>${html}</p></div>`;
};

// Global config variables provided by the environment
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? initialAuthToken : null;

// --- Main App Component ---
const App = () => {
  const [db, setDb] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState(null);

  // Core Document State
  const [docTitle, setDocTitle] = useState('Test Method Validation Procedure');
  const [docId, setDocId] = useState('QMS-TM-005');
  const [isoClause, setIsoClause] = useState('ISO 9001: 7.1.5 / ISO 17025: 7.2');
  const [docType, setDocType] = useState('Procedure');
  
  // Advanced Compliance State
  const [labDepartment, setLabDepartment] = useState('Analytical Chemistry Lab');
  const [technicalApprover, setTechnicalApprover] = useState('Dr. J. Smith');
  const [documentOwner, setDocumentOwner] = useState('Alice Johnson');

  // Workflow State
  const [status, setStatus] = useState('Draft');
  const [currentRevision, setCurrentRevision] = useState('1.0');
  const [revisionNotes, setRevisionNotes] = useState('Initial Draft for Review');
  
  // Structured Content Fields
  const [purpose, setPurpose] = useState('To define the systematic process for validating all non-standard and modified test methods to ensure they are fit for their intended use, meeting the requirements of both ISO standards.');
  const [scope, setScope] = useState('Applies to all new, modified, or non-standard test methods used in the laboratory accreditation scope.');
  const [definitions, setDefinitions] = useState('Validation: Providing objective evidence that the requirements for a specific intended use or application have been fulfilled.\nMeasurement Uncertainty (MU): Parameter associated with the result of a measurement that characterizes the dispersion of values that could reasonably be attributed to the measurand.');
  const [relatedStandards, setRelatedStandards] = useState('ISO/IEC 17025:2017\nEURACHEM Guide: The Fitness for Purpose of Analytical Methods\nInternal Method IM-005 (Reference)');
  const [equipmentList, setEquipmentList] = useState('HPLC Agilent 1260 (ID: H-003, Calibrated)\nMass Spectrometer (ID: MS-01, Calibrated)');
  const [riskSummary, setRiskSummary] = useState('Risk of inadequate validation leading to incorrect results is High; mitigated by mandatory Technical Review sign-off and inter-laboratory comparison studies.');
  const [processSteps, setProcessSteps] = useState('## 4.1 Validation Planning (ISO 17025: 7.2.2)\n\n## 4.2 Establishing Performance Parameters (e.g., Selectivity, Linearity, LOD, LOQ)\n\n## 4.3 Documentation and Reporting');
  // New Field for Complex Content
  const [detailedContent, setDetailedContent] = useState('The validation study must, at minimum, cover the following performance characteristics as defined by the Technical Manager and documented in Form F-722:\n\n* Specificity/Selectivity\n* Working Range/Linearity\n* Limit of Detection (LOD)\n* Limit of Quantitation (LOQ)\n* Measurement Uncertainty (MU) calculation and reporting.\n\nAll raw data and statistical analysis must be kept in the Validation Project Folder (V.P.F.) and retained for 10 years.');


  const [currentDocId, setCurrentDocId] = useState(null); // Firestore Document ID for editing
  const [savedDocuments, setSavedDocuments] = useState([]);
  
  const DOC_COLLECTION_PATH = `artifacts/${appId}/public/data/qms_lab_documents`;

  // --- 1. Firebase Initialization and Authentication ---
  useEffect(() => {
    if (!firebaseConfig) {
      setStatusMessage({ type: 'error', text: "Firebase config missing. Cannot connect to database." });
      setIsLoading(false);
      return;
    }

    try {
      const app = initializeApp(firebaseConfig);
      const firestore = getFirestore(app);
      const authn = getAuth(app);
      setDb(firestore);

      const setupAuth = async () => {
        try {
          if (initialAuthToken) {
            await signInWithCustomToken(authn, initialAuthToken);
          } else {
            await signInAnonymously(authn);
          }
        } catch (authError) {
          console.error("Firebase Auth Error:", authError);
        }
      };

      setupAuth();

      const unsubscribe = onAuthStateChanged(authn, (user) => {
        if (user) {
          setUserId(user.uid);
        } else {
          setUserId('anon-' + crypto.randomUUID());
        }
        setIsAuthReady(true);
        setIsLoading(false);
      });

      return () => unsubscribe();
    } catch (e) {
      console.error("Firebase Initialization Error:", e);
      setStatusMessage({ type: 'error', text: "Failed to initialize Firebase services." });
      setIsLoading(false);
    }
  }, []);

  // --- 2. Firestore Listener for Public Shared Documents ---
  useEffect(() => {
    if (!db || !isAuthReady) return;

    const q = query(collection(db, DOC_COLLECTION_PATH));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({
        firestoreId: d.id,
        ...d.data()
      }));
      setSavedDocuments(docs.sort((a, b) => a.docId.localeCompare(b.docId)));
      
    }, (err) => {
      console.error("Firestore Snapshot Error:", err);
    });

    return () => unsubscribe();
  }, [db, isAuthReady]);

  // --- 3. Document Generation Logic (Combines structured fields into final Markdown) ---
  const generatedMarkdown = useMemo(() => {
    
    // 1. Formal Document Header (Structured Table/Block)
    const formalHeader = `
# CONTROLLED DOCUMENT HEADER

| Field | Value | Field | Value |
| :--- | :--- | :--- | :--- |
| **Document ID** | ${docId} | **Revision** | ${currentRevision} |
| **Title** | ${docTitle || 'Untitled Document'} | **Status** | ${status} |
| **ISO Compliance** | ${isoClause} | **Lab/Department** | ${labDepartment} |
| **Document Owner** | ${documentOwner} | **Technical Approver** | ${technicalApprover} |

---

`;
    
    // 2. Core QMS Sections
    const coreContent = `
## 1. Purpose & Objectives
${purpose}

## 2. Scope & Applicability
${scope}

## 3. Definitions & Abbreviations
${definitions}

---

## 4. Technical Compliance & Resources

### 4.1 Applicable Equipment/Instrumentation (ISO 17025: 6.4)
${equipmentList}

### 4.2 Related Standards, Methods, and Reference Documents
${relatedStandards}

---

## 5. Risk Assessment Summary (ISO 9001: 6.1 / ISO 17025: 8.5)
${riskSummary}

---

## 6. Process Flow / Requirements
${processSteps}

---

## 7. Detailed Content & Background (Complex Documentation)
${detailedContent}
`;

    // 3. Revision History Table
    const existingDoc = savedDocuments.find(d => d.firestoreId === currentDocId);
    const currentHistory = existingDoc?.revisionHistory || [{ revision: '1.0', date: '[YYYY-MM-DD]', description: 'Initial Draft' }];

    const historyTable = currentHistory.map(item => 
        `| ${item.revision} | ${item.date} | ${item.description} |`
    ).join('\n');


    const revisionBlock = `
---

## 8. Revision History

| Revision | Date | Description of Change |
| :--- | :--- | :--- |
${historyTable}

---

## 9. Approvals and Authorization

| Role | Name | Signature | Date |
| :--- | :--- | :--- | :--- |
| Document Owner | ${documentOwner} | [Signature] | [YYYY-MM-DD] |
| Technical Manager | ${technicalApprover} | [Signature] | [YYYY-MM-DD] |
| QMS Manager | [Signer Name] | [Signature] | [YYYY-MM-DD] |
`;

    return formalHeader + coreContent + revisionBlock;
  }, [docTitle, docId, isoClause, docType, status, currentRevision, purpose, scope, definitions, processSteps, currentDocId, savedDocuments, labDepartment, technicalApprover, documentOwner, relatedStandards, equipmentList, riskSummary, detailedContent]);

  // --- 4. Firestore Save/Update Function (with Revision logic) ---
  const handleSave = async (isNew = true) => {
    if (!db) {
      setStatusMessage({ type: 'error', text: "Database not connected." });
      return;
    }
    if (!docTitle || !docId || !purpose) {
        setStatusMessage({ type: 'error', text: "Document ID, Title, and Purpose are mandatory fields." });
        return;
    }
    
    const existingDoc = savedDocuments.find(d => d.firestoreId === currentDocId);
    let history = existingDoc?.revisionHistory || [];
    let newRevision = currentRevision;
    
    if (currentDocId && status === 'Management Approval' && existingDoc.status !== 'Management Approval') {
        const floatRev = parseFloat(existingDoc.currentRevision || 1.0);
        const nextRev = floatRev + 0.1;
        newRevision = nextRev.toFixed(1);
        
        const newHistoryEntry = {
            revision: newRevision,
            date: new Date().toISOString().split('T')[0],
            description: revisionNotes || `Formal approval and release of revision ${newRevision}`,
        };
        history = [...history, newHistoryEntry];
        setCurrentRevision(newRevision); 
    } else if (isNew) {
        history = [{ revision: '1.0', date: new Date().toISOString().split('T')[0], description: 'Initial Draft' }];
    }

    const docData = {
        title: docTitle, docId: docId, isoClause: isoClause, docType: docType, status: status, currentRevision: newRevision,
        labDepartment: labDepartment, technicalApprover: technicalApprover, documentOwner: documentOwner,
        purpose: purpose, scope: scope, definitions: definitions, processSteps: processSteps,
        relatedStandards: relatedStandards, equipmentList: equipmentList, riskSummary: riskSummary,
        detailedContent: detailedContent, // New field saved
        markdownOutput: generatedMarkdown,
        revisionHistory: history,
        authorId: userId,
        lastUpdated: Date.now(),
    };
    
    try {
        if (isNew || !currentDocId) {
            await addDoc(collection(db, DOC_COLLECTION_PATH), docData);
            setStatusMessage({ type: 'success', text: `New QMS/Lab document ${docId} published successfully!` });
        } else {
            const docRef = doc(db, DOC_COLLECTION_PATH, currentDocId);
            await updateDoc(docRef, docData);
            setStatusMessage({ type: 'success', text: `Document ${docId} updated to Revision ${newRevision}.` });
        }
        
        setRevisionNotes(''); 
        setTimeout(() => setStatusMessage(null), 3000);
    } catch (e) {
        console.error("Error saving document: ", e);
        setStatusMessage({ type: 'error', text: "Failed to save document. Check console for details." });
    }
  };

  // --- 5. Document Management Functions (Load, Clear, Delete) ---
  const loadDocument = (docToLoad) => {
    setDocTitle(docToLoad.title); setDocId(docToLoad.docId); setIsoClause(docToLoad.isoClause); setDocType(docToLoad.docType); setStatus(docToLoad.status);
    setCurrentRevision(docToLoad.currentRevision); setRevisionNotes('');
    setLabDepartment(docToLoad.labDepartment || ''); setTechnicalApprover(docToLoad.technicalApprover || ''); setDocumentOwner(docToLoad.documentOwner || '');
    setPurpose(docToLoad.purpose); setScope(docToLoad.scope); setDefinitions(docToLoad.definitions); setProcessSteps(docToLoad.processSteps);
    setRelatedStandards(docToLoad.relatedStandards || ''); setEquipmentList(docToLoad.equipmentList || ''); setRiskSummary(docToLoad.riskSummary || '');
    setDetailedContent(docToLoad.detailedContent || ''); // Load new field
    
    setCurrentDocId(docToLoad.firestoreId);
    setStatusMessage({ type: 'info', text: `Loaded ${docToLoad.docId} (Rev ${docToLoad.currentRevision}, Status: ${docToLoad.status})`});
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const clearEditor = () => {
    setDocTitle(''); setDocId('QMS-XXX'); setIsoClause(''); setDocType('Procedure'); setStatus('Draft');
    setCurrentRevision('1.0'); setRevisionNotes('Initial Release');
    setLabDepartment(''); setTechnicalApprover(''); setDocumentOwner('');
    setPurpose(''); setScope(''); setDefinitions(''); setProcessSteps('## 4.1 Step 1\n\n## 4.2 Step 2');
    setRelatedStandards(''); setEquipmentList(''); setRiskSummary(''); setDetailedContent(''); // Clear new field
    setCurrentDocId(null);
    setStatusMessage({ type: 'info', text: "Editor cleared. Ready for a new integrated QMS/Lab document." });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleDelete = async (firestoreId, docId) => {
    if (!db) return;

    try {
        await deleteDoc(doc(db, DOC_COLLECTION_PATH, firestoreId));
        if (currentDocId === firestoreId) {
            clearEditor(); 
        }
        setStatusMessage({ type: 'success', text: `Document ${docId} deleted from public QMS repository.` });
        setTimeout(() => setStatusMessage(null), 3000);
    } catch (e) {
        console.error("Error deleting document: ", e);
        setStatusMessage({ type: 'error', text: "Failed to delete document." });
    }
  };

  const statusColors = {
      Draft: 'bg-yellow-100 text-yellow-800 border-yellow-400',
      'Technical Review': 'bg-orange-100 text-orange-800 border-orange-400',
      'Management Approval': 'bg-green-100 text-green-800 border-green-400',
      Retired: 'bg-red-100 text-red-800 border-red-400',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-xl text-indigo-600 animate-pulse">Establishing secure QMS connection...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-inter">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="mb-6 p-4 bg-white rounded-xl shadow-lg border-t-4 border-indigo-600">
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center mb-1">
            <FlaskConical className="w-8 h-8 text-indigo-600 mr-3 animate-pulse" />
            Advanced Integrated QMS/Laboratory Document System
          </h1>
          <p className="text-gray-600 text-sm flex justify-between items-center">
            <span>Structured artifact generation for **complex documents** compliant with ISO 9001 and 17025.</span>
            <span className="font-semibold text-xs text-indigo-500 flex items-center">
                <Users className="w-4 h-4 mr-1"/> User ID: {userId}
            </span>
          </p>
        </header>

        {/* Status Bar */}
        {statusMessage && (
            <div className={`p-3 mb-4 rounded-lg shadow-md flex items-center border-l-4 ${
                statusMessage.type === 'error' ? 'bg-red-100 text-red-700 border-red-400' :
                statusMessage.type === 'success' ? 'bg-green-100 text-green-700 border-green-400' :
                'bg-blue-100 text-blue-700 border-blue-400'
            }`}>
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mr-3"/>
                <span className="font-medium text-sm">{statusMessage.text}</span>
            </div>
        )}

        {/* Main 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Column 1: Document Management (Public Artifacts) */}
          <div className="lg:col-span-3 bg-white p-4 rounded-xl shadow-lg h-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                <List className="w-5 h-5 mr-2 text-indigo-500"/>
                Controlled Documents ({savedDocuments.length})
            </h2>
            <button 
                onClick={clearEditor}
                className="w-full mb-3 px-3 py-2 text-sm font-medium rounded-lg text-indigo-600 border border-indigo-600 hover:bg-indigo-50 transition duration-150 flex items-center justify-center"
            >
                <FileText className="w-4 h-4 mr-2"/> + Start New Document
            </button>
            <div className="space-y-3">
              {savedDocuments.map((docItem) => (
                <div 
                    key={docItem.firestoreId} 
                    className={`p-3 border rounded-lg shadow-sm transition duration-150 ${currentDocId === docItem.firestoreId ? 'bg-indigo-100 border-indigo-500' : 'bg-gray-50 hover:bg-gray-100'}`}
                >
                  <p className="font-semibold text-sm text-gray-900 truncate">{docItem.docId}: {docItem.title}</p>
                  <div className="flex justify-between items-center mt-1">
                      <p className={`px-2 py-0.5 text-xs font-semibold rounded-full ${statusColors[docItem.status] || 'bg-gray-200 text-gray-700'}`}>
                          {docItem.status} (Rev {docItem.currentRevision})
                      </p>
                  </div>
                  <div className="mt-2 flex space-x-2">
                    <button 
                        onClick={() => loadDocument(docItem)}
                        className="flex items-center text-xs text-indigo-600 hover:text-indigo-800"
                        title="Load Document for Editing"
                    >
                        <Edit className="w-3 h-3 mr-1"/> Edit
                    </button>
                    <button 
                        onClick={() => handleDelete(docItem.firestoreId, docItem.docId)}
                        className="flex items-center text-xs text-red-500 hover:text-red-700"
                        title="Delete Document"
                    >
                        <Trash className="w-3 h-3 mr-1"/> Delete
                    </button>
                  </div>
                </div>
              ))}
              {savedDocuments.length === 0 && (
                <p className="text-sm text-gray-500 italic text-center p-4">No shared documents found.</p>
              )}
            </div>
          </div>


          {/* Column 2: Structured Input Editor */}
          <div className="lg:col-span-5 bg-white p-6 rounded-xl shadow-lg h-full">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Gavel className="w-5 h-5 mr-2 text-indigo-500"/>
                Structured Editor: Advanced Dual Compliance (9001 & 17025)
            </h2>

            <div className="space-y-4">
              
              {/* Metadata Block */}
              <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                <h3 className="text-sm font-bold text-gray-700 mb-2 flex items-center"><Clock className="w-4 h-4 mr-1"/> Document and Compliance Metadata</h3>
                <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-500">Document ID</label>
                        <input type="text" className="w-full px-3 py-1 text-sm border border-gray-300 rounded-md" value={docId} onChange={(e) => setDocId(e.target.value)} placeholder="QMS-XXX"/>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-500">Doc Type</label>
                        <select 
                        className="w-full px-3 py-1 text-sm border border-gray-300 rounded-md"
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                        >
                        <option value="Procedure">Procedure (SOP)</option>
                        <option value="Form">Form (Record)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-500">ISO Clauses (9001/17025)</label>
                        <input type="text" className="w-full px-3 py-1 text-sm border border-gray-300 rounded-md" value={isoClause} onChange={(e) => setIsoClause(e.target.value)} placeholder="9001: X.X / 17025: Y.Y"/>
                    </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                    {[
                      ['Lab/Dept.', labDepartment, setLabDepartment], 
                      ['Doc Owner', documentOwner, setDocumentOwner],
                      ['Tech Approver', technicalApprover, setTechnicalApprover]
                    ].map(([label, value, setter]) => (
                        <div key={label}>
                            <label className="block text-xs font-medium text-gray-500">{label}</label>
                            <input type="text" className="w-full px-3 py-1 text-sm border border-gray-300 rounded-md" value={value} onChange={(e) => setter(e.target.value)} placeholder={label}/>
                        </div>
                    ))}
                </div>
              </div>
              
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Document Title</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g., Test Method Validation Procedure"
                />
              </div>

              {/* Structured Content Fields */}
              <div className="space-y-3">
                  <label className="block text-sm font-bold text-gray-700 pt-2">Core Quality & Technical Content (Markdown supported)</label>
                  
                  {[
                   ['1. Purpose', purpose, setPurpose, 'Define the '], 
                   ['2. Scope', scope, setScope, 'Identify boundaries'], 
                   ['3. Definitions', definitions, setDefinitions, 'List key terms (one per line)']
                  ].map(([label, value, setter, placeholder]) => (
                    <div key={label}>
                        <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                        <textarea
                            className="w-full p-2 h-16 border border-gray-300 rounded-lg resize-none text-sm"
                            value={value}
                            onChange={(e) => setter(e.target.value)}
                            placeholder={placeholder}
                        ></textarea>
                    </div>
                  ))}

                  <hr className="my-2 border-gray-200" />
                  
                  {[
                   ['4.1 Equipment/Instrumentation (ISO 17025)', equipmentList, setEquipmentList, 'List ID: Name (one per line)'], 
                   ['4.2 Related Standards / Methods', relatedStandards, setRelatedStandards, 'e.g., ASTM, EPA, internal test methods'], 
                   ['5. Risk Assessment Summary (9001/17025)', riskSummary, setRiskSummary, 'Summary of risks and mitigating controls.']
                  ].map(([label, value, setter, placeholder]) => (
                    <div key={label}>
                        <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                        <textarea
                            className="w-full p-2 h-16 border border-gray-300 rounded-lg resize-none text-sm"
                            value={value}
                            onChange={(e) => setter(e.target.value)}
                            placeholder={placeholder}
                        ></textarea>
                    </div>
                  ))}

                  <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">6. Process Flow / Requirements (Use ## headers for steps)</label>
                      <textarea
                          className="w-full p-3 h-40 border border-gray-300 rounded-lg resize-none font-mono text-xs focus:ring-indigo-500 focus:border-indigo-500"
                          value={processSteps}
                          onChange={(e) => setProcessSteps(e.target.value)}
                          placeholder="## 6.1 Validation Planning\n\n## 6.2 Performance Parameters"
                      ></textarea>
                  </div>

                  {/* NEW COMPLEX CONTENT FIELD */}
                  <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">7. Detailed Content & Background (For complex technical narrative or appendices)</label>
                      <textarea
                          className="w-full p-3 h-40 border border-gray-300 rounded-lg resize-none font-sans text-sm focus:ring-indigo-500 focus:border-indigo-500"
                          value={detailedContent}
                          onChange={(e) => setDetailedContent(e.target.value)}
                          placeholder="Include complex calculations, detailed policy statements, or specific technical appendices here."
                      ></textarea>
                  </div>
              </div>

              {/* Workflow & Save Button */}
              <div className="mt-6 p-3 border border-indigo-200 rounded-lg bg-indigo-50">
                  <h3 className="text-sm font-bold text-indigo-700 mb-2 flex items-center"><CheckCircle className="w-4 h-4 mr-1"/> Document Workflow & Revision ({currentRevision})</h3>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-xs font-medium text-gray-500">Current Status</label>
                          <select 
                            className="w-full px-3 py-1 text-sm border border-gray-300 rounded-md"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                          >
                            <option value="Draft">Draft</option>
                            <option value="Technical Review">Technical Review</option>
                            <option value="Management Approval">Management Approval</option>
                            <option value="Retired">Retired</option>
                          </select>
                      </div>
                      <div>
                          <label className="block text-xs font-medium text-gray-500">Revision Note (for next save/approval)</label>
                          <input type="text" className="w-full px-3 py-1 text-sm border border-gray-300 rounded-md" value={revisionNotes} onChange={(e) => setRevisionNotes(e.target.value)} placeholder="Summary of changes"/>
                      </div>
                  </div>
                  <button
                      onClick={() => handleSave(currentDocId === null)}
                      className="mt-4 w-full flex justify-center items-center px-4 py-2 text-sm font-medium rounded-lg shadow-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 transform hover:scale-[1.01]"
                  >
                      <Save className="w-5 h-5 mr-2" />
                      {currentDocId ? 'Update & Save Changes' : 'Publish New Controlled Document'}
                  </button>
              </div>
            </div>
          </div>
          
          {/* Column 3: Markdown Output and Preview */}
          <div className="lg:col-span-4 bg-gray-100 p-6 rounded-xl shadow-inner h-full max-h-[85vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-indigo-500"/>
                Generated ISO Artifact Preview
            </h2>
            <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-1">Raw Markdown Output (Ready for export)</p>
                <textarea
                    readOnly
                    className="w-full p-3 h-40 text-xs font-mono bg-white border border-gray-300 rounded-lg resize-none"
                    value={generatedMarkdown}
                />
            </div>
            
            <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Visual Preview (Note the **Formal Header Block** at the top)</p>
                <div 
                    className="p-4 bg-white border border-gray-200 rounded-lg shadow-inner overflow-y-auto"
                    dangerouslySetInnerHTML={{ __html: simpleMarkdownToHtml(generatedMarkdown) }}
                />
            </div>

            <div className="mt-4 p-3 bg-indigo-50 border-l-4 border-indigo-400 text-indigo-800 rounded-md flex items-start">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 mr-2"/>
                <p className="text-sm">
                    This system provides **real-time collaboration** by saving documents to the public Firestore repository, fulfilling the requirement for controlled, available documents.
                </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;