import { sql } from 'drizzle-orm';
import {
  bigint,
  bigserial,
  boolean,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const cookies = pgTable.withRLS(
  'cookies',
  {
    uid: text().primaryKey(),
    ltmidV2: text('ltmid_v2'),
    ltokenV2: text('ltoken_v2').notNull(),
    ltuidV2: text('ltuid_v2').notNull(),
    mi18nlang: text().default('en-us').notNull(),
    accountIdV2: text('account_id_v2').notNull(),
    accountMidV2: text('account_mid_v2'),
  },
  (table) => [
    foreignKey({
      columns: [table.uid],
      foreignColumns: [users.uid],
      name: 'cookies_uid_fkey',
    }).onDelete('cascade'),
  ]
);

export const events = pgTable.withRLS(
  'events',
  {
    id: bigserial({ mode: 'number' }).primaryKey(),
    uid: text().notNull(),
    game: text().notNull(),
    type: text().notNull(),
    timestamp: timestamp({ withTimezone: true })
      .default(sql`now()`)
      .notNull(),
    metadata: jsonb(),
  },
  (table) => [
    foreignKey({
      columns: [table.uid],
      foreignColumns: [users.uid],
      name: 'events_uid_fkey',
    }).onDelete('cascade'),
    index('events_uid_idx').using('btree', table.uid.asc().nullsLast()),
    index('events_uid_timestamp_idx').using(
      'btree',
      table.uid.asc().nullsLast(),
      table.timestamp.asc().nullsLast()
    ),
  ]
);

export const games = pgTable.withRLS(
  'games',
  {
    id: bigint({ mode: 'number' })
      .primaryKey()
      .generatedByDefaultAsIdentity({ name: 'games_id_seq1' }),
    uid: text().notNull(),
    gameId: text('game_id').notNull(),
    gameRoleId: text('game_role_id').notNull(),
    region: text().notNull(),
    regionName: text('region_name').notNull(),
    autoCheckin: boolean('auto_checkin').default(true).notNull(),
    autoRedeem: boolean('auto_redeem').default(true).notNull(),
    attemptedCodes: text('attempted_codes').array().default([]).notNull(),
    game: text().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.uid],
      foreignColumns: [users.uid],
      name: 'games_uid_fkey',
    }).onDelete('cascade'),
    index('games_uid_idx').using('btree', table.uid.asc().nullsLast()),
  ]
);

export const ledgers = pgTable.withRLS(
  'ledgers',
  {
    id: uuid().defaultRandom().primaryKey(),
    uid: text().notNull(),
    month: smallint().notNull(),
    year: integer().notNull(),
    gameId: text('game_id').notNull(),
    gameRoleId: text('game_role_id').notNull(),
    data: jsonb(),
  },
  (table) => [
    foreignKey({
      columns: [table.uid],
      foreignColumns: [users.uid],
      name: 'ledgers_uid_fkey',
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
  ]
);

export const users = pgTable.withRLS('users', {
  uid: text().primaryKey(),
  createdAt: text('created_at').notNull(),
  subscribed: boolean().default(true).notNull(),
  private: boolean().default(false).notNull(),
  collectData: boolean('collect_data').default(true).notNull(),
  notifyCheckin: boolean('notify_checkin').default(true).notNull(),
  notifyRedeem: boolean('notify_redeem').default(true).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
});
