/** COMMS (contact) model: client-safe types built by comms.server.ts. */

export type Channel = {
  id: "email" | "linkedin" | "github" | "resume";
  label: string;
  /** What the row prints: the real address/URL/file. */
  value: string;
  href: string;
  /** Opens in a new tab. */
  external: boolean;
  /** "65 KB" for the resume row. */
  size?: string;
};

export type CommsData = {
  name: string;
  channels: Channel[];
  email?: string;
  status?: string;
  statusDetail?: string;
  availability?: string;
  location?: string;
  timezone?: string;
};
