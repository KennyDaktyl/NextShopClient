"use client";

import { useState } from "react";

// Cały tekst opinii jest w HTML; przycisk tylko zdejmuje przycięcie do 6 linii.
export function GoogleReviewText({ text }: { text: string }) {
	const [expanded, setExpanded] = useState(false);
	const isLong = text.length > 280;

	return (
		<div>
			<p
				className={`whitespace-pre-line text-sm leading-relaxed text-gray-700 ${
					isLong && !expanded ? "line-clamp-6" : ""
				}`}
			>
				{text}
			</p>
			{isLong && (
				<button
					type="button"
					onClick={() => setExpanded((value) => !value)}
					className="mt-1 text-sm font-semibold text-blue-600 hover:underline"
					aria-expanded={expanded}
				>
					{expanded ? "Pokaż mniej" : "Pokaż więcej"}
				</button>
			)}
		</div>
	);
}
