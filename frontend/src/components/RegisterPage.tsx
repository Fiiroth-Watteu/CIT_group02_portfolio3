import { useState, type ChangeEvent } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RegisterPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [passwords, setPasswords] = useState({
        password: "",
        confirm_password: ""
    });
    const inputsFilled = passwords.password.length > 0 && passwords.confirm_password.length > 0;
    const [mismatch, setMismatch] = useState(false);
    const [wasError, setWasError] = useState({
        bool: false,
        error_message: ""
    });
    

    const isFormInvalid = mismatch || !inputsFilled;

    async function handleSubmit(formData: FormData) {
        const username = formData.get("username") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const confirmPassword = String(formData.get("confirm_password") ?? "");

        if (!confirmPassword) {
            setWasError({
                bool: true,
                error_message: "Please confirm your password.",
            });
            return;
        }

        try {
            setWasError({bool: false, error_message: ""})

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
            setWasError({
                bool: true,
                error_message: error instanceof Error ? error.message : String(error),
            });
        }
        
        
    }

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
        const key = e.target.name;
        const value = e.target.value;
        const nextPasswords = {
        ...passwords,
        [key]: value,
        };
        setPasswords(nextPasswords);
        setMismatch(nextPasswords.password !== nextPasswords.confirm_password);
    }

    return (
        <main>
            <form action={handleSubmit}>
                <>username:</> <br/>
                <input type="text" name="username"/> <br/>
                <>email: </> <br/>
                <input type="text" name="email"/> <br/>
                <>password:</> <br/>
                <input type="password" name="password" onChange={handleChange}/> <br/>
                <>confirm password:</> <br/>
                <input type="password" name="confirm_password" onChange={handleChange}/> <br/>
                <button disabled = {isFormInvalid}>Submit</button>
            </form>
            <p hidden = {!mismatch} style={{ color: "red" }} >"password" and "confirm password" must match</p>
            <p hidden = {!wasError.bool} style={{ color: "red" }} >Error registering user: {wasError.error_message}</p>
            <p>don't have a user? <Link to="/login">login here</Link></p> 
        </main>
    );
}

export default RegisterPage;