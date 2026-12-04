import dotenv from 'dotenv';

dotenv.config();

export const config = {
  token: process.env.TOKEN || '',
  clientId: process.env.CLIENT_ID || '',
  clientSecret: process.env.CLIENT_SECRET || '',
  mongoUri: process.env.MONGO_URI || '',
  webhookId: process.env.WEBHOOK_ID || '',
  webhookToken: process.env.WEBHOOK_TOKEN || '',
  databaseUrl: process.env.DATABASE_URL || '',
  environment: process.env.ENVIRONMENT || 'development',
};

export const discordPresence = [
  {
    activities: [{ name: 'Genshin Impact' }],
    status: 'online',
    type: 'PLAYING',
  },
  {
    activities: [{ name: 'Honkai: Star Rail' }],
    status: 'online',
    type: 'PLAYING',
  },
  {
    activities: [{ name: 'Honkai Impact 3rd' }],
    status: 'online',
    type: 'PLAYING',
  },
  {
    activities: [{ name: 'Zenless Zone Zero' }],
    status: 'online',
    type: 'PLAYING',
  },
  {
    activities: [{ name: 'Tears of Themis' }],
    status: 'online',
    type: 'PLAYING',
  },
  {
    activities: [{ name: 'Petit Planet' }],
    status: 'online',
    type: 'PLAYING',
  },
  {
    activities: [{ name: 'Honkai: Nexus Anima' }],
    status: 'online',
    type: 'PLAYING',
  },
  {
    activities: [{ name: 'Varsapura' }],
    status: 'online',
    type: 'PLAYING',
  },
];

/** @typedef {import("discord.js").ColorResolvable} ColorResolvable */

/** @type {{ [key: string]: ColorResolvable }} */
export const embedColors = Object.freeze({
  primary: '#576EFF',
  success: '#77DD77',
  warning: '#FDFD96',
  error: '#FF6961',
});
