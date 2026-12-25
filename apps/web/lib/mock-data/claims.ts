
export type ClaimStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "DOCUMENTS_PENDING"
  | "PROCESSING"
  | "COMPLETED";

export type DocumentStatus =
  | "SUBMITTED"
  | "MISSING"
  | "UNDER_VERIFICATION";

export interface ClaimDocument {
  id: string;
  name: string;
  required: boolean;
  status: DocumentStatus;
}

export interface InsuranceClaim {
  id: string;
  policyNumber: string;

  customer: {
    name: string;
    email: string;
    phone: string;
  };

  hospital: {
    name: string;
    city: string;
  };

  treatment: {
    diagnosis: string;
    admissionDate: string;
    dischargeDate: string;
  };

  claimAmount: number;
  approvedAmount: number | null;

  status: ClaimStatus;
  documents: ClaimDocument[];

  assignedReviewer: string | null;
  submittedAt: string;
  updatedAt: string;
}

export const mockClaims: InsuranceClaim[] = [
  {
    id: "CLM-2026-001",
    policyNumber: "POL-HEALTH-1001",

    customer: {
      name: "Alex Morgan",
      email: "alex@example.com",
      phone: "+1-202-555-0101",
    },

    hospital: {
      name: "City Care Hospital",
      city: "New York",
    },

    treatment: {
      diagnosis: "Appendicitis",
      admissionDate: "2026-12-10",
      dischargeDate: "2026-12-14",
    },

    claimAmount: 12500,
    approvedAmount: null,

    status: "UNDER_REVIEW",

    documents: [
      {
        id: "DOC-001",
        name: "Hospital Discharge Summary",
        required: true,
        status: "SUBMITTED",
      },
      {
        id: "DOC-002",
        name: "Hospital Bills",
        required: true,
        status: "SUBMITTED",
      },
      {
        id: "DOC-003",
        name: "Prescription",
        required: true,
        status: "MISSING",
      },
      {
        id: "DOC-004",
        name: "Medical Test Reports",
        required: true,
        status: "SUBMITTED",
      },
    ],

    assignedReviewer: "Emily Carter",
    submittedAt: "2026-12-15T10:30:00Z",
    updatedAt: "2026-12-20T08:45:00Z",
  },

  {
    id: "CLM-2026-002",
    policyNumber: "POL-HEALTH-1002",

    customer: {
      name: "Sarah Johnson",
      email: "sarah@example.com",
      phone: "+1-202-555-0102",
    },

    hospital: {
      name: "Metro General Hospital",
      city: "Chicago",
    },

    treatment: {
      diagnosis: "Pneumonia",
      admissionDate: "2026-12-12",
      dischargeDate: "2026-12-17",
    },

    claimAmount: 25000,
    approvedAmount: null,

    status: "DOCUMENTS_PENDING",

    documents: [
      {
        id: "DOC-005",
        name: "Hospital Discharge Summary",
        required: true,
        status: "SUBMITTED",
      },
      {
        id: "DOC-006",
        name: "Hospital Bills",
        required: true,
        status: "MISSING",
      },
      {
        id: "DOC-007",
        name: "Prescription",
        required: true,
        status: "SUBMITTED",
      },
    ],

    assignedReviewer: null,
    submittedAt: "2026-12-18T09:00:00Z",
    updatedAt: "2026-12-21T11:00:00Z",
  },

  {
    id: "CLM-2026-003",
    policyNumber: "POL-HEALTH-1003",

    customer: {
      name: "James Wilson",
      email: "james@example.com",
      phone: "+1-202-555-0103",
    },

    hospital: {
      name: "Green Valley Medical Center",
      city: "Boston",
    },

    treatment: {
      diagnosis: "Fracture",
      admissionDate: "2026-12-08",
      dischargeDate: "2026-12-11",
    },

    claimAmount: 8400,
    approvedAmount: null,

    status: "PROCESSING",

    documents: [
      {
        id: "DOC-008",
        name: "Hospital Discharge Summary",
        required: true,
        status: "SUBMITTED",
      },
      {
        id: "DOC-009",
        name: "Hospital Bills",
        required: true,
        status: "SUBMITTED",
      },
      {
        id: "DOC-010",
        name: "X-Ray Reports",
        required: true,
        status: "SUBMITTED",
      },
    ],

    assignedReviewer: "Daniel Smith",
    submittedAt: "2026-12-12T12:00:00Z",
    updatedAt: "2026-12-22T10:00:00Z",
  },
];
