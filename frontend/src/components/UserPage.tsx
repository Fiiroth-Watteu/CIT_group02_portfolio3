import { Link, useNavigate } from 'react-router'
import { useEffect, useState } from "react"
import { useAuth } from '../context/AuthContext';

interface UserProfile {
  username: string;
  email: string;
}

function Userinfocard({user_data, id}: {user_data: UserProfile} /*needs a second argument for id number*/) {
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

function Userpage() {
    const navigate = useNavigate();
    //hardcoded test value
    //const id = 0;
    const { user, token } = useAuth();
    const id = user?.id;
    const [profile, setProfile] = useState<UserProfile || null>(null);

    //something needed to check for what user there is, instead of the hardcoded user id
    useEffect(() => {

        if(!id) return;

        fetch('http://localhost:3000/api/users/${id}')
            .then(res => res.json())
            .then(data => setProfile(data.results));
    }, []);

    return (
        <main>
           
            <section>
                {id ? (
                    
                    <div>
                        <Userinfocard user_data={}></Userinfocard>
                    </div>):(
                    <div>
                        <p>please log in to view profile</p> <button onClick={() => navigate("/login")}></button>
                    </div>
                )}
                    
            </section>

        </main>
    )
}