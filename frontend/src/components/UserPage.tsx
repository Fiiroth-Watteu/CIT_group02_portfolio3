import { Link, useNavigate } from 'react-router'
import { useEffect, useState } from "react"
import { useAuth } from '../context/AuthContext';

interface UserProfile {
  username: string;
  email: string;
}

interface BookmarkItem {
  url: string;
  title: {
    url: string;
    primary_title: string;
  };
}

interface PersonBookmarkItem {
  url: string;
  person: {
    url: string;
    primary_name: string;
  };
}

interface RatingItem {
  url: string;
  primary_title: string;
  rating_score: number;
  rated_at: string;
}

interface SearchItem {
    id: string;
    search_input: string;
    searched_at: string;
}

type TabType = 'bookmarks' | 'persons' | 'ratings' | 'searches';

function UserInfoCard({user_data, id}: {user_data: UserProfile; id: number}) {
    const [activeTab, setActiveTab] = useState<TabType>("bookmarks");
    const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
    const [persons, setPersons] = useState<PersonBookmarkItem[]>([]);
    const [ratings, setRatings] = useState<RatingItem[]>([]);
    const [searches, setSearches] = useState<SearchItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [tabError, setTabError] = useState("");
    const { logout, token } = useAuth();
    const navigate = useNavigate();
    
    async function SelectTab(tab: TabType) {
        setActiveTab(tab);
        setTabError("");
        setLoading(true);

        const fetchURL: Record<TabType, string> = {
            bookmarks: `/api/users/${id}/title-bookmarks`,
            persons: `/api/users/${id}/person-bookmarks`,
            ratings: `/api/users/${id}/ratings`,
            searches: `/api/users/${id}/searches`
        };

        try {
            const res = await fetch(fetchURL[tab], {
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
            });
            const data = await res.json();

            if(!res.ok) {
                setTabError(data.error || `failed to fetch ${tab}`)
                return
            }

            const list = data.items ?? [];

            if (tab === 'bookmarks') {
                setBookmarks(list);
            } else if (tab === 'persons') {
                setPersons(list);
            } else if (tab ==='ratings'){
                setRatings(list);
            } else {
                setSearches(list);
            }
        } catch {
            setTabError(`Failed to fetch ${tab}`);
        } finally {
            setLoading(false);
        }
    }

    function LogoutAndHome() {
        logout();
        navigate("/")
    }

    /*
    async function DeleteUser() {

    }
    */
    return (
        <div>
            
            
            <ul>
                <li>username: {user_data.username}</li>
                <li>email: {user_data.email}</li>
            </ul> <br/> <br/>
            <div>
                <button onClick={() => SelectTab("bookmarks")}>Bookmarked titles</button>
                <button onClick={() => SelectTab("persons")}>Bookmarked persons</button>
                <button onClick={() => SelectTab("ratings")}>Ratings</button>
                <button onClick={() => SelectTab("searches")}>Search history</button>
            </div>

            {loading && <p>Loading {activeTab}...</p>}

            {!loading && tabError.length !== 0 && (
                <p>{tabError}</p>
            )}

            {!loading && activeTab === 'bookmarks' && (
                <div>
                <h3>Bookmarked Titles</h3>
                {bookmarks.length === 0 ? (
                    <p>No bookmarks found.</p>
                ) : (
                    <ul>
                    {bookmarks.map((item) => (
                        <li key={item.url}><Link to={item.title.url.slice(4)}>{item.title.primary_title}</Link></li>
                    ))}
                    </ul>
                )}
                </div>
            )}

            {!loading && activeTab === 'persons' && (
                <div>
                <h3>Bookmarked Persons</h3>
                {persons.length === 0 ? (
                    <p>No bookmarked persons found.</p>
                ) : (
                    <ul>
                    {persons.map((item) => (
                        <li key={item.url}><Link to={item.person.url.slice(4)}>{item.person.primary_name}</Link></li>
                    ))}
                    </ul>
                )}
                </div>
            )}

            {!loading && activeTab === 'ratings' && (
                <div>
                <h3>Ratings</h3>
                {ratings.length === 0 ? (
                    <p>No ratings found.</p>
                ) : (
                    <ul>
                    {ratings.map((item, index) => (
                        <li key={item.url ?? index}>
                        <Link to={item.url.slice(4)}>{item.primary_title}</Link> — {item.rating_score}/10
                        </li>
                    ))}
                    </ul>
                )}
                </div>
            )}

            {!loading && activeTab === 'searches' && (
            <div>
            <h3>Search History</h3>
            {searches.length === 0 ? (
                <p>No searches found.</p>
            ) : (
                <ul>
                {searches.map((item, index) => (
                    <li key={item.id ?? index}>
                    {item.search_input} 
                    </li>
                ))}
                </ul>
            )}
            </div>
        )}

        <div>
            <button onClick={LogoutAndHome}>logout</button><br/><br/>
            {/*<h1 color="red">DANGER ZONE:</h1><br/>
            <button onClick={DeteleUser} style={{backgroundColor: "red"}}>Delete user</button>*/}
        </div>

        </div>
    );
}

function UserPage() {
    const navigate = useNavigate();
    //hardcoded test value
    //const id = 0;
    const { user, token } = useAuth();
    const id = user?.id;
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [error, setError] = useState<string | null>(null);

    //something needed to check for what user there is, instead of the hardcoded user id
    useEffect(() => {

        if(id === undefined || id === null || !token) return;

        setError(null);

        fetch(`/api/users/${id}`, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
        })
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            const userData = data.results ?? data;
            if (!userData) throw new Error("Empty profile data");
            setProfile(userData);
        })
        .catch((err) => {
            console.error('Failed to fetch profile:', err);
            setError(err.message || 'Failed to load profile');
        });
    }, [id, token]);

    return (
        <main>
            <section>
                {id ? (
                    error ? (
                        <p>Error: {error}</p>
                    ) :
                    profile ? (
                        <div>
                            <UserInfoCard user_data={profile} id={id} />
                        </div>
                    ) : (
                        <p>Loading profile...</p>
                    )
                ) : (
                <div>
                    <p>Please log in to view profile</p>
                    <button onClick={() => navigate('/login')}>Log in</button>
                </div>
                )}  
            </section>
        </main>
    )
}

export default UserPage;