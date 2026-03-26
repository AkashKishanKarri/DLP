import { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function Login() {

    const [isRegister, setIsRegister] = useState(false);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [name, setName] = useState("");
    const [domain, setDomain] = useState("");
    const [role, setRole] = useState("member");

    const navigate = useNavigate();

    const handleLogin = async () => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const role = docSnap.data().role;

                if (role === "admin") {
                    navigate("/admin");
                } else {
                    navigate("/member");
                }
            } else {
                alert("User role not found in database");
            }

        } catch (error) {
            alert(error.message);
        }
    };

    const handleRegister = async () => {
        try {

            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            await setDoc(doc(db, "users", user.uid), {
                name: name,
                email: email,
                domain: domain,
                role: role
            });

            alert("Registration successful. Please enroll your face.");

            window.location.href =
                `http://127.0.0.1:8000/enroll-camera?uid=${user.uid}&email=${email}&name=${name}`;

        } catch (error) {
            alert(error.message);
        }
    };


    return (
        <div>

            {!isRegister ? (
                <>
                    <h2>Club Login</h2>

                    <input type="email" placeholder="Email"
                        onChange={(e) => setEmail(e.target.value)} />
                    <br />

                    <input type="password" placeholder="Password"
                        onChange={(e) => setPassword(e.target.value)} />
                    <br />

                    <button onClick={handleLogin}>Login</button>

                    <p>
                        New member?
                        <button onClick={() => setIsRegister(true)}>Register</button>
                    </p>
                </>
            ) : (
                <>
                    <h2>Register Member</h2>

                    <input type="text" placeholder="Name"
                        onChange={(e) => setName(e.target.value)} />
                    <br />

                    <input type="email" placeholder="Email"
                        onChange={(e) => setEmail(e.target.value)} />
                    <br />

                    <input type="text" placeholder="Domain"
                        onChange={(e) => setDomain(e.target.value)} />
                    <br />

                    <select onChange={(e) => setRole(e.target.value)}>
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                    </select>
                    <br />

                    <input type="password" placeholder="Password"
                        onChange={(e) => setPassword(e.target.value)} />
                    <br />

                    <button onClick={handleRegister}>Register</button>

                    <p>
                        Already have an account?
                        <button onClick={() => setIsRegister(false)}>Login</button>
                    </p>
                </>
            )}

        </div>
    );
}

export default Login;