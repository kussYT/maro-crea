import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home\` ADD \`hero_secondary_id\` integer REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null;`)
  await db.run(sql`CREATE INDEX \`home_hero_secondary_idx\` ON \`home\` (\`hero_secondary_id\`);`)
  await db.run(sql`ALTER TABLE \`_home_v\` ADD \`version_hero_secondary_id\` integer REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null;`)
  await db.run(sql`CREATE INDEX \`_home_v_version_hero_secondary_idx\` ON \`_home_v\` (\`version_hero_secondary_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`home_hero_secondary_idx\`;`)
  await db.run(sql`ALTER TABLE \`home\` DROP COLUMN \`hero_secondary_id\`;`)
  await db.run(sql`DROP INDEX \`_home_v_version_hero_secondary_idx\`;`)
  await db.run(sql`ALTER TABLE \`_home_v\` DROP COLUMN \`version_hero_secondary_id\`;`)
}
