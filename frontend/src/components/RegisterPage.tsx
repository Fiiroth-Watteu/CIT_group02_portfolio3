//is WIP
import { useState, type ChangeEvent } from "react"
import { Link, useNavigate } from 'react-router-dom'

function RegisterPage() {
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
        //something here to send to register page and recive token then navigate to main page or profile
        try {
            await fetch('/api/users', {
                method: "POST",
                body: JSON.stringify({username, email, password})
            })
            .then(response => {
                if(!response.ok) {
                //something to show what error was given by the route
                return response.json().then(response => {throw new Error(response.error)})
            } return response.json()
            })
            .then(data => data.results);
            //something to get token and then to navigate to main or profile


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
        setPasswordMatch(a => ({...a, [key]: value}));
        /*const password = formData.get("password") as string;
        const confirm_password = formData.get("confirm_password") as string;*/
        if(PasswordMatch.password !== PasswordMatch.confirm_password) {
            setMismatch(true);
            return
        } else {
            setMismatch(false);
        };
    }

    return (
        <main>
            <form action={handleSubmit}>
                <input type="text" name="username" /> <br/>
                <input type="text" name="email" /> <br/>
                <input type="password" name="password" onChange={handleChange}/> <br/>
                <input type="password" name="confirm_password" onChange={handleChange}/> <br/>
                <button>Submit</button>
            </form>
            <p hidden = {mismatch} color="red" >"password" and "confirm password" must match</p>
            <p hidden = {wasError.bool} color="red" >Error registering user: {wasError.error_message}</p>
            <p>don't have a user?</p> <Link to="/login">login here</Link>
        </main>
    );
}

export default RegisterPage;