import * as migration_20261025_105919_initial from './20261025_105919_initial';
import * as migration_20261025_112714_lot2 from './20261025_112714_lot2';
import * as migration_20261026_160500_home_secondary from './20261026_160500_home_secondary';
import * as migration_20261028_145500_testimonial_story from './20261028_145500_testimonial_story';
import * as migration_20261028_161500_contact_image from './20261028_161500_contact_image';
import * as migration_20261102_180000_project_story from './20261102_180000_project_story';
import * as migration_20261102_210000_about_page from './20261102_210000_about_page';
import * as migration_20261103_100000_contact_page from './20261103_100000_contact_page';
import * as migration_20261104_120000_project_offerings from './20261104_120000_project_offerings';

export const migrations = [
  {
    up: migration_20261025_105919_initial.up,
    down: migration_20261025_105919_initial.down,
    name: '20261025_105919_initial',
  },
  {
    up: migration_20261025_112714_lot2.up,
    down: migration_20261025_112714_lot2.down,
    name: '20261025_112714_lot2'
  },
  {
    up: migration_20261026_160500_home_secondary.up,
    down: migration_20261026_160500_home_secondary.down,
    name: '20261026_160500_home_secondary',
  },
  {
    up: migration_20261028_145500_testimonial_story.up,
    down: migration_20261028_145500_testimonial_story.down,
    name: '20261028_145500_testimonial_story',
  },
  {
    up: migration_20261028_161500_contact_image.up,
    down: migration_20261028_161500_contact_image.down,
    name: '20261028_161500_contact_image',
  },
  {
    up: migration_20261102_180000_project_story.up,
    down: migration_20261102_180000_project_story.down,
    name: '20261102_180000_project_story',
  },
  {
    up: migration_20261102_210000_about_page.up,
    down: migration_20261102_210000_about_page.down,
    name: '20261102_210000_about_page',
  },
  {
    up: migration_20261103_100000_contact_page.up,
    down: migration_20261103_100000_contact_page.down,
    name: '20261103_100000_contact_page',
  },
  {
    up: migration_20261104_120000_project_offerings.up,
    down: migration_20261104_120000_project_offerings.down,
    name: '20261104_120000_project_offerings',
  },
];
