import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from "react"
import { useAuth } from '../context/AuthContext';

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

    //something needed to check for what user there is, instead of the hardcoded user id
    useEffect(() => {
        fetch('http://localhost:3000/api/users/' + id)
            .then(res => res.json())
            .then(data => setUser(data.results));
    }, []);

    return (
        <main>
           
            <section>
                {id ? (
                    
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