import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`projects_offerings\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` integer NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`projects\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`projects_offerings_order_idx\` ON \`projects_offerings\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`projects_offerings_parent_idx\` ON \`projects_offerings\` (\`parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_projects_v_version_offerings\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` integer NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_projects_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_projects_v_version_offerings_order_idx\` ON \`_projects_v_version_offerings\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_projects_v_version_offerings_parent_idx\` ON \`_projects_v_version_offerings\` (\`parent_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`projects_offerings\`;`)
  await db.run(sql`DROP TABLE \`_projects_v_version_offerings\`;`)
}
