import { GoogleReviewsResponse } from "@/app/types";
import { fetchGetApiData } from "./fetchApiData";

const EMPTY: GoogleReviewsResponse = { rating: null, userRatingCount: 0, reviews: [] };

// Backend trzyma opinie 6 h w cache i ma miesięczny limit zapytań do Google – tu ten sam czas.
export const getGoogleReviews = async (): Promise<GoogleReviewsResponse> => {
	try {
		const response = await fetchGetApiData<GoogleReviewsResponse, {}>({
			query: `/api/front/google-reviews`,
			variables: {},
			next: { tags: ["google-reviews"], revalidate: 21600 },
		});
		if (!response || !("reviews" in response) || !Array.isArray(response.reviews)) {
			return EMPTY;
		}
		return response;
	} catch (error) {
		console.error("getGoogleReviews error:", error);
		return EMPTY;
	}
};
