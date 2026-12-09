// The webhook URL stays on the server: in the browser bundle anyone could post to the channel with it.
export async function announceTournament(tournament) {
  const webhook = process.env.DISCORD_TOURNAMENT_WEBHOOK;
  if (!webhook) return;

  let discordEmoji = {
    NM: '<:nomod:868095234217750558>',
    HD: '<:hidden:868095234150658079>',
    HR: '<:hardrock:868095234129690664>',
    DT: '<:doubletime:868095234079350844>',
    EZ: '<:easy:868095234108710922>',
    FL: '<:flashlight:868095233932533781>',
    HT: '<:halftime:943890234330972160>',
    SD: 'SD',
  };

  let customMultipliers = [];

  let multipliersArray = Object.entries(tournament).filter((entry) =>
    entry[0].startsWith('mod_')
  );

  await multipliersArray.forEach((mod) => {
    if (mod[1] != '1.00') {
      customMultipliers.push({
        mod: mod[0].replace('mod_', ''),
        value: mod[1],
      });
    }
  });

  let jsonData = {
    allowed_mentions: { parse: [] },
    embeds: [
      {
        author: {
          name: `New Tournament${
            tournament.host ? ` by ${tournament.host.username}` : ''
          }`,
          url: tournament.host
            ? `https://osu.ppy.sh/users/${tournament.host.id}`
            : '',
          icon_url: tournament.host
            ? `https://a.ppy.sh/${tournament.host.id}`
            : '',
        },
        title: tournament.name,
        description: `${
          tournament.description ? `${tournament.description}\n\n` : ''
        }${
          customMultipliers.length > 0
            ? `**Custom Multipliers**\n${customMultipliers
                .map(
                  (multiplier) =>
                    `${discordEmoji[multiplier.mod]}: **${multiplier.value}x**`
                )
                .join(' - ')}`
            : ''
        }\n\n**Start**: <t:${
          new Date(tournament.startDate).getTime() / 1000
        }:D> - **End**: <t:${new Date(tournament.endDate).getTime() / 1000}:D>\n
        ${
          tournament.forumID
            ? `**[Forum Thread](https://osu.ppy.sh/community/forums/topics/${tournament.forumID})** `
            : ''
        }${
          tournament.website
            ? `${tournament.forumID ? '- ' : ''}**[Website](${
                tournament.website
              })** `
            : ''
        }${
          tournament.pickem
            ? `${
                tournament.forumID || tournament.website ? '- ' : ''
              }**[Pick'em](${tournament.pickem})**`
            : ''
        }`,
        color: 0x00ffff,
        image: {
          url: tournament.banner ?? '',
        },
        footer: {
          text: `Added by ${tournament.moderatorName}`,
          icon_url: `https://a.ppy.sh/${tournament.moderator}`,
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  await fetch(webhook, {
    method: 'post',
    signal: AbortSignal.timeout(5000),
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(jsonData),
  });

  return;
}
