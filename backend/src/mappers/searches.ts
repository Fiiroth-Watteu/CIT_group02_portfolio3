import { searchHistory } from "../data/searches.js";


export async function toSearchedItem(row: searchHistory) {
    return {
        search_input: row.search_input,
        searched_at: row.searched_at
    };
}