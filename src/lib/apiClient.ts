// lib/apiClient.ts
export async function fetchDocuments() {
  const res = await fetch('/api/document-control');
  if (!res.ok) throw new Error('Failed to fetch documents');
  return res.json();
}

export async function createDocument(doc: any) {
  const res = await fetch('/api/document-control', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(doc),
  });
  if (!res.ok) throw new Error('Failed to create document');
  return res.json();
}

export async function updateDocumentAPI(id: string, patch: any) {
  const res = await fetch(`/api/document-control/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error('Failed to update document');
  return res.json();
}

export async function archiveDocument(id: string) {
  const res = await fetch(`/api/document-control/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to archive document');
  return res.json();
}
