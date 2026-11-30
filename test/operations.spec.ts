import { readdirSync, readFileSync } from 'node:fs';
import { buildSchema, parse, validate } from 'graphql';

const read = (path: string) => readFileSync(path, 'utf8');

describe('Documentos de operaciones', () => {
  const schema = buildSchema(read('src/schema.gql'));
  const fragments = read('docs/operations/fragments.graphql');
  const files = readdirSync('docs/operations').filter(
    (name) => name !== 'fragments.graphql',
  );

  it.each(files)('%s es válido contra el esquema y sus fragmentos', (name) => {
    const document = parse(`${read(`docs/operations/${name}`)}\n${fragments}`);

    const errors = validate(schema, document)
      .map((error) => error.message)
      // Cada archivo usa solo parte de los fragmentos compartidos
      .filter((message) => !message.endsWith('is never used.'));

    expect(errors).toEqual([]);
  });
});
