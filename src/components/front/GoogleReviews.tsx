import { MessageSquareText, ShieldCheck, Star } from "lucide-react";
import { GoogleReviewsResponse } from "@/app/types";
import { GoogleReviewText } from "./GoogleReviewText";

const STAR_PATH =
	"M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z";

const formatRating = (rating: number) =>
	rating.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 1 opinia, 2–4 opinie (bez 12–14), pozostałe: opinii. */
const reviewsLabel = (count: number) => {
	const lastDigit = count % 10;
	const lastTwo = count % 100;
	if (count === 1) return "opinia";
	if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return "opinie";
	return "opinii";
};

/** Gwiazdki z częściowym wypełnieniem ostatniej (np. 4,6 = 4 pełne + 60% piątej). */
function Stars({ rating, size = 20 }: { rating: number; size?: number }) {
	const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
	const row = (className: string) => (
		<span className={`flex gap-0.5 ${className}`}>
			{Array.from({ length: 5 }, (_, i) => (
				<svg
					key={i}
					width={size}
					height={size}
					viewBox="0 0 20 20"
					className="shrink-0"
					aria-hidden="true"
				>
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
			{row("text-gray-200")}
			<span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${percent}%` }}>
				{row("text-amber-400 drop-shadow-sm")}
			</span>
		</span>
	);
}

/** Pierścień z oceną: wypełnienie = ocena / 5. */
function RatingRing({ rating }: { rating: number }) {
	const radius = 52;
	const circumference = 2 * Math.PI * radius;
	const filled = (Math.max(0, Math.min(5, rating)) / 5) * circumference;
	return (
		<div className="relative h-36 w-36 shrink-0" aria-hidden="true">
			<svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
				<circle cx="60" cy="60" r={radius} fill="white" stroke="#fde68a" strokeWidth="10" />
				<circle
					cx="60"
					cy="60"
					r={radius}
					fill="none"
					stroke="#f59e0b"
					strokeWidth="10"
					strokeLinecap="round"
					strokeDasharray={`${filled} ${circumference}`}
				/>
			</svg>
			<div className="absolute inset-0 flex flex-col items-center justify-center">
				<span className="text-4xl font-extrabold leading-none text-gray-900">
					{formatRating(rating)}
				</span>
				<span className="mt-1 text-xs font-medium text-gray-500">na 5</span>
			</div>
		</div>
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
	const highlights = [
		{ icon: Star, text: `Średnia ${formatRating(rating)} na 5` },
		{
			icon: MessageSquareText,
			text: `${userRatingCount} ${reviewsLabel(userRatingCount)} klientów w Google`,
		},
		{ icon: ShieldCheck, text: "Płacisz po sprawdzeniu, że klucz działa" },
	];

	return (
		<section className="mb-10 overflow-hidden rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-white p-6 shadow-sm sm:p-8">
			<div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-center md:text-left">
				<RatingRing rating={rating} />
				<div className="flex-1">
					<h2 className="mb-2 text-2xl font-semibold">Opinie klientów z Google</h2>
					<div className="mb-2 flex justify-center md:justify-start">
						<Stars rating={rating} size={30} />
					</div>
					<p className="text-sm text-gray-600">
						{`Średnia ocena ${formatRating(rating)} na 5 na podstawie ${userRatingCount} opinii w Google.`}
					</p>
				</div>
				<div className="flex w-full flex-col gap-3 sm:w-auto">
					{reviewsUri && (
						<a
							href={reviewsUri}
							{...EXTERNAL}
							className="rounded-md bg-gray-900 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-gray-700"
						>
							Zobacz wszystkie opinie w Google
						</a>
					)}
					{writeReviewUrl && (
						<a
							href={writeReviewUrl}
							{...EXTERNAL}
							className="rounded-md border border-amber-400 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-900 transition hover:bg-amber-50"
						>
							★ Wystaw opinię
						</a>
					)}
				</div>
			</div>

			<ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
				{highlights.map(({ icon: Icon, text }) => (
					<li
						key={text}
						className="flex items-center gap-3 rounded-lg bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 shadow-sm ring-1 ring-amber-100"
					>
						<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100">
							<Icon className="h-5 w-5 text-amber-600" aria-hidden="true" />
						</span>
						{text}
					</li>
				))}
			</ul>

			{reviews.length > 0 && (
				<>
					<ul className="mb-4 mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{reviews.map((review, index) => (
							<li
								key={review.googleMapsUri ?? index}
								className="flex flex-col rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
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
										<a
											href={review.authorUri}
											{...EXTERNAL}
											className="font-semibold hover:underline"
										>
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
										<a
											href={review.googleMapsUri}
											{...EXTERNAL}
											className="text-blue-600 hover:underline"
										>
											Zobacz w Google Maps
										</a>
									)}
									{review.flagContentUri && (
										<a
											href={review.flagContentUri}
											{...EXTERNAL}
											className="text-gray-400 hover:underline"
										>
											Zgłoś
										</a>
									)}
								</div>
							</li>
						))}
					</ul>
					<p className="text-xs text-gray-500">
						Pokazujemy wybrane opinie z oceną 5★ w kolejności trafności według Google.
					</p>
				</>
			)}

			<p
				className="mt-5 text-[13px] text-[#5E5E5E]"
				style={{ fontFamily: "Roboto, Arial, sans-serif" }}
			>
				Ocena i opinie pochodzą z <span translate="no">Google Maps</span>
			</p>
		</section>
	);
}
