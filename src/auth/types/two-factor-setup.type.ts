import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class TwoFactorSetup {
  @Field(() => String, {
    description: 'Clave para escribirla a mano si no se puede escanear el QR',
  })
  secret: string;

  @Field(() => String)
  otpauthUrl: string;

  @Field(() => String, { description: 'Imagen del código QR como data URL' })
  qrCode: string;
}
