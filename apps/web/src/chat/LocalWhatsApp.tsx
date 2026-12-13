import { useEffect, useState } from "react";

type Status = { connected?: boolean; prompt?: string; image?: string };

async function request(pair = false): Promise<Status> {
  const response = await fetch(`/api/local-hubzap/${pair ? "pair" : "status"}`, {
    method: "POST",
    cache: "no-store",
    headers: pair ? { "X-Confirm-Pairing": "yes" } : {},
  });
  if (!response.ok) throw new Error("Hubzap");
  return response.json();
}

export function LocalWhatsApp() {
  const [status, setStatus] = useState<Status>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (busy) return;
    let active = true;
    async function check() {
      try {
        const next = await request();
        if (active) setStatus((old) => next.connected ? next : { ...old, ...next });
      } catch {
        if (active) setError(true);
      }
    }
    void check();
    const timer = setInterval(check, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [busy]);
  useEffect(() => {
    if (!status.image) return;
    const timeout = setTimeout(() => setStatus((s) => ({ ...s, image: undefined })), 40000);
    return () => clearTimeout(timeout);
  }, [status.image]);

  async function approve() {
    setBusy(true);
    setError(false);
    setStatus({});
    try {
      setStatus(await request(true));
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section style={{ padding: 12, border: "1px solid #8886", borderRadius: 12, maxHeight: "65vh", overflow: "auto" }}>
      <strong>WhatsApp · Norwe</strong>
      <p role="status">
        {status.connected ? "Linha conectada. O envio está em modo rascunho."
          : busy ? "Solicitando QR ao WhatsApp…"
          : status.image ? "No WhatsApp, abra Aparelhos conectados → Conectar um aparelho."
          : error ? "Não foi possível concluir o pareamento. Confira o status e tente novamente."
          : status.prompt ? "A linha compartilhada está desconectada. Posso mostrar o QR aqui para você conectar o WhatsApp?"
          : "Verificando a conexão…"}
      </p>
      {status.image && <img style={{ display: "block", width: 244, maxWidth: "100%", background: "white", padding: 8 }}
        src={status.image} alt="QR temporário do WhatsApp da Norwe" />}
      {!busy && !status.connected && (status.prompt || status.image || error) && (
        <button type="button" onClick={approve} style={{ background: "#086453", color: "white", padding: "8px 14px", borderRadius: 8, marginTop: 6 }}>
          {status.image ? "Atualizar QR" : "Aprovar e mostrar QR"}
        </button>
      )}
    </section>
  );
}
