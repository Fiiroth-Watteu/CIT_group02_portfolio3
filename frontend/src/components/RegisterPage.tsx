//is WIP
import { useState } from "react"

function RegisterPage() {
    const [register, setRegister] = useState({
        username: "",
        email: "",
        password: "",
        confirm_password: ""
    });
    const [mismatch, setMismatch] = useState(false)

    function handleSubmit(e) {
        const key = e.target.name;
        const value = e.target.value;
        setRegister(a => ({...a, [key]: value}));
        if(register.password !== register.password) {
            setMismatch(true);
            return
        };
        e.PreventDefault();
    }

    return (
        <form onSubmit={handleSubmit}>
            <input type="text" name="username" /> <br/>
            <input type="text" name="email" /> <br/>
            <input type="text" name="password" /> <br/>
            <input type="text" name="confirm_password"/> <br/>
            <button>Submit</button>
            <p hidden = {mismatch} >"password" and "confirm password" must match</p>
        </form>
    );
}