import { GoogleReviewsResponse } from "@/app/types";
import { GoogleReviewText } from "./GoogleReviewText";

const STAR_PATH =
	"M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z";

const formatRating = (rating: number) =>
	rating.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Stars({ rating, size = 20 }: { rating: number; size?: number }) {
	const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
	const row = (className: string) => (
		<span className={`flex ${className}`}>
			{Array.from({ length: 5 }, (_, i) => (
				<svg key={i} width={size} height={size} viewBox="0 0 20 20" className="shrink-0" aria-hidden="true">
					<path d={STAR_PATH} fill="currentColor" />
				</svg>
			))}
		</span>
	);
	return (
		<span
			role="img"
			aria-label={`Ocena ${formatRating(rating)} na 5`}
			className="relative inline-flex"
		>
			{row("text-gray-300")}
			<span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${percent}%` }}>
				{row("text-yellow-400")}
			</span>
		</span>
	);
}

const EXTERNAL = { target: "_blank", rel: "noopener nofollow" } as const;

export function GoogleReviews({ data }: { data: GoogleReviewsResponse }) {
	const { rating, userRatingCount, reviews } = data;
	if (rating === null || rating === undefined || !userRatingCount) {
		return null;
	}
	const reviewsUri = data.reviewsUri || data.googleMapsUri;
	const writeReviewUrl = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL;

	return (
		<section className="mb-10 rounded-lg border border-gray-200 p-6 sm:p-8">
			<h2 className="mb-2 text-2xl font-semibold">Opinie klientów z Google</h2>
			<div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1">
				<span className="text-3xl font-bold">{formatRating(rating)}</span>
				<Stars rating={rating} size={24} />
				<span className="text-sm text-gray-600">
					na podstawie {userRatingCount} opinii w Google
				</span>
			</div>

			{reviews.length > 0 && (
				<>
					<ul className="mb-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{reviews.map((review, index) => (
							<li
								key={review.googleMapsUri ?? index}
								className="flex flex-col rounded-lg border border-gray-200 p-5 shadow-sm"
							>
								<div className="mb-2 flex items-center gap-3">
									{review.authorPhotoUri && (
										// eslint-disable-next-line @next/next/no-img-element
										<img
											src={review.authorPhotoUri}
											alt=""
											width={40}
											height={40}
											loading="lazy"
											referrerPolicy="no-referrer"
											className="h-10 w-10 rounded-full"
										/>
									)}
									{review.authorUri ? (
										<a href={review.authorUri} {...EXTERNAL} className="font-semibold hover:underline">
											{review.authorName}
										</a>
									) : (
										<span className="font-semibold">{review.authorName}</span>
									)}
								</div>
								<div className="mb-3 flex items-center gap-2">
									<Stars rating={review.rating} size={16} />
									{review.relativePublishTimeDescription && (
										<span className="text-xs text-gray-500">
											{review.relativePublishTimeDescription}
										</span>
									)}
								</div>
								<div className="mb-4 flex-1">
									<GoogleReviewText text={review.text} />
								</div>
								<div className="flex items-center justify-between text-xs">
									{review.googleMapsUri && (
										<a href={review.googleMapsUri} {...EXTERNAL} className="text-blue-600 hover:underline">
											Zobacz w Google Maps
										</a>
									)}
									{review.flagContentUri && (
										<a href={review.flagContentUri} {...EXTERNAL} className="text-gray-400 hover:underline">
											Zgłoś
										</a>
									)}
								</div>
							</li>
						))}
					</ul>
					<p className="mb-5 text-xs text-gray-500">
						Pokazujemy wybrane opinie z oceną 5★ w kolejności trafności według Google.
					</p>
				</>
			)}

			<div className="mb-4 flex flex-wrap gap-3">
				{reviewsUri && (
					<a
						href={reviewsUri}
						{...EXTERNAL}
						className="rounded-md bg-gray-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-900"
					>
						Zobacz wszystkie opinie w Google
					</a>
				)}
				{writeReviewUrl && (
					<a
						href={writeReviewUrl}
						{...EXTERNAL}
						className="rounded-md bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
					>
						Wystaw opinię
					</a>
				)}
			</div>
			<p className="text-[13px] text-[#5E5E5E]" style={{ fontFamily: "Roboto, Arial, sans-serif" }}>
				Ocena i opinie pochodzą z <span translate="no">Google Maps</span>
			</p>
		</section>
	);
}
