//is WIP
import { useState } from "react"
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from "../context/AuthContext";

function LoginPage() {
    const [failed, setFailed] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(formData: FormData) {
        const username = formData.get("username") as string;
        const password = formData.get("password") as string;
        //something to pass the info to the login function. if successful, give token and go back to previous page. if not, return an error
        try {
           //login()
        
            navigate(-1); 
        }
        

    }

    return (
        <main >
            {failed && <p color="red">incorrect username or password</p>}
            <form action={handleSubmit}>
                <input name="username" />
                <input type="password" name="password" />
                <button>Submit</button>
            </form><br/>
            <p>don't have a user?</p> <Link to="/register">register here</Link>
        </main>
    );
}

export default LoginPage;