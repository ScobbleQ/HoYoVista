import { defineRelations } from 'drizzle-orm';
import * as schema from './schema.js';

export const relations = defineRelations(schema, (r) => ({
  cookies: {
    user: r.one.users({
      from: r.cookies.uid,
      to: r.users.uid,
    }),
  },
  users: {
    cookies: r.many.cookies(),
    events: r.many.events(),
    games: r.many.games(),
    ledgers: r.many.ledgers(),
  },
  events: {
    user: r.one.users({
      from: r.events.uid,
      to: r.users.uid,
    }),
  },
  games: {
    user: r.one.users({
      from: r.games.uid,
      to: r.users.uid,
    }),
  },
  ledgers: {
    user: r.one.users({
      from: r.ledgers.uid,
      to: r.users.uid,
    }),
  },
}));
