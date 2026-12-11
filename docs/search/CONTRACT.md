# Ecosystem Search: Document Contract v2

Every site in the Fluxline ecosystem publishes its searchable content as one JSON file in this shape. fluxline.pro reads those files at build time and merges them into one search index.

| Site | `site` value |
| --- | --- |
| www.fluxline.pro | `fluxline` |
| store.fluxline.pro | `store` |
| cms.fluxline.pro | `cms` |
| terencewaters.com | `terencewaters` |
| theresonantidentity.com | `tri` |

Source of truth in this repo:

| File | Role |
| --- | --- |
| `src/lib/search/contract/types.ts` | TypeScript types and constants |
| `src/lib/search/contract/validate.ts` | Validator (authoritative) |
| `src/lib/search/contract/searchIndex.schema.json` | JSON Schema, draft 2020-12 (structural) |
| `src/lib/search/contract/contentHash.ts` | `contentHash` helper (Node only) |
| `src/lib/search/contract/fixtures/` | One sample file per site |

`types.ts` and `validate.ts` have no dependencies and no Node imports, so another site can copy them as they are.

## The file

Each site serves the file at `/search-index.json` from its own origin.

```json
{
  "contractVersion": 2,
  "site": "fluxline",
  "environment": "test",
  "generatedAt": "2026-12-10T12:00:00Z",
  "documents": []
}
```

| Field | Type | Rule |
| --- | --- | --- |
| `contractVersion` | `2` | Always `2` for this version. |
| `site` | site value | The publishing site. Every document's `site` must match it. |
| `environment` | `dev` \| `test` \| `prod` | The environment of the build that wrote the file. |
| `generatedAt` | string | Full ISO 8601 date-time with seconds and a zone, for example `2026-12-10T12:00:00Z`. |
| `documents` | array | `SearchDocument` records. Ids are unique within the file. |

No other fields are allowed.

## SearchDocument

```json
{
  "id": "fluxline:blog-post:sample-post",
  "site": "fluxline",
  "type": "blog-post",
  "title": "Sample Blog Post",
  "path": "/blog/sample-post/",
  "excerpt": "A short public description.",
  "headings": ["First Section"],
  "body": "Plain text of the post, capped at 2,000 characters.",
  "tags": ["Sample"],
  "category": "Sample Category",
  "publishedAt": "2026-01-15",
  "audience": "public",
  "source": { "system": "markdown", "ref": "public/blog/posts/sample-post/markdown/post.md" },
  "contentHash": "3f1c…64 hex characters…"
}
```

