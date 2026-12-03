import "server-only";
import { displayUrl, filled, splitStatus, type Content } from "@/lib/content";
import { fileName, fileSize } from "@/lib/files.server";
import type { Channel, CommsData } from "@/lib/comms";

/** COMMS (M4 brief §3.4): filled channels only, each printing its real value. */
export function buildComms(content: Content): CommsData {
  const { operator } = content;
  const { links } = operator;
  const status = filled(operator.status) ? splitStatus(operator.status) : undefined;
  const channels: Channel[] = [];
  if (filled(links.email)) channels.push({ id: "email", label: "Email", value: links.email, href: `mailto:${links.email}`, external: false });
  if (filled(links.linkedin)) channels.push({ id: "linkedin", label: "LinkedIn", value: displayUrl(links.linkedin), href: links.linkedin, external: true });
  if (filled(links.github)) channels.push({ id: "github", label: "GitHub", value: displayUrl(links.github), href: links.github, external: true });
  if (filled(links.resume)) {
    channels.push({ id: "resume", label: "Resume", value: fileName(links.resume), href: links.resume, external: true, size: fileSize(links.resume) });
  }
  return {
    name: operator.name,
    channels,
    email: filled(links.email) ? links.email : undefined,
    status: status?.headline,
    statusDetail: status?.detail,
    availability: filled(operator.availability) ? operator.availability : undefined,
    location: filled(operator.location) ? operator.location : undefined,
    timezone: filled(operator.timezone) ? operator.timezone : undefined,
  };
}
