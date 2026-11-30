import { buildSchema, parse, validate } from 'graphql';
import { depthLimit } from './depth-limit.js';

const schema = buildSchema(`
  type Node { name: String child: Node }
  type Query { node: Node }
`);

const errorsOf = (query: string) =>
  validate(schema, parse(query), [depthLimit(2)]).map((e) => e.message);

describe('depthLimit', () => {
  it('acepta consultas dentro del límite', () => {
    expect(errorsOf('{ node { child { name } } }')).toEqual([]);
  });

  it('rechaza consultas más profundas', () => {
    expect(errorsOf('{ node { child { child { name } } } }')).toEqual([
      'La consulta supera la profundidad máxima de 2 niveles',
    ]);
  });

  it('cuenta los niveles que llegan por fragments', () => {
    const query = `
      query { node { ...Deep } }
      fragment Deep on Node { ... on Node { child { child { name } } } }
    `;

    expect(errorsOf(query)).toHaveLength(1);
  });

  it('no se queda en ciclo con fragments recursivos o inexistentes', () => {
    const query = `
      query { node { ...Loop ...Missing } }
      fragment Loop on Node { child { ...Loop } }
    `;

    expect(errorsOf(query)).toEqual([]);
  });

  it('deja pasar la introspección', () => {
    const query = '{ __schema { types { fields { type { name } } } } }';

    expect(errorsOf(query)).toEqual([]);
  });
});
