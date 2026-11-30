import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'node:path';
import { formatError } from './format-error.js';

@Module({
  imports: [
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // Fuera de desarrollo el esquema vive en memoria: el contenedor no necesita escribir archivos
        autoSchemaFile:
          config.get('NODE_ENV') === 'development'
            ? join(process.cwd(), 'src/schema.gql')
            : true,
        sortSchema: true,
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
      }),
    }),
  ],
})
export class ApiGraphqlModule {}
