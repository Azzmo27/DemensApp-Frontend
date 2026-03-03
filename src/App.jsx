import { useEffect, useState } from "react";
import TopBar from "./components/TopBar.jsx";
import ResidentList from "./components/ResidentList.jsx";
import ResidentDetail from "./components/ResidentDetail.jsx";
import { getResidents, getEvents } from "./services/api";

import "./css/AppLayout.css";

function App() {
    const [activePage, setActivePage] = useState("dashboard");
    const [residents, setResidents] = useState([]);
    const [selectedResident, setSelectedResident] = useState(null);

    // ✅ NY: seneste event pr beboer
    const [latestEventByResident, setLatestEventByResident] = useState({});

    useEffect(() => {
        (async () => {
            const data = await getResidents();
            setResidents(data);

            // ✅ Hent seneste hændelse pr beboer (til badges)
            const results = await Promise.all(
                data.map(async (r) => {
                    const evs = await getEvents(r.id).catch(() => []);
                    // Tag seneste afsluttede ellers den seneste startede
                    const lastFinished = evs.find((e) => e.endTime) || evs[0] || null;
                    return [r.id, lastFinished];
                })
            );

            setLatestEventByResident(Object.fromEntries(results));
        })();
    }, []);

    return (
        <div className="app-shell">
            <TopBar activePage={activePage} setActivePage={setActivePage} />

            <main className="app-content">
                {/* DASHBOARD */}
                {activePage === "dashboard" && (
                    <div className="dashboard">
                        <h2>Overblik</h2>
                        <p className="muted">
                            Vælg en beboer for at se observationer, hændelser, medicin og besøgsplan.
                        </p>

                        <div className="resident-grid">
                            {residents.map((r) => {
                                const last = latestEventByResident[r.id];

                                return (
                                    <div
                                        key={r.id}
                                        className="resident-card"
                                        onClick={() => {
                                            setSelectedResident(r);
                                            setActivePage("residents");
                                        }}
                                    >
                                        <img src={r.avatar || "/default-avatar.png"} alt={r.name} />

                                        <div className="resident-card-info">
                                            <h3>{r.name}</h3>
                                            <p>Værelse {r.roomNumber}</p>

                                            {/* ✅ STATUS BADGE */}
                                            {last ? (
                                                <span className={`badge badge-${last.type}`}>
                          {last.type} •{" "}
                                                    {new Date(last.endTime || last.startTime).toLocaleDateString()}
                        </span>
                                            ) : (
                                                <span className="badge badge-none">Ingen hændelser</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* BEBOERE SIDE */}
                {activePage === "residents" && (
                    <div className="split-layout">
                        <aside className="sidebar">
                            <h3>Beboere</h3>
                            <ResidentList
                                onSelect={(r) => {
                                    setSelectedResident(r);
                                    // optional: skift automatisk til detaljer
                                }}
                            />
                        </aside>

                        <section className="detail-area">
                            {selectedResident ? (
                                <ResidentDetail resident={selectedResident} />
                            ) : (
                                <div className="empty-state">
                                    <h2>Vælg en beboer</h2>
                                    <p>Her vil du kunne se journal, hændelser og medicin.</p>
                                </div>
                            )}
                        </section>
                    </div>
                )}

                {/* RAPPORTER */}
                {activePage === "reports" && (
                    <div className="dashboard">
                        <h2>Rapporter</h2>
                        <p className="muted">
                            Her kan I senere eksportere rapport til læge/kommune (PDF).
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;