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
    const [search, setSearch] = useState("");

    // ✅ seneste event pr beboer
    const [latestEventByResident, setLatestEventByResident] = useState({});

    // normaliser søgning: fjern mellemrum og bindestreger
    const normalizedSearch = search.toLowerCase().replace(/[\s-]/g, "");

    const filteredResidents = residents.filter((r) => {
        const name = (r.name || "").toLowerCase();
        const cpr = (r.cprNumber || "").toLowerCase().replace(/[\s-]/g, "");
        return (
            name.includes(search.toLowerCase()) ||
            cpr.includes(normalizedSearch)
        );
    });

    useEffect(() => {
        (async () => {
            const data = await getResidents();
            setResidents(data);

            const results = await Promise.all(
                data.map(async (r) => {
                    const evs = await getEvents(r.id).catch(() => []);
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

                        <input
                            className="resident-search"
                            type="text"
                            placeholder="Søg efter navn eller CPR..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <p className="muted">
                            Vælg en beboer for at se observationer, hændelser, medicin og besøgsplan.
                        </p>

                        <div className="resident-grid">
                            {filteredResidents.map((r) => {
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
                                        {r.avatar ? (
                                            <img src={r.avatar} alt={r.name} />
                                        ) : (
                                            <div className="avatar-icon">
                                                <svg viewBox="0 0 24 24">
                                                    <path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z" />
                                                </svg>
                                            </div>
                                        )}

                                        <div className="resident-card-info">
                                            <h3>{r.name}</h3>
                                            <p className="cpr">CPR: {r.cprNumber}</p>
                                            <p>Værelse {r.roomNumber}</p>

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

                        {/* hvis ingen matches */}
                        {filteredResidents.length === 0 && (
                            <p className="muted" style={{ marginTop: "12px" }}>
                                Ingen beboere matcher søgningen.
                            </p>
                        )}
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