import { useState, useEffect } from "react";

const BACKEND_URL = "http://127.0.0.1:8000";

function AdminDashboard() {

    const [file, setFile] = useState(null);
    const [recognized, setRecognized] = useState([]);
    const [members, setMembers] = useState([]);
    const [selected, setSelected] = useState([]);
    const [eventName, setEventName] = useState("");

    // Fetch all members from backend
    useEffect(() => {
        fetch(`${BACKEND_URL}/members`)
            .then(res => res.json())
            .then(data => setMembers(data));
    }, []);

    const handleUpload = async () => {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(`${BACKEND_URL}/recognize/`, {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        const recognizedNames = data.present || data.recognized_members || [];

        setRecognized(recognizedNames);
        setSelected(recognizedNames);
    };

    const toggleSelection = (name) => {
        if (selected.includes(name)) {
            setSelected(selected.filter(n => n !== name));
        } else {
            setSelected([...selected, name]);
        }
    };

    const saveAttendance = async () => {

        if (!eventName) {
            alert("Please enter event name");
            return;
        }

        await fetch(`${BACKEND_URL}/attendance/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                event_name: eventName,
                present: selected
            })
        });

        alert("Attendance Saved");
    };

    return (
        <div>
            <h2>Admin Dashboard</h2>
            <input
                type="text"
                placeholder="Enter Event Name"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
            />

            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
            <button onClick={handleUpload}>Recognize</button>

            <h3>Mark Attendance:</h3>

            {members.map((member, index) => {
                const email = member.email || member;
                const name = member.name || member;

                return (
                    <div key={email || index}>
                        <input
                            type="checkbox"
                            checked={selected.includes(email)}
                            onChange={() => toggleSelection(email)}
                        />
                        {name} ({email})
                    </div>
                );
            })}

            <br />
            <button onClick={saveAttendance}>Save Attendance</button>
        </div>
    );
}

export default AdminDashboard;