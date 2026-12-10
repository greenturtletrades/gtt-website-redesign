import { apiPost } from "./client";

export interface InvestorPilotPayload {
  fullName: string;
  company: string;
  email: string;
  requestId: string;
}

export function requestInvestorPilot(payload: InvestorPilotPayload) {
  return apiPost<{ ok: boolean; id: string }>("/api/investor/pilot", payload);
}
