//is WIP
import { useState } from "react"

function LoginPage() {
    const [login, setLogin] = useState({
        username: "",
        password: ""
    });

    function handleSubmit(e) {
        const key = e.target.name;
        const value = e.target.value;
        setLogin(a => ({...a, [key]: value}));
        e.PreventDefault();
    }

    return (
        <form onSubmit={handleSubmit}>
            <input value={login.username}
            name="username" />
            <input value={login.password}
            name="password" />
            <button>Submit</button>
        </form>
    );
}