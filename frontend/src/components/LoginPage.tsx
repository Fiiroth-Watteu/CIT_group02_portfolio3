//is WIP
import { useState } from "react"
import { Link } from 'react-router-dom'

function LoginPage() {
    const [login, setLogin] = useState({
        username: "",
        password: ""
    });
    const [failed, setFailed] = useState(false);

    function handleSubmit(e) {
        const key = e.target.name;
        const value = e.target.value;
        setLogin(a => ({...a, [key]: value}));
        //something here to send the inputs to the authenticator, and if valid, navigate to home page. if not valid, show a message saying user or password was incorrect
        e.PreventDefault();
    }

    return (
        <main >
            {/* Navbar */} {/*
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
            {failed && <p color="red">incorrect username or password</p>}
            <form onSubmit={handleSubmit}>
                <input value={login.username}
                name="username" />
                <input value={login.password}
                name="password" />
                <button>Submit</button>
            </form><br/>
            <p>don't have a user?</p> <Link to="/register">register here</Link>
        </main>
    );
}