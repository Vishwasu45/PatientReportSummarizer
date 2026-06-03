const BASE = '/api';

export interface Patient {
  id: number;
  name: string;
  patientId: string;
  dateOfBirth: string;
  createdAt: string;
}

export interface ReportInfo {
  id: number;
  fileName: string;
  contentType: string;
  summary: string | null;
  extractedText: string | null;
  createdAt: string;
}

export async function getPatients(): Promise<Patient[]> {
  const res = await fetch(`${BASE}/patients`);
  return res.json();
}

export async function getPatient(id: number): Promise<Patient> {
  const res = await fetch(`${BASE}/patients/${id}`);
  return res.json();
}

export async function createPatient(data: { name: string; patientId: string; dateOfBirth: string }): Promise<Patient> {
  const res = await fetch(`${BASE}/patients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getReports(patientId: number): Promise<ReportInfo[]> {
  const res = await fetch(`${BASE}/patients/${patientId}/reports`);
  return res.json();
}

export async function uploadReport(patientId: number, file: File): Promise<ReportInfo> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${BASE}/patients/${patientId}/reports`, { method: 'POST', body: form });
  return res.json();
}

export async function generateSummary(reportId: number): Promise<ReportInfo> {
  const res = await fetch(`${BASE}/reports/${reportId}/summarize`, { method: 'POST' });
  return res.json();
}

export function getThumbnailUrl(reportId: number): string {
  return `${BASE}/reports/${reportId}/thumbnail`;
}

export function getFileUrl(reportId: number): string {
  return `${BASE}/reports/${reportId}/file`;
}

export async function chatWithPatient(
  patientId: number,
  question: string,
): Promise<string> {
  const res = await fetch(`${BASE}/patients/${patientId}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  const data = await res.json();
  return data.answer;
}
