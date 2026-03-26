import { useEffect, useState } from "react";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";

const BACKEND_URL = "http://127.0.0.1:8000";

function MemberDashboard() {

    const [attendance, setAttendance] = useState([]);
    const [email, setEmail] = useState("");

    useEffect(() => {

        const unsubscribe = onAuthStateChanged(auth, (user) => {

            if (user) {
                setEmail(user.email);
            }

        });

        fetch(`${BACKEND_URL}/attendance/`)
            .then(res => res.json())
            .then(data => {
                setAttendance(data);
            });

        return () => unsubscribe();

    }, []);
    console.log("hello");

    return (
        <div>

            <h1>Member Dashboard</h1>

            <h3>Your Attendance</h3>

            {attendance.map((record, index) => {

                const isPresent = record.present.includes(email);

                {
                    attendance.map((record, index) => {

                        return (
                            <div key={index} style={{ marginBottom: "20px" }}>

                                <b>Event:</b> {record.event_name} <br />
                                <b>Date:</b> {record.event_date} <br />

                                <b>Present List:</b> {record.present.join(", ")}

                            </div>
                        );
                    })
                }
            })}

        </div>
    );
}

export default MemberDashboard;