| Field | Required | Type | Rule |
| --- | --- | --- | --- |
| `id` | yes | string | `${site}:${type}:${slug}`. See [Ids](#ids). |
| `site` | yes | site value | Must equal the file's `site`. |
| `type` | yes | string | Lowercase words joined by single hyphens. See [Types](#types). |
| `title` | yes | string | Not empty or whitespace only. |
| `path` | yes | string | Site-relative. See [Paths](#paths). |
| `excerpt` | yes | string | At most 300 characters. Public text, shown in results. May be `''`. |
| `headings` | yes | string[] | Section headings from the source, in document order. May be empty. |
| `body` | yes | string | Plain text (no Markdown or HTML), at most 2,000 characters. Must be `''` when `audience` is `members`. |
| `tags` | yes | string[] | Display names, as the site shows them. May be empty. |
| `category` | no | string | Not empty or whitespace only when present. |
| `publishedAt` | no | string | `YYYY-MM-DD`, or an ISO 8601 date-time with seconds and a zone, on a real calendar date. |
| `updatedAt` | no | string | Same format as `publishedAt`. |
| `audience` | yes | `public` \| `members` | See [Audience](#audience). |
| `source` | yes | object | `{ system, ref }`. See [Source](#source). |
| `contentHash` | yes | string | sha256 as 64 lowercase hex characters. See [Content hash](#content-hash). |
| `mock` | no | `true` | Fixture data only. See [Mock data](#mock-data). |

No other fields are allowed. Length caps count Unicode code points.

### Ids

- Form: `${site}:${type}:${slug}`, for example `store:product:sample-book`.
- The `site` and `type` parts must equal the record's `site` and `type` fields.
- The slug is lowercase letters and digits joined by single hyphens: `[a-z0-9]+(-[a-z0-9]+)*`.
- An id is stable across builds as long as the content keeps its slug, so it is safe to use as a key downstream. Do not derive it from titles, dates or build order.

### Types

Sites may add types without a contract change. Use these where they fit, so results group consistently:

| Site | Types in use |
| --- | --- |
| `fluxline` | `page`, `blog-post`, `portfolio`, `case-study`, `press-release`, `book`, `service`, `support-article` |
| `store` | `product` |
| `cms` | `course`, `lesson`, `guide` |
| `terencewaters` | `page`, `blog-post`, `portfolio`, `case-study` |
| `tri` | `episode`, `article`, `challenge`, `demo` |

### Paths

- Start with one `/`. Never include the scheme or host: the consumer adds the right origin for each environment.
- No query string, whitespace, backslash or control characters.
- No `.` or `..` segments, literal or percent-encoded (`%2e`).
- May end with `#anchor`, where the anchor uses letters, digits, `-` and `_`.
- **Trailing slash** follows each site's Next.js `trailingSlash` setting, so a stored path never answers with a redirect:

| Site | Rule |
| --- | --- |
| `fluxline`, `cms`, `terencewaters`, `tri` | Ends in `/` before any anchor: `/blog/sample-post/` |
| `store` | Does not end in `/`, except the root path `/`: `/products/sample-book` |

### Audience

- `public`: the full record is searchable.
- `members`: the content sits behind sign-in. The record carries metadata only, so `body` is `''`. `title`, `excerpt`, `headings` and `tags` must be text the site is happy to show publicly.

Never put content in a search index that the site does not already show to signed-out visitors, apart from `members` metadata.

### Source

| `system` | `ref` holds |
| --- | --- |
| `markdown` | The repo-relative path of the source file. Covers any content authored in the site's own repo: Markdown files, and pages whose copy lives in source files. |
| `sanity` | The Sanity document id. |
| `catalog` | The product id or SKU. |
| `feed` | The feed item's guid. |

`ref` must not be empty.

### Content hash

`contentHash` is the sha256 of the record's **full** source text, as the site's loader reads it, before any capping or Markdown stripping. Normalise line endings to `\n` first, so Windows and Linux builds agree.

The hash lets consumers tell when a record changed without comparing bodies. Because it covers the full source, it also changes when text past the 2,000-character `body` cap changes.

In this repo, `computeContentHash(text)` in `contentHash.ts` does this.

### Mock data

`mock: true` marks fixture records used in dev and test builds. The flag is either absent or `true`; `false` is not allowed.

Mock records are rejected:

- in any file whose `environment` is `prod`, and
- in any file read by a PROD build, whatever the file itself says.

## Validation

```ts
import { validateSearchIndexFile, assertValidSearchIndexFile } from '@/lib/search/contract/validate';

const { valid, errors } = validateSearchIndexFile(json, { targetEnvironment: 'test' });

// At build time: throw so a bad index fails the build instead of shipping.
assertValidSearchIndexFile(json, { targetEnvironment: getEnvironment() });
```

- `targetEnvironment` is the environment of the build that consumes the file. It is required, so the PROD mock check cannot be skipped by leaving it out. The validator never reads environment variables itself.
- Each error has a `path` (for example `documents[3].contentHash`) and a `message`.

The JSON Schema describes the same structure, with the same patterns, for tools outside TypeScript. It cannot express the cross-field rules, so the validator also checks that each document's `site` matches the file, that each id starts with its record's `site:type:`, that ids are unique, that dates fall on real calendar days, and that mocks are rejected for a PROD build. A unit test keeps the schema's fields, enums, caps and patterns identical to the TypeScript constants.

## Versioning

- Adding an optional field, or a new `type` value, is not breaking.
- Removing or renaming a field, adding a required field, or tightening a rule is breaking: bump `contractVersion` and update every publisher and the consumer together.

### Changes from v1

| v1 | v2 |
| --- | --- |
| `version: 1` | `contractVersion: 2` |
| `access: 'public' \| 'gated'` | `audience: 'public' \| 'members'` |
| `publishedDate` | `publishedAt` |
| `image` | Removed (not used by results) |
| (none) | `updatedAt`, `source`, `contentHash` added |
| Trailing slash required on every site | Per-site rule (see [Paths](#paths)) |
