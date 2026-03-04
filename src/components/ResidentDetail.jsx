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
    createJournalEntry,
    updateVisitPlan
} from "../services/api";

export default function ResidentDetail({ resident }) {

    const [tab, setTab] = useState("overview");

    const [observations, setObservations] = useState([]);
    const [medications, setMedications] = useState([]);
    const [visitPlan, setVisitPlan] = useState(null);

    const [events, setEvents] = useState([]);
    const [activeEvent, setActiveEvent] = useState(null);

    const [journalEntries, setJournalEntries] = useState([]);

    const [journalText, setJournalText] = useState("");
    const [dayStatus, setDayStatus] = useState("Rolig dag");

    const [eventDescription, setEventDescription] = useState("");
    const [eventHelpedBy, setEventHelpedBy] = useState("");
    const [eventTrigger, setEventTrigger] = useState("");
    const [showEventForm, setShowEventForm] = useState(false);
    const [selectedTimelineItem, setSelectedTimelineItem] = useState(null);

    // Besøgsplan state
    const [isEditingVisitPlan, setIsEditingVisitPlan] = useState(false);
    const [visitPlanDraft, setVisitPlanDraft] = useState(null);
    const [openShift, setOpenShift] = useState("DAY");
    const [visitPlanStatus, setVisitPlanStatus] = useState("");
    const [savingVisitPlan, setSavingVisitPlan] = useState(false);

    useEffect(() => {
        if (!resident) return;
        fetchData();
    }, [resident]);

    const fetchData = async () => {
        setObservations(await getObservations(resident.id));
        setMedications(await getMedications(resident.id));

        const plan = await getVisitPlan(resident.id).catch(() => null);

        const fallback = {
            purpose: "",
            support: "",
            actions: "",
            specialAttention: "",
            dayPlan: "",
            eveningPlan: "",
            nightPlan: ""
        };

        const merged = plan ? { ...fallback, ...plan } : fallback;

        setVisitPlan(merged);
        setVisitPlanDraft(merged);

        setEvents(await getEvents(resident.id));
        setJournalEntries(await getJournalEntries(resident.id));
    };

    // =======================
    // EVENTS
    // =======================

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

    // =======================
    // JOURNAL
    // =======================

    const handleAddJournal = async () => {

        if (!journalText) return;

        await createJournalEntry(resident.id, dayStatus, journalText);

        setJournalText("");
        fetchData();
    };

    // =======================
    // VISIT PLAN
    // =======================

    const startEditVisitPlan = () => {
        setIsEditingVisitPlan(true);
        setVisitPlanDraft(visitPlan);
    };

    const cancelEditVisitPlan = () => {
        setIsEditingVisitPlan(false);
        setVisitPlanDraft(visitPlan);
    };

    const saveVisitPlan = async () => {

        setSavingVisitPlan(true);

        try {

            const saved = await updateVisitPlan(resident.id, visitPlanDraft);

            setVisitPlan(saved || visitPlanDraft);
            setVisitPlanDraft(saved || visitPlanDraft);

            setVisitPlanStatus("Gemt ✅");
            setIsEditingVisitPlan(false);

            setTimeout(() => setVisitPlanStatus(""), 2000);

        } catch {

            setVisitPlanStatus("Kunne ikke gemme ❌");

        } finally {

            setSavingVisitPlan(false);
        }
    };

    return (
        <div className="resident-detail-container">

            <div className="resident-header">
                {resident.avatar ? (
                    <img
                        src={resident.avatar}
                        alt={resident.name}
                        className="resident-avatar"
                    />
                ) : (
                    <div className="resident-avatar-icon">
                        <svg viewBox="0 0 24 24">
                            <path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z"/>
                        </svg>
                    </div>
                )}
                <div>
                    <h3>{resident.name}</h3>
                    <p className="cpr">CPR: {resident.cprNumber}</p>
                    <p>Værelse {resident.roomNumber}</p>
                </div>
            </div>

            <div className="tabs">
                <button onClick={() => setTab("overview")} className={tab === "overview" ? "active" : ""}>Overblik</button>
                <button onClick={() => setTab("events")} className={tab === "events" ? "active" : ""}>Hændelser</button>
                <button onClick={() => setTab("journal")} className={tab === "journal" ? "active" : ""}>Dagbog</button>
                <button onClick={() => setTab("medication")} className={tab === "medication" ? "active" : ""}>Medicin</button>
                <button onClick={() => setTab("visitPlan")} className={tab === "visitPlan" ? "active" : ""}>Besøgsplan</button>
            </div>

            {/* ================= OVERVIEW ================= */}

            {tab === "overview" && (
                <div className="timeline">

                    {events.filter(e => e.endTime).length === 0 &&
                        <p style={{ color: "#777" }}>Ingen afsluttede hændelser endnu.</p>
                    }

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
                                        {new Date(event.endTime).toLocaleString()}
                                    </small>
                                </div>

                            </div>
                        ))}

                    {selectedTimelineItem && (

                        <div className="event-detail-popup">

                            <h3>{selectedTimelineItem.type}</h3>

                            <p><strong>Beskrivelse:</strong> {selectedTimelineItem.description || "-"}</p>

                            <p><strong>Hjalp:</strong> {selectedTimelineItem.helpedBy || "-"}</p>

                            <p><strong>Trigger:</strong> {selectedTimelineItem.trigger || "-"}</p>

                            <button onClick={() => setSelectedTimelineItem(null)}>Luk</button>

                        </div>

                    )}

                </div>
            )}

            {/* ================= EVENTS ================= */}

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

            {/* ================= JOURNAL ================= */}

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

            {/* ================= MEDICATION ================= */}

            {tab === "medication" && (

                <div className="medication-tab">

                    {["MORGEN","MIDDAG","AFTEN","NAT"].map(time => (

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

            {/* ================= VISIT PLAN ================= */}

            {tab === "visitPlan" && visitPlan && (

                <div className="visit-card">

                    <div className="visitplan-header">

                        <div>
                            <h2>Besøgsplan</h2>
                            <p>Plan og døgnrytme pr vagt</p>
                        </div>

                        <div className="visitplan-actions">

                            {!isEditingVisitPlan ? (

                                <button className="btn-primary" onClick={startEditVisitPlan}>
                                    Redigér
                                </button>

                            ) : (

                                <>
                                    <button className="btn-ghost" onClick={cancelEditVisitPlan}>
                                        Fortryd
                                    </button>

                                    <button className="btn-primary" onClick={saveVisitPlan}>
                                        {savingVisitPlan ? "Gemmer..." : "Gem"}
                                    </button>
                                </>
                            )}

                            {visitPlanStatus && <span>{visitPlanStatus}</span>}

                        </div>

                    </div>

                    {!isEditingVisitPlan && (

                        <>
                            <h3>Formål</h3>
                            <p>{visitPlan.purpose || "-"}</p>

                            <h3>Hjælp og støtte</h3>
                            <p>{visitPlan.support || "-"}</p>

                            <h3>Hvad skal gøres</h3>
                            <p>{visitPlan.actions || "-"}</p>

                            <h3>Særlige hensyn</h3>
                            <p>{visitPlan.specialAttention || "-"}</p>
                        </>
                    )}

                    {isEditingVisitPlan && (

                        <>
                            <textarea
                                value={visitPlanDraft.purpose}
                                onChange={(e)=>setVisitPlanDraft({...visitPlanDraft,purpose:e.target.value})}
                                placeholder="Formål"
                            />

                            <textarea
                                value={visitPlanDraft.support}
                                onChange={(e)=>setVisitPlanDraft({...visitPlanDraft,support:e.target.value})}
                                placeholder="Hjælp og støtte"
                            />

                            <textarea
                                value={visitPlanDraft.actions}
                                onChange={(e)=>setVisitPlanDraft({...visitPlanDraft,actions:e.target.value})}
                                placeholder="Hvad skal gøres"
                            />

                            <textarea
                                value={visitPlanDraft.specialAttention}
                                onChange={(e)=>setVisitPlanDraft({...visitPlanDraft,specialAttention:e.target.value})}
                                placeholder="Særlige hensyn"
                            />
                        </>
                    )}

                    <div className="visitplan-accordion">

                        <Accordion
                            title="Dagvagt"
                            icon="🌞"
                            isOpen={openShift==="DAY"}
                            onToggle={()=>setOpenShift(openShift==="DAY"?"":"DAY")}
                        >
                            {isEditingVisitPlan ? (
                                <textarea
                                    value={visitPlanDraft.dayPlan}
                                    onChange={(e)=>setVisitPlanDraft({...visitPlanDraft,dayPlan:e.target.value})}
                                />
                            ):(
                                <p>{visitPlan.dayPlan || "-"}</p>
                            )}
                        </Accordion>

                        <Accordion
                            title="Aftenvagt"
                            icon="🌙"
                            isOpen={openShift==="EVENING"}
                            onToggle={()=>setOpenShift(openShift==="EVENING"?"":"EVENING")}
                        >
                            {isEditingVisitPlan ? (
                                <textarea
                                    value={visitPlanDraft.eveningPlan}
                                    onChange={(e)=>setVisitPlanDraft({...visitPlanDraft,eveningPlan:e.target.value})}
                                />
                            ):(
                                <p>{visitPlan.eveningPlan || "-"}</p>
                            )}
                        </Accordion>

                        <Accordion
                            title="Nattevagt"
                            icon="🌚"
                            isOpen={openShift==="NIGHT"}
                            onToggle={()=>setOpenShift(openShift==="NIGHT"?"":"NIGHT")}
                        >
                            {isEditingVisitPlan ? (
                                <textarea
                                    value={visitPlanDraft.nightPlan}
                                    onChange={(e)=>setVisitPlanDraft({...visitPlanDraft,nightPlan:e.target.value})}
                                />
                            ):(
                                <p>{visitPlan.nightPlan || "-"}</p>
                            )}
                        </Accordion>

                    </div>

                </div>

            )}

        </div>
    );
}

function Accordion({title,icon,isOpen,onToggle,children}){

    return(

        <div className="acc-item">

            <button className="acc-btn" onClick={onToggle}>

                <span className="acc-left">

                    <span className="acc-icon">{icon}</span>

                    <span className="acc-title">{title}</span>

                </span>

                <span>{isOpen ? "▾" : "▸"}</span>

            </button>

            {isOpen && <div className="acc-body">{children}</div>}

        </div>

    );
}