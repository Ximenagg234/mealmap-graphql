import { MigrationInterface, QueryRunner } from 'typeorm';

// Renombrar los valores conserva el rol de las cuentas existentes y el valor por defecto
export class RenameRoles1792000000000 implements MigrationInterface {
  name = 'RenameRoles1792000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."users_role_enum" RENAME VALUE 'ADMIN' TO 'superadmin'`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."users_role_enum" RENAME VALUE 'USER' TO 'user'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."users_role_enum" RENAME VALUE 'superadmin' TO 'ADMIN'`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."users_role_enum" RENAME VALUE 'user' TO 'USER'`,
    );
  }
}
