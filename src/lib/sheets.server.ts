export const spreadsheetId = '1J62Rx3WPMfts-EMbPnTDVi4pP9zXAXpMfdhbHRkmRV8';
export async function appendToSheets(sheet: 'Participantes' | 'Patrocínios', values: (string | boolean)[]) {
 const apiKey = process.env['LOVABLE_API_KEY'];
 const connectionKey = process.env['GOOGLE_SHEETS_API_KEY'];
 if (!apiKey || !connectionKey) throw new Error('Google Sheets connection is not configured');
 const range = sheet === 'Participantes' ? 'Participantes!A:P' : "'Patrocínios'!A:K";
 const response = await fetch(`https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
  method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'X-Connection-Api-Key': connectionKey, 'Content-Type': 'application/json' },
  body: JSON.stringify({ values: [values] }),
 });
 if (!response.ok) {
  const body = await response.text();
  console.error(`Google Sheets [${response.status}]: ${body}`);
  throw new Error(`Google Sheets [${response.status}]: ${body}`);
 }
}