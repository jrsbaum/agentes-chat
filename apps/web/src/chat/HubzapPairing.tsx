import { useDms } from "@agenteschat/client";
import { useState } from "react";
import { useOrg } from "@/components/org-context";

// Local development only. Never load an arbitrary URL from an agent's response.
export function pairingUrl(body: string) {
  const token = body.match(
    /(?:^|[\s(<])https:\/\/hubzap\.localhost\/hubzap-onboarding\.html#([A-Za-z0-9_-]{40,1800}\.[A-Za-z0-9_-]{43})(?=$|[\s)>.,!])/,
  )?.[1];
  return token ? `https://hubzap.localhost/hubzap-onboarding.html#${token}` : null;
}

export function HubzapPairing({ channelId, authorId, body }: { channelId: string; authorId: string; body: string }) {
  const { org } = useOrg();
  const dm = useDms(org.id).data?.find((item) => item.channelId === channelId);
  const [opened, setOpened] = useState<string | null>(null);
  const url = pairingUrl(body);
  if (!url || dm?.with.type !== "agent" || dm.with.id !== authorId || authorId !== import.meta.env.VITE_HUBZAP_AGENT_ID)
    return null;

  return (
    <section aria-label="Conectar WhatsApp">
      <button type="button" onClick={() => setOpened(opened === url ? null : url)}>
        {opened === url ? "Ocultar QR" : "Mostrar QR do WhatsApp"}
      </button>
      {opened === url && (
        <iframe
          title="Pareamento do WhatsApp pelo Hubzap"
          src={url}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin"
          style={{ display: "block", width: "min(420px, 100%)", height: 570, border: 0 }}
        />
      )}
    </section>
  );
}
