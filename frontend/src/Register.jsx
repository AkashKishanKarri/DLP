import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "./firebase";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [domain, setDomain] = useState("");
    const [role, setRole] = useState("member");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleRegister = async () => {
        try {

            // Create user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            const user = userCredential.user;

            // Store user profile in Firestore
            await setDoc(doc(db, "users", user.uid), {
                name: name,
                email: email,
                domain: domain,
                role: role
            });

            alert("Registration successful");

            // Go to face enrollment
            window.location.href = "http://127.0.0.1:8000/enroll-camera";

        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div>

            <h2>Register Member</h2>

            <input
                type="text"
                placeholder="Name"
                onChange={(e) => setName(e.target.value)}
            />
            <br />

            <input
                type="email"
                placeholder="Email"
                onChange={(e) => setEmail(e.target.value)}
            />
            <br />

            <input
                type="text"
                placeholder="Domain"
                onChange={(e) => setDomain(e.target.value)}
            />
            <br />

            <select onChange={(e) => setRole(e.target.value)}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
            </select>
            <br />

            <input
                type="password"
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
            />
            <br />

            <button onClick={handleRegister}>
                Register
            </button>

        </div>
    );
}

export default Register;