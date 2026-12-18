import { givenRating } from "../data/ratings.js";
import { getTitle } from "../data/titles.js";


export async function toRatingItem(row: givenRating) {
    return {
        url: `/api/titles/${row.title_id}`,
        primary_title: await getTitle(row.title_id),
        score: row.score,
        rated_at: row.rated_at
    }
};