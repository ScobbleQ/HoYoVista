import { MessageFlags, SlashCommandBuilder } from 'discord.js';
import { strToU8, zip } from 'fflate';
import { db } from '../db/index.js';
import { addEvent, getUser } from '../db/queries.js';
import { createTextContainer } from '../utils/containerBuilder.js';

export default {
  cooldown: 300, // 5 minutes
  data: new SlashCommandBuilder()
    .setName('data')
    .setDescription('Retrieve and view your account data.')
    .setIntegrationTypes([0, 1])
    .setContexts([0, 1, 2]),
  /**
   * @param {import("discord.js").ChatInputCommandInteraction} interaction
   * @returns {Promise<void>}
   */
  async execute(interaction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const user = await getUser(interaction.user.id);
    if (!user) {
      const container = createTextContainer(
        'You are not registered. Please use the `/register` command to create an account.'
      );
      await interaction.editReply({
        components: [container],
        flags: MessageFlags.IsComponentsV2,
      });
      return;
    }

    if (user.collectData) {
      await addEvent(interaction.user.id, {
        game: 'discord',
        type: 'interaction',
        metadata: {
          command: 'data',
        },
      });
    }

    /** @type {import("fflate").Zippable} */
    const files = {
      'user.json': strToU8(JSON.stringify(user, null, 2)),
    };

    const [cookies, events, games, ledgers] = await Promise.all([
      db.query.cookies.findMany({ where: { uid: interaction.user.id } }),
      db.query.events.findMany({ where: { uid: interaction.user.id } }),
      db.query.games.findMany({ where: { uid: interaction.user.id } }),
      db.query.ledgers.findMany({ where: { uid: interaction.user.id } }),
    ]);

    if (cookies.length > 0) {
      files['cookies.json'] = strToU8(JSON.stringify(cookies, null, 2));
    }

    if (events.length > 0) {
      files['events.json'] = strToU8(JSON.stringify(events, null, 2));
    }

    if (games.length > 0) {
      files['games.json'] = strToU8(JSON.stringify(games, null, 2));
    }

    if (ledgers.length > 0) {
      files['ledgers.json'] = strToU8(JSON.stringify(ledgers, null, 2));
    }

    const { buffer, byteOffset, byteLength } = await new Promise((resolve, reject) => {
      zip(files, { level: 6, consume: true }, (error, data) => {
        if (error) reject(error);
        else resolve(data);
      });
    });

    const zipBuffer = Buffer.from(buffer, byteOffset, byteLength);
    const fileName = `hoyovista-${interaction.user.id}.zip`;

    await interaction.editReply({
      content: 'Download the zip file below to view your data',
      files: [{ attachment: zipBuffer, name: fileName }],
    });
  },
};
