export type Clause = {
  id: string;
  clause: string;
  title: string;
  intent: string;
  questions: { id: string; text: string }[];
};

export const iso17025Clauses: Clause[] = [
  {
    id: "4.1",
    clause: "4.1",
    title: "Impartiality",
    intent: "Laboratory activities are carried out impartially and structured to safeguard impartiality.",
    questions: [
      { id: "4.1.q1", text: "Have impartiality risks been identified, recorded, and mitigated?" },
      { id: "4.1.q2", text: "Are staff declarations of interest/current employment conflicts recorded?" },
    ],
  },
  {
    id: "4.2",
    clause: "4.2",
    title: "Confidentiality",
    intent: "Information obtained or created during laboratory activities must be confidential and protected.",
    questions: [
      { id: "4.2.q1", text: "Is client data protected with access control and documented rules?" },
      { id: "4.2.q2", text: "Are confidentiality commitments signed and current?" },
    ],
  },
  {
    id: "6.4",
    clause: "6.4",
    title: "Equipment",
    intent: "Equipment is capable of achieving the required measurement accuracy.",
    questions: [
      { id: "6.4.q1", text: "Is there an equipment register with calibration/maintenance intervals?" },
      { id: "6.4.q2", text: "Are out-of-tolerance results handled with impact assessment/CAPA?" },
    ],
  },
  {
    id: "6.5",
    clause: "6.5",
    title: "Metrological Traceability",
    intent: "Measurement results are traceable to SI units where possible.",
    questions: [
      { id: "6.5.q1", text: "Are reference standards traceable to national/international standards?" },
      { id: "6.5.q2", text: "Are certificates current and stored in document control?" },
    ],
  },
  {
    id: "7.2",
    clause: "7.2",
    title: "Selection, Verification & Validation of Methods",
    intent: "Methods are appropriate and validated/verified.",
    questions: [
      { id: "7.2.q1", text: "Is there a method validation/verification record with performance criteria?" },
      { id: "7.2.q2", text: "Are deviations/modified methods documented and authorized?" },
    ],
  },
  {
    id: "7.6",
    clause: "7.6",
    title: "Evaluation of Measurement Uncertainty",
    intent: "The lab evaluates MU for relevant methods.",
    questions: [
      { id: "7.6.q1", text: "Is there an MU model with identified contributors and numeric estimates?" },
      { id: "7.6.q2", text: "Is MU reviewed when method/equipment changes occur?" },
    ],
  },
  {
    id: "7.7",
    clause: "7.7",
    title: "Ensuring the Validity of Results",
    intent: "Ongoing QC, PT/ILC, and monitoring ensure valid results.",
    questions: [
      { id: "7.7.q1", text: "Are control charts, blanks, duplicates, spikes, etc. defined and reviewed?" },
      { id: "7.7.q2", text: "Are PT/ILC results evaluated and CAPA raised when needed?" },
    ],
  },
  {
    id: "8.7",
    clause: "8.7",
    title: "Corrective Actions",
    intent: "Nonconformities are corrected with root-cause and effectiveness checks.",
    questions: [
      { id: "8.7.q1", text: "Is RCA performed (e.g., 5-Whys, Fishbone) and documented?" },
      { id: "8.7.q2", text: "Are effectiveness reviews done and recorded?" },
    ],
  },
];
