import {
  ASTVisitor,
  GraphQLError,
  Kind,
  SelectionSetNode,
  ValidationContext,
} from 'graphql';

export const MAX_QUERY_DEPTH = 8;

// Rechaza consultas con demasiados niveles anidados antes de ejecutarlas. La introspección
// queda fuera porque Apollo Sandbox necesita consultas profundas para leer el esquema.
export function depthLimit(maxDepth: number) {
  return (context: ValidationContext): ASTVisitor => {
    const depthOf = (set: SelectionSetNode, visited: Set<string>): number => {
      let deepest = 0;
      for (const node of set.selections) {
        if (node.kind === Kind.FIELD) {
          if (node.name.value.startsWith('__') || !node.selectionSet) continue;
          deepest = Math.max(deepest, 1 + depthOf(node.selectionSet, visited));
        } else if (node.kind === Kind.INLINE_FRAGMENT) {
          deepest = Math.max(deepest, depthOf(node.selectionSet, visited));
        } else {
          const name = node.name.value;
          const fragment = context.getFragment(name);
          // Un fragment cíclico o inexistente lo reportan las reglas estándar
          if (!fragment || visited.has(name)) continue;
          deepest = Math.max(
            deepest,
            depthOf(fragment.selectionSet, new Set([...visited, name])),
          );
        }
      }
      return deepest;
    };

    return {
      OperationDefinition(node) {
        if (depthOf(node.selectionSet, new Set()) > maxDepth) {
          context.reportError(
            new GraphQLError(
              `La consulta supera la profundidad máxima de ${maxDepth} niveles`,
              { nodes: [node] },
            ),
          );
        }
      },
    };
  };
}
