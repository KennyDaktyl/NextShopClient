import { getArticlesList } from "@/api/getArticles";
import { getServiceLocalities } from "@/api/getServiceLocalities";
import { homeFaq } from "@/components/seo/Faq";
import {
	BUSINESS_ADDRESS,
	BUSINESS_APPOINTMENT_NOTE,
	BUSINESS_NAME,
	BUSINESS_PHONE,
	MAIN_SERVICES,
} from "@/components/seo/businessInfo";
import { stripHtmlTags } from "@/utils";

export const revalidate = 3600;

// Te same podstrony miejscowości co w sitemap.ts.
const LOCALITY_SERVICES = [
	{ slug: "mobilne-dorabianie-kluczy", label: "klucze" },
	{ slug: "mobilne-kodowanie-pilotow-do-bram", label: "piloty do bram" },
	{ slug: "mobilne-wyrob-pieczatek", label: "pieczątki" },
];

const HIGHLIGHTS = [
	"Dojazd do klienta – Kraków i okolice (punkt w Rybnej po umówieniu).",
	"Płatność po sprawdzeniu, że klucz otwiera auto i uruchamia silnik.",
	"Dekodery Lishi – dorobienie klucza bez oryginału.",
	"Klucze VAG (Audi, Volkswagen, Seat, Skoda) także z roczników po 2016.",
	"Wycena przez telefon po marce, modelu i roczniku auta.",
];

const plainText = (html: string): string =>
	stripHtmlTags(html)
		.replace(/&nbsp;/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&quot;/g, '"')
		.replace(/\s+/g, " ")
		.trim();

export async function GET() {
	const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "";
	const [localities, articlesResponse] = await Promise.all([
		getServiceLocalities(),
		getArticlesList({ params: { page: "1" } }),
	]);
	const articles =
		articlesResponse && "results" in articlesResponse ? articlesResponse.results : [];

	const lines = [
		`# ${BUSINESS_NAME}`,
		"",
		"> Mobilny serwis kluczy samochodowych: dorabianie kluczy i kopiowanie immobilizerów, programowanie pilotów przez OBD, awaryjne otwieranie aut. Audi, VW, Seat, Skoda także po 2016. Dojazd do klienta w Krakowie i okolicach, punkt w Rybnej po umówieniu.",
		"",
		"## Kontakt",
		"",
		`- Adres: ${BUSINESS_ADDRESS}`,
		`- Telefon: ${BUSINESS_PHONE}`,
		`- Godziny: brak stałych godzin otwarcia. ${BUSINESS_APPOINTMENT_NOTE}`,
		`- Kontakt online: ${baseUrl}/kontakt`,
		"",
		"## Usługi",
		"",
		...MAIN_SERVICES.map(
			(service) =>
				`- [${service.name}](${baseUrl}${service.path}): ${
					service.priceFrom !== undefined ? `od ${service.priceFrom} zł` : "cena po rozmowie"
				}`,
		),
		"",
		"## Wyróżniki",
		"",
		...HIGHLIGHTS.map((item) => `- ${item}`),
		"",
		"## Najczęstsze pytania",
		"",
		...homeFaq(localities).flatMap((item) => [`### ${item.q}`, "", plainText(item.a), ""]),
		...(articles.length > 0
			? [
					"## Poradniki",
					"",
					...articles.map((article) => `- [${article.name}](${baseUrl}/blog/${article.slug})`),
					"",
				]
			: []),
		"## Obszar dojazdu",
		"",
		"Klucze samochodowe, immobilizery i awaryjne otwieranie aut z dojazdem do wszystkich miejscowości poniżej.",
		"",
		...localities.map((locality) => {
			const links = LOCALITY_SERVICES.map(
				(service) => `[${service.label}](${baseUrl}/uslugi/${service.slug}-${locality.slug})`,
			).join(", ");
			return `- ${locality.name} (${locality.region_label}): ${links}`;
		}),
		"",
	];

	return new Response(lines.join("\n"), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}
