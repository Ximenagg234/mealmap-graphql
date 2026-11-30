import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import type { ApolloDriverConfig } from '@nestjs/apollo';
import type { ConfigService } from '@nestjs/config';
import { join } from 'node:path';
import { depthLimit, MAX_QUERY_DEPTH } from './depth-limit.js';
import { formatError } from './format-error.js';

export const buildGraphqlOptions = (
  config: ConfigService,
): Omit<ApolloDriverConfig, 'driver'> => ({
  // Fuera de desarrollo el esquema vive en memoria: el contenedor no necesita escribir archivos
  autoSchemaFile:
    config.get('NODE_ENV') === 'development'
      ? join(process.cwd(), 'src/schema.gql')
      : true,
  sortSchema: true,
  validationRules: [depthLimit(MAX_QUERY_DEPTH)],
  // Apollo Sandbox queda disponible también en el despliegue para poder revisar la API
  graphiql: false,
  playground: false,
  introspection: true,
  // El driver tipa los plugins con la variante CommonJS de Apollo; en ejecución son iguales
  plugins: [
    ApolloServerPluginLandingPageLocalDefault(),
  ] as unknown as ApolloDriverConfig['plugins'],
  context: ({ req }: { req: unknown }) => ({ req }),
  formatError,
});
