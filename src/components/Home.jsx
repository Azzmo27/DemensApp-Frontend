// src/components/Home.jsx
import React, { useEffect, useState } from "react";
import "../css/Home.css";
import { getResidents } from "../services/api";

export default function Home() {
    const [residents, setResidents] = useState([]);

    useEffect(() => {
        fetchResidents();
    }, []);

    const fetchResidents = async () => {
        const data = await getResidents();
        setResidents(data);
    };

    return (
        <div className="home-container">
            <header className="home-header">
                <h1>Velkommen til Plejehjemmet</h1>
                <p>Oversigt over beboere og deres planer</p>
            </header>

            <div className="residents-grid">
                {residents.map(resident => (
                    <div key={resident.id} className="resident-card">
                        <img
                            src={resident.avatar || "/default-avatar.png"}
                            alt={resident.name}
                            className="resident-avatar"
                        />
                        <h3>{resident.name}</h3>
                        <p>Værelse: {resident.roomNumber}</p>
                        <button onClick={() => window.location.href = `/resident/${resident.id}`}>
                            Se detaljer
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
