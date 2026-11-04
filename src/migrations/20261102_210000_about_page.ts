import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`about\` ADD \`headline\` text;`)
  await db.run(sql`ALTER TABLE \`about\` ADD \`vision_image_id\` integer REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null;`)
  await db.run(sql`CREATE INDEX \`about_vision_image_idx\` ON \`about\` (\`vision_image_id\`);`)
  await db.run(sql`ALTER TABLE \`_about_v\` ADD \`version_headline\` text;`)
  await db.run(sql`ALTER TABLE \`_about_v\` ADD \`version_vision_image_id\` integer REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null;`)
  await db.run(sql`CREATE INDEX \`_about_v_version_vision_image_idx\` ON \`_about_v\` (\`version_vision_image_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`about_vision_image_idx\`;`)
  await db.run(sql`ALTER TABLE \`about\` DROP COLUMN \`vision_image_id\`;`)
  await db.run(sql`ALTER TABLE \`about\` DROP COLUMN \`headline\`;`)
  await db.run(sql`DROP INDEX \`_about_v_version_vision_image_idx\`;`)
  await db.run(sql`ALTER TABLE \`_about_v\` DROP COLUMN \`version_vision_image_id\`;`)
  await db.run(sql`ALTER TABLE \`_about_v\` DROP COLUMN \`version_headline\`;`)
}
