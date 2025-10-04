import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateUserEntity1759594208567 implements MigrationInterface {
  name = 'UpdateUserEntity1759594208567';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "name" TO "password"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "password" TO "name"`);
  }
}
