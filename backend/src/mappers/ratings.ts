import { givenRating } from "../data/ratings.js";
import { getTitle } from "../data/titles.js";


export function toRatingItem(row: givenRating) {
    return {
        url: `/api/titles/${row.title_id}`,
        primary_title: getTitle(row.title_id),
        score: row.score
    }
};