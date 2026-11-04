import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`projects\` ADD \`story\` text;`)
  await db.run(sql`ALTER TABLE \`_projects_v\` ADD \`version_story\` text;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`projects\` DROP COLUMN \`story\`;`)
  await db.run(sql`ALTER TABLE \`_projects_v\` DROP COLUMN \`version_story\`;`)
}
