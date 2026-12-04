// The user representation from docs/api-design.md. Never contains the password or hash (2-A.4).
export function toUser(id: number, username: string, email: string) {
    const url = `/api/users/${id}`;
    return {
      url, username, email,
      title_bookmarks: `${url}/title-bookmarks`,
      person_bookmarks: `${url}/person-bookmarks`,
      ratings: `${url}/ratings`,
      searches: `${url}/searches`,
    };
  }