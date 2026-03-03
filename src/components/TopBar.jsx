import React from "react";
import "../css/TopBar.css";
import logo from "../images/logo.png.png";

export default function TopBar({ activePage, setActivePage }) {
    return (
        <header className="topbar">
            <div className="topbar-left">
                <img
                    src={logo}
                    alt="Logo"
                    className="topbar-logo"
                />
                <div className="topbar-title">
                    <h1>PlejeOverblik</h1>
                    <span>Demens-dokumentation til plejehjem</span>
                </div>
            </div>

            <nav className="topbar-nav">
                <button
                    className={activePage === "dashboard" ? "active" : ""}
                    onClick={() => setActivePage("dashboard")}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>
                    </svg>
                    Overblik
                </button>

                <button
                    className={activePage === "residents" ? "active" : ""}
                    onClick={() => setActivePage("residents")}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0Zm-12 10c0-3.3 3.6-6 8-6s8 2.7 8 6v1H4z"/>
                    </svg>
                    Beboere
                </button>

                <button
                    className={activePage === "reports" ? "active" : ""}
                    onClick={() => setActivePage("reports")}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                            d="M6 2h9l5 5v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 1v5h5M7 12h10M7 16h10M7 20h7"/>
                    </svg>
                    Rapporter
                </button>
            </nav>
        </header>
    );
}