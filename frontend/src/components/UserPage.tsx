import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from "react"

function Userinfocard({user_data} /*needs a second argument for id number*/) {
    return (
        <div>
                    <ul>
                        <li>username: {user_data.username}</li>
                        <li>email: {user_data.email}</li>
                    </ul> <br/> <br/>
                    <Link to={"/user/" + /*something to get id here*/ + "/bookmarks"}>Bookmarks</Link> <br/>
                    <Link to={"/user/" + /*something to get id here*/ + "/searches"}>searches</Link>
                </div>
    );
}

function userpage() {
    const navigate = useNavigate();
    const id = 0;
    const [user, setUser] = useState([]);
    
    const [showLogin, setShowLogin] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    //something needed to check for what user token there is, instead of the hardcoded user id
    useEffect(() => {
        fetch('http://localhost:3000/api/users/' + id)
            .then(res => res.json())
            .then(data => setUser(data.results));
    }, []);

    return (
        <main>
           {/* {/* Navbar }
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
            )}
            */}
            <section>
                {isLoggedIn ? (
                    
                    <div>
                        <Userinfocard user_data={user}></Userinfocard>
                    </div>):(
                    <div>
                        <p>please log in to view profile</p> <button onClick={() => navigate("/login")}></button>
                    </div>
                )}
                    
            </section>

        </main>
    )
}