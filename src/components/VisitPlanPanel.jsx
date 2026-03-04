import React, { useEffect, useState } from "react";
import { getVisitPlan, updateVisitPlan } from "../services/api";
import "../css/VisitPlanPanel.css";

export default function VisitPlanPanel({ residentId, residentName }) {
    const [plan, setPlan] = useState(null);
    const [draft, setDraft] = useState(null);
    const [openShift, setOpenShift] = useState("DAY"); // DAY/EVENING/NIGHT
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState("");

    useEffect(() => {
        (async () => {
            const data = await getVisitPlan(residentId);
            const fallback = {
                purpose: "",
                support: "",
                actions: "",
                specialAttention: "",
                dayPlan: "",
                eveningPlan: "",
                nightPlan: "",
            };
            const merged = data ? { ...fallback, ...data } : fallback;
            setPlan(merged);
            setDraft(merged);
        })();
    }, [residentId]);

    if (!draft) return null;

    const save = async () => {
        setSaving(true);
        setStatus("");
        try {
            const saved = await updateVisitPlan(residentId, draft);
            setPlan(saved || draft);
            setDraft(saved || draft);
            setStatus("Gemt ✅");
        } catch {
            setStatus("Kunne ikke gemme ❌");
        } finally {
            setSaving(false);
            setTimeout(() => setStatus(""), 2000);
        }
    };

    const reset = () => setDraft(plan);

    return (
        <div className="vp-wrap">
            <div className="vp-header">
                <div>
                    <h3>Besøgsplan</h3>
                    <p className="vp-sub">For {residentName} – redigér og gem direkte.</p>
                </div>

                <div className="vp-actions">
                    <button className="vp-btn ghost" onClick={reset} disabled={saving}>
                        Fortryd
                    </button>
                    <button className="vp-btn primary" onClick={save} disabled={saving}>
                        {saving ? "Gemmer..." : "Gem"}
                    </button>
                    {status && <span className="vp-status">{status}</span>}
                </div>
            </div>

            {/* Standard sektioner */}
            <div className="vp-grid">
                <div className="vp-card">
                    <h4>Formål</h4>
                    <textarea
                        value={draft.purpose}
                        onChange={(e) => setDraft({ ...draft, purpose: e.target.value })}
                        placeholder="Kort formål med indsatsen..."
                    />
                </div>

                <div className="vp-card">
                    <h4>Hjælp og støtte</h4>
                    <textarea
                        value={draft.support}
                        onChange={(e) => setDraft({ ...draft, support: e.target.value })}
                        placeholder="Hvad har beboeren brug for hjælp til?"
                    />
                </div>

                <div className="vp-card">
                    <h4>Hvad skal gøres</h4>
                    <textarea
                        value={draft.actions}
                        onChange={(e) => setDraft({ ...draft, actions: e.target.value })}
                        placeholder="Konkrete handlinger / rutiner..."
                    />
                </div>

                <div className="vp-card">
                    <h4>Særlige hensyn</h4>
                    <textarea
                        value={draft.specialAttention}
                        onChange={(e) =>
                            setDraft({ ...draft, specialAttention: e.target.value })
                        }
                        placeholder="Hvad skal man være ekstra opmærksom på?"
                    />
                </div>
            </div>

            {/* Døgnrytmeplan pr vagt */}
            <div className="vp-accordion">
                <div className="vp-acc-title">
                    <h4>Døgnrytmeplan pr. vagt</h4>
                    <p className="vp-sub">Klik på en vagt for at folde ud.</p>
                </div>

                <AccordionItem
                    title="Dagvagt"
                    icon="🌞"
                    isOpen={openShift === "DAY"}
                    onClick={() => setOpenShift(openShift === "DAY" ? "" : "DAY")}
                >
          <textarea
              value={draft.dayPlan}
              onChange={(e) => setDraft({ ...draft, dayPlan: e.target.value })}
              placeholder="Dagvagt: morgenrutiner, måltider, aktiviteter, observationer..."
          />
                </AccordionItem>

                <AccordionItem
                    title="Aftenvagt"
                    icon="🌙"
                    isOpen={openShift === "EVENING"}
                    onClick={() => setOpenShift(openShift === "EVENING" ? "" : "EVENING")}
                >
          <textarea
              value={draft.eveningPlan}
              onChange={(e) =>
                  setDraft({ ...draft, eveningPlan: e.target.value })
              }
              placeholder="Aftenvagt: ro, konfliktnedtrapning, aftensmad, medicin, sengetid..."
          />
                </AccordionItem>

                <AccordionItem
                    title="Nattevagt"
                    icon="🌚"
                    isOpen={openShift === "NIGHT"}
                    onClick={() => setOpenShift(openShift === "NIGHT" ? "" : "NIGHT")}
                >
          <textarea
              value={draft.nightPlan}
              onChange={(e) => setDraft({ ...draft, nightPlan: e.target.value })}
              placeholder="Nattevagt: tilsyn, natteuro, søvn, fald-risiko, tryghed..."
          />
                </AccordionItem>
            </div>
        </div>
    );
}

function AccordionItem({ title, icon, isOpen, onClick, children }) {
    return (
        <div className={`vp-acc-item ${isOpen ? "open" : ""}`}>
            <button className="vp-acc-btn" onClick={onClick} type="button">
        <span className="vp-acc-left">
          <span className="vp-acc-icon">{icon}</span>
          <span className="vp-acc-text">{title}</span>
        </span>
                <span className="vp-acc-arrow">{isOpen ? "▾" : "▸"}</span>
            </button>

            {isOpen && <div className="vp-acc-body">{children}</div>}
        </div>
    );
}