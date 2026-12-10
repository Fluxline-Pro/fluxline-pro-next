/**
 * GROQ for the public build.
 *
 * Every selector includes `audience == "external"`. The loader repeats the
 * check in code (see isPublicArticle), so a mistake in one place cannot
 * publish an internal article.
 */
const EXTERNAL_ARTICLE = `_type == "supportArticle" && audience == "external" && defined(slug.current) && defined(category->slug.current)`;

export const supportCategoriesQuery = `*[_type == "supportCategory" && defined(slug.current)] | order(order asc) {
  "id": _id,
  name,
  "slug": slug.current,
  description,
  icon,
  order
}`;

export const supportArticlesQuery = `*[${EXTERNAL_ARTICLE}] | order(updatedAt desc) {
  "id": _id,
  audience,
  title,
  "slug": slug.current,
  summary,
  updatedAt,
  featuredOrder,
  popularity,
  "categorySlug": category->slug.current,
  "categoryName": category->name,
  "related": relatedArticles[]->{ "id": _id, audience },
  body[] {
    ...,
    _type == "image" => { ..., "url": asset->url }
  }
}`;
