//is WIP
import { useState } from "react"
import { Link } from 'react-router-dom'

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
        //check if the entered passwords do not match. can probably make an on change version later that disables the button
        if(register.password !== register.confirm_password) {
            setMismatch(true);
            return
        };
        e.PreventDefault();
    }

    return (
        <main>
            {/* Navbar */} {/* need to fully understand this navbar first. it may even need tweaking
            <nav className="navbar bg-dark" data-bs-theme="dark">
            <div className="container">
                <h2 className="navbar-logo text-white">Movies</h2>

                <input
                type="search"
                className="form-control mx-3"
                placeholder="Search titles and persons"
                aria-label="Search movies"
                />

                <div className="navbar-account">
                {isLoggedIn ? (
                    <button type="button" className="btn btn-link text-white">
                    Profile
                    </button>
                ) : (
                    <button
                    type="button"
                    className="btn btn-link text-white"
                    onClick={() => setShowLogin(true)}
                    >
                    Log in
                    </button>
                )}
                </div>
            </div>
            </nav>

            {showLogin && (
            <div className="login-modal">
                <div className="login-form">
                <h2>Log in</h2>

                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {loginError && <p className="login-error">{loginError}</p>}

                <button type="button" onClick={handleLogin}>
                    Log in
                </button>

                <button
                    type="button"
                    onClick={() => setShowLogin(false)}
                >
                    Cancel
                </button>
                </div>
            </div>
            )} */}
            <form onSubmit={handleSubmit}>
                <input type="text" name="username" /> <br/>
                <input type="text" name="email" /> <br/>
                <input type="text" name="password" /> <br/>
                <input type="text" name="confirm_password"/> <br/>
                <button>Submit</button>
                <p hidden = {mismatch} >"password" and "confirm password" must match</p>
            </form>
            <p>don't have a user?</p> <Link to="/login">register here</Link>
        </main>
    );
}