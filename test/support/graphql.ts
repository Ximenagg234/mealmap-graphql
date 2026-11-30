import { INestApplication } from '@nestjs/common';
import request from 'supertest';

export interface GraphqlResult {
  data?: any;
  errors?: {
    message: string;
    extensions: { code: string; details?: string[] };
  }[];
}

export async function graphql(
  app: INestApplication,
  query: string,
  variables: Record<string, unknown> = {},
  token?: string,
): Promise<GraphqlResult> {
  const call = request(app.getHttpServer()).post('/graphql');
  if (token) call.set('Authorization', `Bearer ${token}`);
  const response = await call.send({ query, variables });
  return response.body as GraphqlResult;
}
