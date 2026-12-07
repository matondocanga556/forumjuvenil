import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { participantSchema, sponsorshipSchema } from "@/lib/participation-schema";
import { submitParticipant, submitSponsorship } from "@/lib/participation.functions";
import { workshops } from "@/lib/event";
import { useSiteContent } from "@/lib/site-content";
export function ParticipationForm({ kind }: { kind: "participant" | "sponsor" }) {
  const { sponsorshipLevels } = useSiteContent();
  const participant = kind === "participant";
  const sendParticipant = useServerFn(submitParticipant);
  const sendSponsor = useServerFn(submitSponsorship);
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFailure("");
    const form = new FormData(e.currentTarget);
    const input = {
      ...Object.fromEntries(form),
      consent: form.has("consent"),
      workshops: form.getAll("workshops"),
      hackathon: form.has("hackathon"),
      contest: form.has("contest"),
      youth_network: form.has("youth_network"),
      newsletter: form.has("newsletter"),
    };
    setErrors({});
    setPending(true);
    try {
      const parsed = participant
        ? participantSchema.safeParse(input)
        : sponsorshipSchema.safeParse(input);
      if (!parsed.success) {
        setErrors(
          Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])),
        );
        return;
      }
      const result = participant
        ? await sendParticipant({ data: participantSchema.parse(input) })
        : await sendSponsor({ data: sponsorshipSchema.parse(input) });
      if (result.ok) setReference(result.reference);
      else setFailure(result.message);
    } catch {
      setFailure("Não foi possível enviar. Verifique a ligação e tente novamente.");
    } finally {
      setPending(false);
    }
  }
  const field = (name: string, label: string, type = "text", required = true, placeholder = "") => (
    <label className="field">
      <span>
        {label}
        {required && " *"}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        maxLength={name === "phone" ? 25 : 150}
        placeholder={placeholder}
        aria-invalid={!!errors[name]}
      />
      {errors[name] && <small className="text-destructive">{errors[name]}</small>}
    </label>
  );
  const check = (name: string, label: string, value?: string) => (
    <label className="option-check">
      <input type="checkbox" name={name} value={value} />
      <span>{label}</span>
    </label>
  );
  if (reference)
    return (
      <div className="registration-form success-state" role="status">
        <CheckCircle2 size={52} />
        <p className="eyebrow">{participant ? "INSCRIÇÃO RECEBIDA" : "PEDIDO RECEBIDO"}</p>
        <h2>Obrigado pelo seu interesse.</h2>
        <p>
          {participant
            ? "Os seus dados e interesses foram recebidos pela organização."
            : "A organização recebeu o seu pedido e poderá contactar o responsável para dar seguimento à proposta."}
        </p>
        <div className="reference">
          Referência: <strong>{reference}</strong>
        </div>
        <Button asChild>
          <Link to="/">
            Voltar ao Fórum <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  return (
    <div className="registration-form">
      <form onSubmit={onSubmit}>
        <h3>{participant ? "Os seus dados" : "Fale com a organização"}</h3>
        <p className="form-intro">Os campos assinalados com * são obrigatórios.</p>
        <div className="form-grid">
          {participant ? (
            <>
              {field("full_name", "Nome completo", "text", true, "Nome e apelido")}
              {field("email", "Email", "email")}
              {field("phone", "Telefone", "tel", true, "+244")}
              {field("province", "Província", "text", true, "Luanda")}
              {field("institution", "Instituição ou universidade", "text", false)}
              {field("profile", "Perfil", "text", true, "Estudante, empreendedor, profissional…")}
            </>
          ) : (
            <>
              {field("organization", "Empresa ou instituição")}
              {field("contact_name", "Nome do responsável")}
              {field("email", "Email", "email")}
              {field("phone", "Telefone", "tel")}
              <label className="field full">
                <span>Nível de interesse *</span>
                <select name="level" defaultValue="" required>
                  <option value="" disabled>
                    Seleccione um nível
                  </option>
                  {sponsorshipLevels.map((l) => (
                    <option key={l.name}>{l.name}</option>
                  ))}
                </select>
                {errors["level"] && <small className="text-destructive">{errors["level"]}</small>}
              </label>
              <label className="field full">
                <span>Mensagem *</span>
                <textarea name="message" required minLength={2} maxLength={2000} rows={5} />
                {errors["message"] && (
                  <small className="text-destructive">{errors["message"]}</small>
                )}
              </label>
            </>
          )}
        </div>
        {participant && (
          <>
            <fieldset className="form-options">
              <legend>Oficinas de interesse (2.º dia)</legend>
              <div className="check-grid">
                {workshops.map((w) => (
                  <div key={w.id}>{check("workshops", `${w.id} · ${w.label}`, w.id)}</div>
                ))}
              </div>
            </fieldset>
            <fieldset className="form-options">
              <legend>Quero também participar em</legend>
              <div className="check-grid">
                {check("hackathon", "Hackathon Juvenil")}
                {check("contest", "Concurso “Jovem Solução Digital”")}
                {check("youth_network", "Rede Juvenil (multiplicadores)")}
                {check("newsletter", "Receber novidades por email")}
              </div>
            </fieldset>
          </>
        )}
        <input
          name="company_url"
          className="honeypot"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          defaultValue=""
        />
        <label className="consent">
          <input name="consent" type="checkbox" required />
          <span>
            Aceito a <Link to="/privacidade">política de privacidade</Link> e autorizo o tratamento
            dos meus dados pela ADCSA para gerir{" "}
            {participant ? "a inscrição" : "o pedido de patrocínio ou parceria"}.
          </span>
        </label>
        {errors["consent"] && <p className="text-destructive">{errors["consent"]}</p>}
        {failure && (
          <p role="alert" className="text-destructive my-4">
            {failure}
          </p>
        )}
        <Button type="submit" disabled={pending} size="lg" className="submit-button">
          {pending ? (
            <>
              <LoaderCircle className="animate-spin" />A enviar…
            </>
          ) : (
            <>
              {participant ? "Confirmar inscrição" : "Enviar pedido"}
              <ArrowRight />
            </>
          )}
        </Button>
        <p className="form-footnote">Os seus dados não são publicados no site.</p>
      </form>
    </div>
  );
}
