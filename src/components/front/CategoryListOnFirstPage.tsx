import { CategoriesFirstResponse } from "@/app/types";
import Image from "next/image";
import Link from "next/link";
import { ProductItemOnFrontPageContainer } from "@/components/front/ProductItemOnFrontPage";
import { ActiveLink } from "@/components/ui/atoms/ActiveLink";

const MAX_SUBCATEGORIES = 6;
const MAX_PRODUCTS = 4;
// Strony marek są wyżej w sekcji „Obsługiwane marki” – tu ich nie powtarzamy.
const BRAND_PAGE_PREFIX = "programowanie-kluczy-i-pilotow-samochodowych-";
const BRANDS_PATH = "/uslugi/klucze-samochodowe/programowanie-kluczy-samochodowych";

export const CategoryListOnFirstPage: React.FC<CategoriesFirstResponse> = ({ categories }) => {
	return (
		<div className="mb-3 flex w-full max-w-screen-xl flex-wrap items-start justify-between">
			<h2 className="mb-6 w-full border-b-2 border-gray-300 pb-2 text-2xl font-bold">
				Więcej usług i produktów
			</h2>
			{categories.map((category) => {
				const nonBrand = category.all_subcategories.filter(
					(subcategory) => !subcategory.slug.startsWith(BRAND_PAGE_PREFIX),
				);
				const hasBrands = nonBrand.length < category.all_subcategories.length;
				const subcategories = nonBrand.slice(0, MAX_SUBCATEGORIES);
				const hasMore = nonBrand.length > MAX_SUBCATEGORIES;
				const products = category.products_on_first_page.slice(0, MAX_PRODUCTS);
				return (
					<div
						key={category.id}
						className="mb-8 w-full rounded-lg bg-white shadow-md hover:shadow-lg md:p-6"
					>
						<Link href={category.full_path} className="block rounded-lg hover:bg-slate-50">
							<div className="flex w-full flex-wrap items-center justify-center md:h-[350px]">
								<div
									className={`flex w-full items-center justify-center p-1 px-2 py-4 md:h-[350px] xl:p-4 ${
										category.image ? "md:w-1/2" : ""
									}`}
								>
									<div className="flex w-full flex-wrap items-center justify-start">
										<h3 className="w-full text-xl font-bold text-gray-800">{category.name}</h3>
										<p className="mt-4 text-sm text-gray-600">{category.description}</p>
									</div>
								</div>
								{category.image ? (
									<div className="flex h-[200px] w-full items-center justify-center p-2 md:h-[350px] md:w-1/2">
										<div className="relative h-full max-h-[320px] w-full max-w-[350px] overflow-hidden rounded-lg shadow-md">
											<Image
												loading="lazy"
												src={category.image.url}
												alt={category.image.alt || category.name}
												className="h-full w-full object-cover"
												fill
												sizes="(max-width: 768px) 100vw, 50vw"
											/>
										</div>
									</div>
								) : null}
							</div>
						</Link>
						{(subcategories.length > 0 || hasBrands) && (
							<div className="mt-9 w-full p-2">
								<p className="mb-4 text-lg font-semibold">Podkategorie</p>
								<div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
									{subcategories.map((subcategory) => (
										<ActiveLink
											role="link"
											key={subcategory.id}
											href={subcategory.full_path}
											className="flex flex-col items-center justify-between gap-2 rounded-md border p-4 shadow-sm hover:bg-slate-100"
										>
											<p className="text-center text-sm font-semibold">{subcategory.name}</p>
											{/* {subcategory.products_count > 0 && (
											<Badge variant="outline">{subcategory.products_count} produktów</Badge>
										)} */}
										</ActiveLink>
									))}
								</div>
								{(hasMore || hasBrands) && (
									<div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-blue-600">
										{hasBrands && (
											<Link href={BRANDS_PATH} className="hover:underline">
												Wszystkie marki
											</Link>
										)}
										{hasMore && (
											<Link href={category.full_path} className="hover:underline">
												Wszystkie: {category.name}
											</Link>
										)}
									</div>
								)}
							</div>
						)}
						{products.length > 0 && (
							<div className="mb-3 mt-9 w-full p-2">
								<p className="text:2xl mb-3 mt-5 w-full font-bold text-gray-800">
									Promowane produkty w kategorii {category.name}
								</p>
								<div
									data-testid={"products-promo-in-" + category.slug}
									className="mt-2 grid w-full grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
								>
									{products.map((product) => (
										<ProductItemOnFrontPageContainer key={product.id} product={product} />
									))}
								</div>
							</div>
						)}
					</div>
				);
			})}
		</div>
	);
};
