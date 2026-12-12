import schema from './searchIndex.schema.json';
import {
  SEARCH_AUDIENCES,
  SEARCH_BODY_MAX,
  SEARCH_CONTENT_HASH_PATTERN,
  SEARCH_DATE_PATTERN_SOURCE,
  SEARCH_DATE_TIME_PATTERN_SOURCE,
  SEARCH_DOT_SEGMENT_PATTERN_SOURCE,
  SEARCH_DOCUMENT_OPTIONAL_FIELDS,
  SEARCH_DOCUMENT_REQUIRED_FIELDS,
  SEARCH_ENVIRONMENTS,
  SEARCH_EXCERPT_MAX,
  SEARCH_ID_PATTERN_SOURCE,
  SEARCH_INDEX_FILE_FIELDS,
  SEARCH_PATH_PATTERN_SOURCE,
  SEARCH_SITES,
  SEARCH_SOURCE_SYSTEMS,
  SEARCH_TRAILING_SLASH,
  SEARCH_TYPE_PATTERN,
} from './types';

/** Keeps the JSON Schema and the TypeScript contract from drifting apart. */
describe('searchIndex.schema.json matches the TypeScript contract', () => {
  const document = schema.$defs.document;
  const sorted = (list: readonly string[]) => [...list].sort();

  it('has the same file fields, all required', () => {
    expect(sorted(Object.keys(schema.properties))).toEqual(
      sorted(SEARCH_INDEX_FILE_FIELDS)
    );
    expect(sorted(schema.required)).toEqual(sorted(SEARCH_INDEX_FILE_FIELDS));
    expect(schema.additionalProperties).toBe(false);
    expect(schema.properties.contractVersion.const).toBe(2);
  });

  it('has the same document fields and required list', () => {
    expect(sorted(Object.keys(document.properties))).toEqual(
      sorted([
        ...SEARCH_DOCUMENT_REQUIRED_FIELDS,
        ...SEARCH_DOCUMENT_OPTIONAL_FIELDS,
      ])
    );
    expect(document.required).toEqual([...SEARCH_DOCUMENT_REQUIRED_FIELDS]);
    expect(document.additionalProperties).toBe(false);
    expect(document.properties.source.additionalProperties).toBe(false);
  });

  it('has the same enums', () => {
    expect(schema.$defs.site.enum).toEqual([...SEARCH_SITES]);
    expect(schema.properties.environment.enum).toEqual([
      ...SEARCH_ENVIRONMENTS,
    ]);
    expect(document.properties.audience.enum).toEqual([...SEARCH_AUDIENCES]);
    expect(document.properties.source.properties.system.enum).toEqual([
      ...SEARCH_SOURCE_SYSTEMS,
    ]);
    const sitesWith = (rule: 'always' | 'never') =>
      SEARCH_SITES.filter((site) => SEARCH_TRAILING_SLASH[site] === rule);
    expect(document.allOf[1].if.properties.site?.enum).toEqual(
      sitesWith('always')
    );
    expect(document.allOf[2].if.properties.site?.enum).toEqual(
      sitesWith('never')
    );
  });

  it('has the same caps and patterns', () => {
    expect(document.properties.excerpt.maxLength).toBe(SEARCH_EXCERPT_MAX);
    expect(document.properties.body.maxLength).toBe(SEARCH_BODY_MAX);
    expect(document.properties.contentHash.pattern).toBe(
      SEARCH_CONTENT_HASH_PATTERN.source
    );
    expect(document.properties.type.pattern).toBe(SEARCH_TYPE_PATTERN.source);
    expect(document.properties.id.pattern).toBe(SEARCH_ID_PATTERN_SOURCE);
    expect(document.properties.path.pattern).toBe(SEARCH_PATH_PATTERN_SOURCE);
    expect(document.properties.path.not.pattern).toBe(
      SEARCH_DOT_SEGMENT_PATTERN_SOURCE
    );
    expect(schema.properties.generatedAt.pattern).toBe(
      SEARCH_DATE_TIME_PATTERN_SOURCE
    );
    expect(schema.$defs.date.anyOf.map((option) => option.pattern)).toEqual([
      SEARCH_DATE_PATTERN_SOURCE,
      SEARCH_DATE_TIME_PATTERN_SOURCE,
    ]);
    for (const field of [
      document.properties.title,
      document.properties.category,
    ]) {
      expect(field.pattern).toBe('\\S');
    }
    expect(document.properties.source.properties.ref.pattern).toBe('\\S');
  });

  it('empties the body on members records and forbids mocks in prod files', () => {
    expect(document.allOf[0].if.properties.audience?.const).toBe('members');
    expect(document.allOf[0].then.properties.body?.maxLength).toBe(0);
    expect(schema.if.properties.environment.const).toBe('prod');
    expect(schema.then.properties.documents.items.properties.mock).toBe(false);
  });
});
