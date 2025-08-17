import type { Clause } from "./iso17025";

export const iso9001Clauses: Clause[] = [
  {
    id: "4",
    clause: "4",
    title: "Context of the Organization",
    intent: "Determine internal/external issues, interested parties, and QMS scope.",
    questions: [
      { id: "4.q1", text: "Are issues & interested parties documented and reviewed?" },
      { id: "4.q2", text: "Is the QMS scope defined and maintained?" },
    ],
  },
  {
    id: "5",
    clause: "5",
    title: "Leadership",
    intent: "Top management demonstrates leadership & commitment.",
    questions: [
      { id: "5.q1", text: "Is the Quality Policy communicated, understood, and applied?" },
      { id: "5.q2", text: "Are roles/responsibilities assigned and known?" },
    ],
  },
  {
    id: "6",
    clause: "6",
    title: "Planning (Risk & Opportunities)",
    intent: "Address risks/opportunities; set measurable quality objectives.",
    questions: [
      { id: "6.q1", text: "Are risks/opportunities logged with mitigation actions?" },
      { id: "6.q2", text: "Are quality objectives measurable and tracked?" },
    ],
  },
  {
    id: "7",
    clause: "7",
    title: "Support",
    intent: "Resources, competence, awareness, communication, documented info.",
    questions: [
      { id: "7.q1", text: "Is there a training/competency matrix with evidence?" },
      { id: "7.q2", text: "Is document control effective (review/approval/version)?" },
    ],
  },
  {
    id: "8",
    clause: "8",
    title: "Operation",
    intent: "Operational planning & control, product/service requirements.",
    questions: [
      { id: "8.q1", text: "Are operational procedures/SOPs current and followed?" },
      { id: "8.q2", text: "Is change control documented for process changes?" },
    ],
  },
  {
    id: "9",
    clause: "9",
    title: "Performance Evaluation",
    intent: "Monitoring, measurement, internal audit, management review.",
    questions: [
      { id: "9.q1", text: "Are internal audits scheduled, executed, and closed with CAPA?" },
      { id: "9.q2", text: "Are management reviews done with inputs/outputs per standard?" },
    ],
  },
  {
    id: "10",
    clause: "10",
    title: "Improvement",
    intent: "Nonconformities and corrective action; continual improvement.",
    questions: [
      { id: "10.q1", text: "Is there a CAPA system with root-cause & effectiveness checks?" },
      { id: "10.q2", text: "Are improvement projects prioritized and tracked?" },
    ],
  },
];
