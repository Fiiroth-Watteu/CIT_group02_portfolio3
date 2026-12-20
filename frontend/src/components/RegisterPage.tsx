import { useState, type ChangeEvent } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RegisterPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [PasswordMatch, setPasswordMatch] = useState({
        password: "",
        confirm_password: ""
    });
    const [mismatch, setMismatch] = useState(false);
    const [wasError, setWasError] = useState({
        bool: false,
        error_message: ""
    });

    async function handleSubmit(formData: FormData) {
        const username = formData.get("username") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        try {
            const response = await fetch("/api/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json", 
                },
                body: JSON.stringify({ username, email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Registration failed");
            }

            await login(username, password);

            navigate("/")
        } catch (error) {
            const boolKey = "bool";
            const boolvalue = true;
            setWasError(a => ({...a, [boolKey]: boolvalue}));
            const errorKey = "error_message";
            const errorvalue = String(error);
            setWasError(a => ({...a, [errorKey]: errorvalue}));
        }
        
        
    }

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
        const key = e.target.name;
        const value = e.target.value;
        const nextPasswords = {
        ...PasswordMatch,
        [key]: value,
        };
        setPasswordMatch(nextPasswords);
        if(nextPasswords.password.length === 0 || nextPasswords.confirm_password.length === 0) {
            setMismatch(false);
            return;
        }
        
        setMismatch(nextPasswords.password !== nextPasswords.confirm_password);
    }

    return (
        <main>
            <form action={handleSubmit}>
                <>username:</> <br/>
                <input type="text" name="username" /> <br/>
                <>email: </> <br/>
                <input type="text" name="email" /> <br/>
                <>password:</> <br/>
                <input type="password" name="password" onChange={handleChange}/> <br/>
                <>confirm password:</> <br/>
                <input type="password" name="confirm_password" onChange={handleChange}/> <br/>
                <button disabled = {mismatch}>Submit</button>
            </form>
            <p hidden = {!mismatch} style={{ color: "red" }} >"password" and "confirm password" must match</p>
            <p hidden = {!wasError.bool} style={{ color: "red" }} >Error registering user: {wasError.error_message}</p>
            <p>don't have a user? <Link to="/login">login here</Link></p> 
        </main>
    );
}

export default RegisterPage;