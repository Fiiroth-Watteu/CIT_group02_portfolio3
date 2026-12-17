//is WIP
import { useState } from "react"
import { Link, useNavigate } from 'react-router'
import { useAuth } from "../context/AuthContext";

function LoginPage() {
    const {login} = useAuth();
    const [failed, setFailed] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    async function handleSubmit(formData: FormData) {
        const username = formData.get("username") as string;
        const password = formData.get("password") as string;
        //something to pass the info to the login function. if successful, give token and go back to previous page. if not, return an error
        try {
            await login(username, password);
        
            navigate(-1); 
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not log in.');
            setFailed(true);
        }
        

    }

    return (
        <main >
            {failed && <p color="red">{error}</p>}
            <form action={handleSubmit}>
                <>username:</> <br/>
                <input name="username"/> <br/>
                <>password:</> <br/>
                <input type="password" name="password" /> <br/>
                <button>Submit</button>
            </form><br/>
            <p>don't have a user?</p> <Link to="/register">register here</Link>
        </main>
    );
}

export default LoginPage;