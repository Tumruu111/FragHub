import { GraphQLError, buildSchema, parse, validate } from 'graphql';
import { describe, expect, it, vi } from 'vitest';
import {
  MAX_DEPTH,
  MAX_SELECTIONS,
  hideInternalErrors,
  queryLimits,
} from './limits';

const schema = buildSchema(`
  type Query { me: Node }
  type Node { id: ID, next: Node }
`);
const errors = (query: string) =>
  validate(schema, parse(query), [queryLimits]).map((e) => e.message);

// { me { next { … id } } }, the given number of levels deep
const nested = (levels: number) =>
  `{ me ${'{ next '.repeat(levels - 2)}{ id }${' }'.repeat(levels - 2)} }`;

describe('queryLimits', () => {
  it('allows queries up to the depth limit only', () => {
    expect(errors(nested(MAX_DEPTH))).toEqual([]);
    expect(errors(nested(MAX_DEPTH + 1))).toHaveLength(1);
  });

  it('counts copies of a field under other names', () => {
    const copies = (n: number) =>
      `{ ${Array.from({ length: n }, (_, i) => `a${i}: me { id }`).join(
        ' '
      )} }`;
    expect(errors(copies(MAX_SELECTIONS / 2))).toEqual([]);
    expect(errors(copies(MAX_SELECTIONS / 2 + 1))).toHaveLength(1);
  });

  it('counts depth through fragments', () => {
    const query = `${nested(3).replace('id', '...F')}
      fragment F on Node ${nested(MAX_DEPTH).slice('{ me '.length, -2)}`;
    expect(errors(query)).toHaveLength(1);
  });

  it('stops quickly on fragments that multiply or loop', () => {
    const doubling = Array.from(
      { length: 40 },
      (_, i) => `fragment F${i} on Node { ...F${i + 1} ...F${i + 1} }`
    ).join('\n');
    expect(
      errors(`{ me { ...F0 } } ${doubling} fragment F40 on Node { id }`)
    ).toHaveLength(1);
    expect(
      errors('{ me { ...L } } fragment L on Node { next { ...L } }')
    ).toHaveLength(1);
  });
});

describe('hideInternalErrors', () => {
  // How Apollo hands over an error a resolver threw
  const thrown = (originalError: Error) => {
    const error = new GraphQLError(originalError.message, {
      path: ['user'],
      originalError,
    });
    return hideInternalErrors(error.toJSON(), error).message;
  };

  it('shows errors we wrote and hides the rest', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(thrown(new GraphQLError('Listing not found'))).toBe(
      'Listing not found'
    );
    expect(thrown(new Error('Invalid prisma.user.update()'))).toBe(
      'Something went wrong. Please try again.'
    );
  });
});
