import React, { useEffect, useState } from "react";
import "../css/ResidentDetail.css";
import {
    getObservations,
    createObservation,
    getMedications,
    getVisitPlan,
    getEvents,
    startEvent,
    stopEvent,
    getJournalEntries,
    createJournalEntry
} from "../services/api";

export default function ResidentDetail({ resident }) {

    const [tab, setTab] = useState("overview");

    const [observations, setObservations] = useState([]);
    const [medications, setMedications] = useState([]);
    const [visitPlan, setVisitPlan] = useState(null);

    const [events, setEvents] = useState([]);
    const [activeEvent, setActiveEvent] = useState(null);

    const [journalEntries, setJournalEntries] = useState([]);

    const [newObsTitle, setNewObsTitle] = useState("");
    const [newObsText, setNewObsText] = useState("");
    const [newEventType, setNewEventType] = useState("");

    const [journalText, setJournalText] = useState("");
    const [dayStatus, setDayStatus] = useState("Rolig dag");

    const [eventDescription, setEventDescription] = useState("");
    const [eventHelpedBy, setEventHelpedBy] = useState("");
    const [eventTrigger, setEventTrigger] = useState("");
    const [showEventForm, setShowEventForm] = useState(false);
    const [selectedTimelineItem, setSelectedTimelineItem] = useState(null);

    useEffect(() => {
        if (!resident) return;
        fetchData();
    }, [resident]);

    const fetchData = async () => {
        setObservations(await getObservations(resident.id));
        setMedications(await getMedications(resident.id));
        setVisitPlan(await getVisitPlan(resident.id).catch(() => null));
        setEvents(await getEvents(resident.id));
        setJournalEntries(await getJournalEntries(resident.id));
    };

    // ===========================
    // HÆNDELSER
    // ===========================

    const startEventHandler = async (type) => {
        const event = await startEvent(resident.id, type);
        setActiveEvent(event);
        fetchData();
    };

    const stopEventHandler = () => {
        setShowEventForm(true);
    };

    const saveEventHandler = async () => {
        await stopEvent(activeEvent.id, {
            description: eventDescription,
            helpedBy: eventHelpedBy,
            trigger: eventTrigger
        });

        setActiveEvent(null);
        setShowEventForm(false);
        setEventDescription("");
        setEventHelpedBy("");
        setEventTrigger("");

        fetchData();
    };
    // ===========================
    // DAGBOG
    // ===========================

    const handleAddJournal = async () => {
        if (!journalText) return;
        await createJournalEntry(resident.id, dayStatus, journalText);
        setJournalText("");
        fetchData();
    };

    return (
        <div className="resident-detail-container">

            <div className="resident-header">
                <img
                    src={resident.avatar || "/default-avatar.png"}
                    alt={resident.name}
                    className="resident-avatar"
                />
                <div>
                    <h2>{resident.name}</h2>
                    <p>Værelse {resident.roomNumber}</p>
                </div>
            </div>

            {/* TABS */}
            <div className="tabs">
                <button onClick={() => setTab("overview")} className={tab === "overview" ? "active" : ""}>Overblik</button>
                <button onClick={() => setTab("events")} className={tab === "events" ? "active" : ""}>Hændelser</button>
                <button onClick={() => setTab("journal")} className={tab === "journal" ? "active" : ""}>Dagbog</button>
                <button onClick={() => setTab("medication")} className={tab === "medication" ? "active" : ""}>Medicin</button>
                <button onClick={() => setTab("visitPlan")} className={tab === "visitPlan" ? "active" : ""}>Besøgsplan</button>
            </div>

            {/* ================= OVERBLIK (TIMELINE) ================= */}

            {tab === "overview" && (
                <div className="timeline">

                    {events.filter(e => e.endTime).length === 0 && (
                        <p style={{ color: "#777" }}>Ingen afsluttede hændelser endnu.</p>
                    )}

                    {events
                        .filter(e => e.endTime)
                        .map(event => (
                            <div
                                key={event.id}
                                className="timeline-item clickable"
                                onClick={() => setSelectedTimelineItem(event)}
                            >
                                <div className="timeline-dot"></div>
                                <div>
                                    <h4>{event.type}</h4>
                                    <small>
                                        {event.endTime
                                            ? new Date(event.endTime).toLocaleString()
                                            : new Date(event.startTime).toLocaleString()}
                                    </small>
                                </div>
                            </div>
                        ))}

                    {selectedTimelineItem && (
                        <div className="event-detail-popup">
                            <h3>{selectedTimelineItem.type}</h3>
                            <p><strong>Beskrivelse:</strong> {selectedTimelineItem.description || "Ingen beskrivelse"}</p>
                            <p><strong>Hjalp:</strong> {selectedTimelineItem.helpedBy || "-"}</p>
                            <p><strong>Trigger:</strong> {selectedTimelineItem.trigger || "-"}</p>
                            <button onClick={() => setSelectedTimelineItem(null)}>Luk</button>
                        </div>
                    )}

                </div>
            )}
            {tab === "events" && (
                <div>

                    {!activeEvent && (
                        <div className="event-grid">
                            {["URO","AGGRESSIV","ANGST","VANDRING","FALD","FORVIRRING","SØVN"]
                                .map(type => (
                                    <button
                                        key={type}
                                        className="event-btn"
                                        onClick={() => startEventHandler(type)}
                                    >
                                        {type}
                                    </button>
                                ))}
                        </div>
                    )}

                    {activeEvent && !showEventForm && (
                        <div className="active-event">
                            <h3>Aktiv hændelse: {activeEvent.type}</h3>
                            <button className="stop-btn" onClick={stopEventHandler}>
                                Afslut hændelse
                            </button>
                        </div>
                    )}

                    {showEventForm && (
                        <div className="event-form">
                            <h3>Afslut hændelse</h3>

                            <textarea
                                placeholder="Beskriv hændelsen..."
                                value={eventDescription}
                                onChange={(e) => setEventDescription(e.target.value)}
                            />

                            <select
                                value={eventHelpedBy}
                                onChange={(e) => setEventHelpedBy(e.target.value)}
                            >
                                <option value="">Hvad hjalp?</option>
                                <option>Samtale</option>
                                <option>Roligt miljø</option>
                                <option>Musik</option>
                                <option>Medicin</option>
                            </select>

                            <select
                                value={eventTrigger}
                                onChange={(e) => setEventTrigger(e.target.value)}
                            >
                                <option value="">Mulig trigger?</option>
                                <option>Støj</option>
                                <option>Besøg</option>
                                <option>Bad/Påklædning</option>
                                <option>Skift i rutine</option>
                            </select>

                            <button className="save-btn" onClick={saveEventHandler}>
                                Gem hændelse
                            </button>
                        </div>
                    )}

                </div>
            )}

            {/* ================= DAGBOG ================= */}

            {tab === "journal" && (
                <div>
                    <div className="journal-form">
                        <select value={dayStatus} onChange={e => setDayStatus(e.target.value)}>
                            <option>Rolig dag</option>
                            <option>Urolig dag</option>
                        </select>

                        <textarea
                            placeholder="Daglig note..."
                            value={journalText}
                            onChange={e => setJournalText(e.target.value)}
                        />

                        <button onClick={handleAddJournal}>Gem</button>
                    </div>

                    {journalEntries.map(entry => (
                        <div key={entry.id} className="journal-card">
                            <h4>{entry.dayStatus}</h4>
                            <p>{entry.note}</p>
                            <small>{new Date(entry.createdAt).toLocaleString()}</small>
                        </div>
                    ))}
                </div>
            )}

            {/* ================= MEDICIN ================= */}

            {tab === "medication" && (
                <div className="medication-tab">
                    {["MORGEN", "MIDDAG", "AFTEN", "NAT"].map(time => (
                        <div key={time} className="medication-block">
                            <h4>{time}</h4>
                            {medications
                                .filter(m => m.timeOfDay === time)
                                .map(m => (
                                    <div key={m.id} className="med-card">
                                        {m.name} - {m.dose} stk
                                    </div>
                                ))}
                        </div>
                    ))}
                </div>
            )}

            {/* ================= BESØGSPLAN ================= */}

            {tab === "visitPlan" && visitPlan && (
                <div className="visit-card">
                    <h3>Formål</h3>
                    <p>{visitPlan.purpose}</p>

                    <h3>Hjælp og støtte</h3>
                    <p>{visitPlan.support}</p>

                    <h3>Hvad skal gøres</h3>
                    <p>{visitPlan.actions}</p>

                    <h3>Særlige hensyn</h3>
                    <p>{visitPlan.specialAttention}</p>
                </div>
            )}
        </div>
    );
}