import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`testimonials\` ADD \`detail\` text;`)
  await db.run(sql`ALTER TABLE \`testimonials\` ADD \`service_label\` text;`)
  await db.run(sql`ALTER TABLE \`testimonials\` ADD \`image_id\` integer REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null;`)
  await db.run(sql`CREATE INDEX \`testimonials_image_idx\` ON \`testimonials\` (\`image_id\`);`)
  await db.run(sql`ALTER TABLE \`_testimonials_v\` ADD \`version_detail\` text;`)
  await db.run(sql`ALTER TABLE \`_testimonials_v\` ADD \`version_service_label\` text;`)
  await db.run(sql`ALTER TABLE \`_testimonials_v\` ADD \`version_image_id\` integer REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null;`)
  await db.run(sql`CREATE INDEX \`_testimonials_v_version_version_image_idx\` ON \`_testimonials_v\` (\`version_image_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`testimonials_image_idx\`;`)
  await db.run(sql`ALTER TABLE \`testimonials\` DROP COLUMN \`image_id\`;`)
  await db.run(sql`ALTER TABLE \`testimonials\` DROP COLUMN \`service_label\`;`)
  await db.run(sql`ALTER TABLE \`testimonials\` DROP COLUMN \`detail\`;`)
  await db.run(sql`DROP INDEX \`_testimonials_v_version_version_image_idx\`;`)
  await db.run(sql`ALTER TABLE \`_testimonials_v\` DROP COLUMN \`version_image_id\`;`)
  await db.run(sql`ALTER TABLE \`_testimonials_v\` DROP COLUMN \`version_service_label\`;`)
  await db.run(sql`ALTER TABLE \`_testimonials_v\` DROP COLUMN \`version_detail\`;`)
}
