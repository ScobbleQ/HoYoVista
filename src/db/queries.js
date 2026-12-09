import { and, eq } from 'drizzle-orm';
import { config } from '../../config.js';
import { autoCheckin } from '../hoyo/tasks/checkin.js';
import { db } from './index.js';
import { cookies, events, games, ledgers, users } from './schema.js';

/** @typedef {import("../utils/typedef.js").GameID} GameID */
/** @typedef {import("../utils/typedef.js").User} User */
/** @typedef {import("../utils/typedef.js").Cookie} Cookie */
/** @typedef {import("../utils/typedef.js").Game} Game */

/**
 * Get a user from the database
 * @param {string} uid - The Discord ID
 */
export async function getUser(uid) {
  return await db.query.users.findFirst({
    where: { uid },
  });
}

/**
 * Add a user to the database
 * @param {string} uid - The user's Discord ID
 */
export async function addUser(uid) {
  await db.insert(users).values({
    uid,
    createdAt: Math.floor(Date.now() / 1000).toString(),
    subscribed: true,
    private: false,
    collectData: true,
    notifyCheckin: true,
    notifyRedeem: true,
  });
}

/**
 * Delete a user from the database
 * @param {string} uid - The Discord UID
 */
export async function deleteUser(uid) {
  await db.delete(users).where(eq(users.uid, uid));
}

/**
 * Update a user in the database
 * @param {string} uid - The Discord UID
 * @param {{ field: string, value: any }} param1
 */
export async function updateUser(uid, { field, value }) {
  await db
    .update(users)
    .set({ [field]: value })
    .where(eq(users.uid, uid));
}

/**
 * Add a game to the database
 * @param {string} uid - The Discord UID
 * @param {{ game: string, gameId: string, gameRoleId: string, region: string, regionName: string }} param1
 */
export async function addGame(uid, { game, gameId, gameRoleId, region, regionName }) {
  await db.insert(games).values({
    uid,
    game,
    gameId,
    gameRoleId,
    region,
    regionName,
  });
}

/**
 *
 * @param {string} uid - The Discord UID
 * @param {{ gameId: GameID, field: "autoCheckin" | "autoRedeem", value: boolean }} param1
 */
export async function updateGame(uid, { gameId, field, value }) {
  await db
    .update(games)
    .set({ [field]: value })
    .where(and(eq(games.uid, uid), eq(games.gameId, gameId)));
}

/**
 * Add an event to the database (only for production environment)
 * @param {string} uid - The Discord UID
 * @param {{ game: string, type: string, metadata?: Object }} param1
 */
export async function addEvent(uid, { game, type, metadata = {} }) {
  if (config.environment !== 'production') return;
  await db.insert(events).values({
    uid,
    game,
    type,
    metadata: metadata || null,
  });
}

/**
 * Get events for a user
 * @param {string} uid - The Discord UID
 * @param {number} limit - The number of events to return

 */
export async function getEvents(uid, limit = 0) {
  return await db.query.events.findMany({
    where: { uid },
    limit: limit > 0 ? limit : undefined,
    orderBy: { timestamp: 'desc' },
  });
}

/**
 * Set cookies for a user
 * @param {string} uid - The Discord UID
 * @param {{ hoyolabCookies: Cookie }} param1
 */
export async function setCookies(uid, { hoyolabCookies }) {
  await db.insert(cookies).values({
    uid,
    ltmidV2: hoyolabCookies.ltmidV2,
    ltokenV2: hoyolabCookies.ltokenV2,
    ltuidV2: hoyolabCookies.ltuidV2,
    mi18nlang: hoyolabCookies.mi18nlang || 'en-us',
    accountIdV2: hoyolabCookies.accountIdV2,
    accountMidV2: hoyolabCookies.accountMidV2,
  });
}

/**
 * Get cookies for a user
 * @param {string} uid - The Discord UID
 */
export async function getCookies(uid) {
  return await db.query.cookies.findFirst({
    columns: {
      ltmidV2: true,
      ltokenV2: true,
      ltuidV2: true,
      mi18nlang: true,
      accountIdV2: true,
      accountMidV2: true,
    },
    where: { uid },
  });
}

/**
 * Get linked games for a user
 * @param {string} uid - The Discord UID
 */
export async function getUserLinkedGames(uid) {
  return await db.query.games.findMany({
    columns: {
      uid: true,
      gameId: true,
      gameRoleId: true,
      region: true,
      regionName: true,
      autoCheckin: true,
      autoRedeem: true,
      attemptedCodes: true,
      game: true,
    },
    where: { uid },
  });
}

/**
 * Add an attempted code to a game
 * @param {string} uid - The Discord UID
 * @param {string} gameId - The game ID
 * @param {string} code - The code to add
 */
export async function addAttemptedCode(uid, gameId, code) {
  const userGame = await db.query.games.findFirst({
    columns: { attemptedCodes: true },
    where: { uid, gameId },
  });

  if (!userGame) return;

  const updatedCodes = userGame.attemptedCodes || [];
  if (!updatedCodes.includes(code)) {
    updatedCodes.push(code);
  }

  await db
    .update(games)
    .set({ attemptedCodes: updatedCodes })
    .where(and(eq(games.uid, uid), eq(games.gameId, gameId)));
}

/**
 * Get users with auto check-in enabled
 * @returns {Promise<Omit<User, 'subscribed' | 'createdAt' | 'updatedAt' | 'notifyRedeem'>[]>}
 */
export async function getUsersWithAutoCheckin() {
  const SUPPORTED_GAMES = ['genshin', 'honkai3rd', 'hkrpg', 'zzz'];
  return await db.query.users.findMany({
    columns: { uid: true, private: true, collectData: true, notifyCheckin: true },
    where: { games: { autoCheckin: true, game: { in: SUPPORTED_GAMES } } },
  });
}

export async function getUsersWithAutoRedeem() {
  const SUPPORTED_GAMES = ['genshin', 'hkrpg', 'zzz'];
  return await db.query.users.findMany({
    columns: { uid: true, private: true, collectData: true, notifyRedeem: true },
    where: { games: { autoRedeem: true, game: { in: SUPPORTED_GAMES } } },
  });
}

/**
 * Reset a user's settings to default values
 * @param {string} uid - The Discord UID
 */
export async function resetUserSettings(uid) {
  await db
    .update(users)
    .set({
      private: false,
      collectData: true,
      notifyCheckin: true,
      notifyRedeem: true,
    })
    .where(eq(users.uid, uid));

  await db
    .update(games)
    .set({
      autoCheckin: true,
      autoRedeem: true,
    })
    .where(eq(games.uid, uid));
}

export async function getUsersWithCollectData() {
  return await db.select({ uid: users.uid }).from(users).where(eq(users.collectData, true));
}

/**
 *
 * @param {string} uid
 * @param {{ gameId: GameID, gameRoleId: string, month: number, year: number, data: any }} param1
 * @returns
 */
export async function addLedger(uid, { gameId, gameRoleId, month, year, data }) {
  return await db.insert(ledgers).values({
    uid,
    gameId,
    gameRoleId,
    month,
    year,
    data,
  });
}
