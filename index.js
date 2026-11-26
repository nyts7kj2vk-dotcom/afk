require("dotenv").config();

const {
  Client,
  GatewayIntentBits
} = require("discord.js");

const {
  joinVoiceChannel,
  VoiceConnectionStatus,
  entersState
} = require("@discordjs/voice");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const CHANNEL_ID = "1575423924236328984";

client.once("ready", async () => {
  console.log(`Online: ${client.user.tag}`);

  const channel = await client.channels.fetch(CHANNEL_ID);

  if (!channel || !channel.isVoiceBased()) {
    return console.log("Voice channel not found");
  }

  const connection = joinVoiceChannel({
    channelId: CHANNEL_ID,
    guildId: channel.guild.id,
    adapterCreator: channel.guild.voiceAdapterCreator,
    selfDeaf: true
  });

  connection.on("stateChange", async (_, newState) => {
    console.log("Voice state:", newState.status);

    if (newState.status === VoiceConnectionStatus.Disconnected) {
      try {
        await entersState(
          connection,
          VoiceConnectionStatus.Connecting,
          10000
        );
      } catch {
        connection.destroy();
        console.log("Disconnected. Restart the bot to reconnect.");
      }
    }
  });

  connection.on("error", console.error);
});

client.login(process.env.BOT_TOKEN);