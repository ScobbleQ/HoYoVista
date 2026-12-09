import { ContainerBuilder, MessageFlags, SlashCommandBuilder } from 'discord.js';
import { fetchCollectablesData } from '../utils/collectables.js';

/** @type {Record<string, string>} */
const APPLIANCE_EMOJIS = {
  'Cooking Pot': '<:Pot:1578972721704865852>',
  Oven: '<:Oven:1578972723244175442>',
  Blender: '<:Blender:1578972720157171892>',
};

/** @type {Record<string, string>} */
const MATERIAL_EMOJIS = {
  Vegetable: '<:PP_Vegetable:1578973999176880260>',
  Crab: '<:PP_Crab:1578973988066037871>',
  Shellfish: '<:PP_Shellfish:1578973986123939951>',
  Tomato: '<:PP_Tomato:1578974001001406596>',
  'Freshwater Fish': '<:PP_FreshwaterFish:1578973995628498944>',
  'Bamboo Shoot': '<:PP_BambooShoot:1578973997167542332>',
  Flower: '<:PP_Flower:1578974005376061581>',
  'Fruit / Flower': '<:PP_FruitFlower:1578973993610780833>',
  Mushroom: '<:PP_Mushroom:1578974002528124938>',
};

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('recipe')
    .setDescription('[Petit Planet] View cooking recipes')
    .addStringOption((option) =>
      option
        .setName('name')
        .setDescription('The recipe to view. Type to reveal autocomplete options.')
        .setRequired(true)
        .setAutocomplete(true)
    )
    .setIntegrationTypes([0, 1])
    .setContexts([0, 1, 2]),
  /**
   * @param {import("discord.js").AutocompleteInteraction} interaction
   * @returns {Promise<void>}
   */
  async autocomplete(interaction) {
    const focusedOption = interaction.options.getFocused(true);
    const collection = await fetchCollectablesData();
    const recipes = collection.filter((i) => i.category === 'Food Recipe');

    const filtered = recipes
      .filter((recipe) => recipe.name.toLowerCase().includes(focusedOption.value.toLowerCase()))
      .slice(0, 25);

    await interaction.respond(
      filtered.map((recipe) => ({
        name: recipe.name,
        value: recipe.id,
      }))
    );
  },
  /**
   * @param {import("discord.js").ChatInputCommandInteraction} interaction
   * @returns {Promise<void>}
   */
  async execute(interaction) {
    const recipeId = interaction.options.getString('name', true);

    const collection = await fetchCollectablesData();
    const recipes = collection.filter((i) => i.category === 'Food Recipe');
    if (!recipes || recipes.length === 0) return;

    const container = new ContainerBuilder();

    const recipe = recipes.find((r) => r.id === recipeId);
    if (!recipe) return;
    // console.dir(recipe, { depth: null, colors: true });

    container.addSectionComponents((s) =>
      s
        .addTextDisplayComponents(
          (t) => t.setContent(`## ${recipe.name}`),
          (t) => t.setContent(formatIngredients(recipe).join('\n')),
          (t) =>
            t.setContent(
              `Kitchen Appliance: ${APPLIANCE_EMOJIS[recipe.appliance]} ${recipe.appliance}\nRecipe Unlock: ${recipe.level}`
            )
        )
        .setThumbnailAccessory((t) => t.setURL(recipe.imageUrl))
    );

    await interaction.reply({
      components: [container],
      flags: MessageFlags.IsComponentsV2,
    });
  },
};

/**
 * Formats the ingredients of a recipe.
 * @param {*} recipe
 * @returns
 */
function formatIngredients(recipe) {
  const ingredients = [];

  for (let i = 1; i <= 5; i++) {
    const material = recipe[`material${i}`];
    if (typeof material !== 'string' || !material.trim()) continue;

    const condition = recipe[`condition${i}`];
    const amount = recipe[`amount${i}`];
    const label = condition ? `${condition} ${material}` : material;

    ingredients.push(amount ? `${MATERIAL_EMOJIS[material] || ''} ${label} - ${amount}` : label);
  }

  return ingredients;
}
