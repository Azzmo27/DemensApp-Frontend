import { useState } from "react";
import { startEvent, stopEvent } from "../services/api.jsx";

function EventControls({ resident }) {
    const [activeEvent, setActiveEvent] = useState(null);

    const handleStart = async (type) => {
        const event = await startEvent(resident.id, type);
        setActiveEvent(event);
    };

    const handleStop = async () => {
        await stopEvent(activeEvent.id);
        setActiveEvent(null);
    };

    return (
        <div>
            <h3>{resident.name}</h3>
            {!activeEvent ? (
                <>
                    <button onClick={() => handleStart("URO")}>Urolig</button>
                    <button onClick={() => handleStart("AGGRESSIV")}>Aggressiv</button>
                    <button onClick={() => handleStart("VANDRING")}>Vandrer</button>
                    <button onClick={() => handleStart("FALD")}>Fald</button>
                </>
            ) : (
                <button onClick={handleStop}>Stop hændelse</button>
            )}
        </div>
    );
}

export default EventControls;
