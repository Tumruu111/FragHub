import {
  GraphQLError,
  Kind,
  type FragmentDefinitionNode,
  type GraphQLFormattedError,
  type SelectionSetNode,
  type ValidationRule,
} from 'graphql';
import { logger } from '../lib/logger';

// The shop's and admin's biggest queries are 5 levels deep with under 50
// fields. These leave room for more, but not for a short query that loops
// through boxes and subscriptions until the server falls over.
export const MAX_DEPTH = 7;
export const MAX_SELECTIONS = 120;

// Refuses queries that are too deep or too big, before running any of them.
// Fragments count each time they are used, and so does every copy of a field
// under another name.
export const queryLimits: ValidationRule = (context) => ({
  Document(document) {
    const fragments = new Map<string, FragmentDefinitionNode>();
    for (const d of document.definitions)
      if (d.kind === Kind.FRAGMENT_DEFINITION) fragments.set(d.name.value, d);

    for (const operation of document.definitions) {
      if (operation.kind !== Kind.OPERATION_DEFINITION) continue;
      let selections = 0;

      // Stops at the first limit reached, so checking is always quick
      const fits = (set: SelectionSetNode, depth: number): boolean =>
        set.selections.every((s) => {
          if (++selections > MAX_SELECTIONS) return false;
          if (s.kind === Kind.INLINE_FRAGMENT)
            return fits(s.selectionSet, depth);
          if (s.kind === Kind.FRAGMENT_SPREAD) {
            const fragment = fragments.get(s.name.value);
            return !fragment || fits(fragment.selectionSet, depth);
          }
          // Schema browsing, which is off in production
          if (s.name.value.startsWith('__')) return true;
          return (
            depth <= MAX_DEPTH &&
            (!s.selectionSet || fits(s.selectionSet, depth + 1))
          );
        });

      if (!fits(operation.selectionSet, 1))
        context.reportError(
          new GraphQLError('This request asks for too much at once', {
            nodes: operation,
          })
        );
    }
  },
});

// Errors we wrote ourselves go to the visitor. Anything unexpected is logged,
// and the visitor sees no database details.
export const hideInternalErrors = (
  formatted: GraphQLFormattedError,
  error: unknown
): GraphQLFormattedError => {
  // Apollo wraps what a resolver threw. Told apart by name, which also works
  // when two copies of the graphql package are loaded.
  const original = (error as { originalError?: Error }).originalError ?? error;
  if ((original as Error).name === 'GraphQLError') return formatted;
  logger.error('GraphQL request failed', original, { path: formatted.path });
  return {
    message: 'Something went wrong. Please try again.',
    path: formatted.path,
    extensions: { code: 'INTERNAL_SERVER_ERROR' },
  };
};
