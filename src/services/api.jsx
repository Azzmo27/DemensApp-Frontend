// src/services/api.jsx
const API_BASE = "http://localhost:8080/api";

// ➤ Beboere
export async function getResidents() {
    const res = await fetch(`${API_BASE}/residents`);
    return res.json();
}

// ➤ Observationer
export async function getObservations(residentId) {
    const res = await fetch(`${API_BASE}/residents/${residentId}/observations`);
    return res.json();
}

// src/services/api.jsx
export async function createObservation(residentId, title, text, eventType) {
    const response = await fetch(`${API_BASE}/residents/${residentId}/observations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, text, eventType }),
    });
    return response.json();
}


// ➤ Events / Hændelser
export async function getEvents(residentId) {
    const res = await fetch(`${API_BASE}/residents/${residentId}/events`);
    if (!res.ok) return [];
    return res.json();
}

// Vi bruger startEvent til at starte en hændelse
export async function startEvent(residentId, type) {
    const res = await fetch(`${API_BASE}/events/start?residentId=${residentId}&type=${type}&userId=1`, {
        method: "POST",
    });
    return res.json();
}

// ➤ Medicin
export async function getMedicationCount(residentId) {
    const res = await fetch(`${API_BASE}/residents/${residentId}/medication-count`);
    return res.json();
}
// 🔹 NY: hent medicin for en beboer
export async function getMedications(residentId) {
    const res = await fetch(`${API_BASE}/residents/${residentId}/medications`);
    return res.json();
}
// 🔹 Hent besøgsplan
export async function getVisitPlan(residentId) {
    const res = await fetch(`${API_BASE}/residents/${residentId}/visit-plan`);
    return res.ok ? res.json() : null;
}



export async function stopEvent(eventId, data) {
    const res = await fetch(`${API_BASE}/events/stop/${eventId}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    return res.json();
}

export async function getJournalEntries(residentId) {
    const res = await fetch(`${API_BASE}/residents/${residentId}/journal`);
    return res.json();
}

export async function createJournalEntry(residentId, dayStatus, note) {
    await fetch(`${API_BASE}/residents/${residentId}/journal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dayStatus, note })
    });
}

