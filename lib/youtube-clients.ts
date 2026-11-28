/**
 * "Clients we have worked with" on /youtube-channel-management.
 *
 * To fill a card:
 *   1. Put the logo in public/youtube/clients/ (square, at least 300 x 300).
 *   2. Set `image` to its path, e.g. "/youtube/clients/acme.png".
 *   3. Replace the name and subscriber count with the client's real details.
 *   4. Optional: set `color` to the main colour of their logo, e.g. "#e11d1d",
 *      and the card glows in that colour.
 *
 * Add or remove entries freely. An empty list hides the whole section.
 */
export type YoutubeClient = {
  name: string;
  /** e.g. "26.5K". Leave out to show no count. */
  subscribers?: string;
  image?: string;
  /** Hex colour of the client's logo. Defaults to our teal or gold. */
  color?: string;
};

export const youtubeClients: YoutubeClient[] = [
  { name: "Client name", subscribers: "00K" },
  { name: "Client name", subscribers: "00K" },
  { name: "Client name", subscribers: "00K" },
  { name: "Client name", subscribers: "00K" },
  { name: "Client name", subscribers: "00K" },
  { name: "Client name", subscribers: "00K" },
];
