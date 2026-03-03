import { useEffect, useState } from "react";
import { getResidents } from "../services/api.jsx";

function ResidentList({ onSelect }) {
    const [residents, setResidents] = useState([]);

    useEffect(() => {
        getResidents().then(data => setResidents(data));
    }, []);

    return (
        <div>
            <h2>Beboere</h2>
            {residents.map(resident => (
                <button key={resident.id} onClick={() => onSelect(resident)}>
                    {resident.name}
                </button>
            ))}
        </div>
    );
}

export default ResidentList;
