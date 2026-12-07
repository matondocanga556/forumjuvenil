import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import { ArrowLeft, ImagePlus, LogOut, Pencil, Trash2, UploadCloud } from "lucide-react";
import { MediaCard } from "@/components/media-card";
import fullLogo from "@/assets/drive-logos/forum-juvenil-logo-completo.png";
import { supabase } from "@/integrations/supabase/client";
import {
  checkMediaAdmin,
  createMediaItem,
  deleteMediaItem,
  getAdminMedia,
  getYouTubeVideoId,
  mediaCategories,
  updateMediaItem,
  type ForumMedia,
  type ForumMediaInput,
  type MediaCategory,
  type MediaSource,
  type MediaStatus,
  type MediaType,
  type ResolvedAdminMedia,
} from "@/lib/media";
import { uploadMediaFile } from "@/lib/tus-upload";

export const Route = createFileRoute("/adminconsole")({
  head: () => ({
    meta: [
      { title: "Administração | Fórum Juvenil 2026" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Área privada de gestão de media do Fórum Juvenil." },
    ],
  }),
  component: AdminConsole,
});

type AccessState = "checking" | "signed-out" | "authorized" | "denied";
type FormState = {
  title: string;
  description: string;
  media_type: MediaType;
  source_type: MediaSource;
  youtube_url: string;
  category: MediaCategory;
  event_date: string;
  alt_text: string;
  status: MediaStatus;
  is_featured: boolean;
  publication_authorized: boolean;
  sort_order: string;
};

const blankForm: FormState = {
  title: "",
  description: "",
  media_type: "photo",
  source_type: "upload",
  youtube_url: "",
  category: "outro",
  event_date: "",
  alt_text: "",
  status: "draft",
  is_featured: false,
  publication_authorized: false,
  sort_order: "0",
};

function AdminConsole() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [access, setAccess] = useState<AccessState>("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginPending, setLoginPending] = useState(false);
  const [records, setRecords] = useState<ResolvedAdminMedia[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState("");
  const [form, setForm] = useState<FormState>(blankForm);
  const [file, setFile] = useState<File | null>(null);
  const [editing, setEditing] = useState<ForumMedia | null>(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");
  const [passwordPending, setPasswordPending] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        setAuthReady(true);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      setAccess("signed-out");
      setRecords([]);
      return;
    }

    let active = true;
    setAccess("checking");
    checkMediaAdmin()
      .then(async (isAllowed) => {
        if (!active) return;
        if (!isAllowed) {
          setAccess("denied");
          return;
        }

        setAccess("authorized");
        setRecordsLoading(true);
        setRecordsError("");
        try {
          const items = await getAdminMedia();
          if (active) setRecords(items);
        } catch {
          if (active) setRecordsError("Não foi possível carregar as publicações. Tente novamente.");
        } finally {
          if (active) setRecordsLoading(false);
        }
      })
      .catch(() => {
        if (active) setAccess("denied");
      });

    return () => {
      active = false;
    };
  }, [authReady, session]);

  function resetForm() {
    setForm(blankForm);
    setFile(null);
    setEditing(null);
    setFormError("");
    setNotice("");
    setUploadProgress(null);
  }

  async function refreshRecords() {
    setRecordsLoading(true);
    setRecordsError("");
    try {
      setRecords(await getAdminMedia());
    } catch {
      setRecordsError("Não foi possível actualizar a lista de publicações.");
    } finally {
      setRecordsLoading(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginPending(true);
    setLoginError("");
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoginPending(false);

    if (error || !data.session) {
      setLoginError("Não foi possível iniciar sessão. Verifique o email e a palavra-passe.");
      return;
    }

    setPassword("");
    setSession(data.session);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setSession(null);
    setAccess("signed-out");
    resetForm();
  }

  async function handleSetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    setPasswordNotice("");
    if (newPassword.length < 8) {
      setPasswordError("A palavra-passe deve ter pelo menos 8 caracteres.");
      return;
    }
    if (newPassword !== passwordConfirmation) {
      setPasswordError("As palavras-passe não coincidem.");
      return;
    }

    setPasswordPending(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setPasswordPending(false);
    if (error) {
      setPasswordError("Não foi possível actualizar a palavra-passe. Tente novamente.");
      return;
    }

    setNewPassword("");
    setPasswordConfirmation("");
    setPasswordNotice("Palavra-passe definida. Use-a nos próximos inícios de sessão.");
  }

  function startEdit(item: ForumMedia) {
    setEditing(item);
    setFile(null);
    setNotice("");
    setFormError("");
    setForm({
      title: item.title,
      description: item.description,
      media_type: item.media_type,
      source_type: item.source_type,
      youtube_url: item.youtube_url ?? "",
      category: item.category,
      event_date: item.event_date ?? "",
      alt_text: item.alt_text,
      status: item.status,
      is_featured: item.is_featured,
      publication_authorized: item.publication_authorized,
      sort_order: String(item.sort_order),
    });
    document.getElementById("media-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setNotice("");

    const title = form.title.trim();
    if (!title) {
      setFormError("Escreva um título para a publicação.");
      return;
    }
    if (form.media_type === "photo" && !form.alt_text.trim()) {
      setFormError("Escreva uma descrição da imagem para leitores de ecrã.");
      return;
    }
    if (form.status === "published" && !form.publication_authorized) {
      setFormError("Confirme que tem autorização para publicar estas imagens ou vídeos.");
      return;
    }

    let objectPath = editing?.object_path ?? null;
    let youtubeUrl = editing?.youtube_url ?? null;

    if (form.source_type === "youtube") {
      youtubeUrl = form.youtube_url.trim();
      if (form.media_type !== "video" || !getYouTubeVideoId(youtubeUrl)) {
        setFormError("Indique um endereço válido de vídeo YouTube.");
        return;
      }
      objectPath = null;
    } else if (!editing || file) {
      if (!file) {
        setFormError("Escolha o ficheiro que pretende carregar.");
        return;
      }
      setUploadProgress(0);
      setSaving(true);
      try {
        objectPath = await uploadMediaFile(file, form.media_type, setUploadProgress);
      } catch (error) {
        setSaving(false);
        setUploadProgress(null);
        setFormError(
          error instanceof Error ? error.message : "Não foi possível carregar o ficheiro.",
        );
        return;
      }
    }

    const payload: ForumMediaInput = {
      title,
      description: form.description.trim(),
      media_type: form.media_type,
      source_type: form.source_type,
      object_path: form.source_type === "upload" ? objectPath : null,
      youtube_url: form.source_type === "youtube" ? youtubeUrl : null,
      category: form.category,
      event_date: form.event_date || null,
      alt_text: form.media_type === "photo" ? form.alt_text.trim() : "",
      status: form.status,
      is_featured: form.is_featured,
      publication_authorized: form.publication_authorized,
      sort_order: Number.parseInt(form.sort_order, 10) || 0,
    };

    setSaving(true);
    try {
      if (editing) await updateMediaItem(editing.id, payload);
      else await createMediaItem(payload);
      await refreshRecords();
      resetForm();
      setNotice(editing ? "Publicação actualizada." : "Publicação criada.");
    } catch {
      setFormError("Não foi possível guardar. Confirme a ligação e as permissões do Supabase.");
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  }

  async function handleDelete(item: ForumMedia) {
    const confirmed = window.confirm(
      `Remover “${item.title}” da galeria? Esta acção não pode ser anulada.`,
    );
    if (!confirmed) return;

    setRecordsError("");
    try {
      await deleteMediaItem(item);
      if (editing?.id === item.id) resetForm();
      await refreshRecords();
      setNotice("Publicação removida.");
    } catch {
      setRecordsError("Não foi possível remover esta publicação. Tente novamente.");
    }
  }

  const fullLogoHeader = (
    <header className="admin-header">
      <Link to="/" className="admin-brand" aria-label="Voltar à página inicial do Fórum Juvenil">
        <img src={fullLogo} alt="Fórum Juvenil" />
      </Link>
      <div className="admin-header-actions">
        <Link to="/" className="admin-site-link">
          <ArrowLeft size={16} aria-hidden="true" /> Ver site
        </Link>
        {session && (
          <button className="admin-logout" type="button" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" /> Terminar sessão
          </button>
        )}
      </div>
    </header>
  );

  return (
    <main className="admin-page">
      {fullLogoHeader}
      {!authReady || access === "checking" ? (
        <div className="admin-centered-card" aria-live="polite">
          <span className="eyebrow text-secondary">FÓRUM JUVENIL</span>
          <p>A verificar o acesso…</p>
        </div>
      ) : access === "signed-out" ? (
        <section className="admin-centered-card admin-login-card">
          <p className="eyebrow text-secondary">ÁREA PRIVADA</p>
          <h1>Administração de media</h1>
          <p className="admin-intro">
            Entre com a conta autorizada para gerir fotografias e vídeos do Fórum.
          </p>
          <form className="admin-login-form" onSubmit={handleLogin}>
            <label className="field">
              <span>Email</span>
              <input
                autoComplete="username"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Palavra-passe</span>
              <input
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {loginError && (
              <p className="admin-error" role="alert">
                {loginError}
              </p>
            )}
            <button className="admin-primary-button" type="submit" disabled={loginPending}>
              {loginPending ? "A iniciar sessão…" : "Entrar no painel"}
            </button>
          </form>
          <p className="admin-security-note">
            O acesso é restrito a contas autorizadas pelo administrador do site.
          </p>
        </section>
      ) : access === "denied" ? (
        <section className="admin-centered-card admin-login-card">
          <p className="eyebrow text-secondary">ACESSO RESTRITO</p>
          <h1>Conta não autorizada</h1>
          <p className="admin-intro">
            Esta conta não tem permissões para gerir a galeria. Contacte o responsável pelo site.
          </p>
          <button className="admin-secondary-button" type="button" onClick={handleLogout}>
            Terminar sessão
          </button>
        </section>
      ) : (
        <div className="page-width admin-dashboard">
          <div className="admin-dashboard-heading">
            <div>
              <p className="eyebrow text-secondary">PAINEL PRIVADO</p>
              <h1>Gestão de media</h1>
              <p>Crie rascunhos, publique conteúdos autorizados e organize a galeria do Fórum.</p>
            </div>
            <span className="admin-user-email">{session?.user.email}</span>
          </div>

          <section className="admin-password-panel" aria-labelledby="admin-password-title">
            <div>
              <h2 id="admin-password-title">Definir ou alterar palavra-passe</h2>
              <p>Depois de aceitar o convite, defina uma palavra-passe para os próximos acessos.</p>
            </div>
            <form onSubmit={handleSetPassword}>
              <label className="field">
                <span>Nova palavra-passe</span>
                <input
                  autoComplete="new-password"
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Confirmar palavra-passe</span>
                <input
                  autoComplete="new-password"
                  type="password"
                  minLength={8}
                  value={passwordConfirmation}
                  onChange={(event) => setPasswordConfirmation(event.target.value)}
                  required
                />
              </label>
              {passwordError && (
                <p className="admin-error" role="alert">
                  {passwordError}
                </p>
              )}
              {passwordNotice && (
                <p className="admin-success" role="status">
                  {passwordNotice}
                </p>
              )}
              <button className="admin-primary-button" type="submit" disabled={passwordPending}>
                {passwordPending ? "A actualizar…" : "Guardar palavra-passe"}
              </button>
            </form>
          </section>

          <div className="admin-dashboard-grid">
            <section
              className="admin-editor"
              id="media-editor"
              aria-labelledby="media-editor-title"
            >
              <div className="admin-panel-heading">
                <div className="admin-panel-icon">
                  <ImagePlus size={20} aria-hidden="true" />
                </div>
                <div>
                  <h2 id="media-editor-title">
                    {editing ? "Editar publicação" : "Nova publicação"}
                  </h2>
                  <p>Fotografias até 20 MB; vídeos carregados até 50 MB.</p>
                </div>
              </div>

              <form className="admin-media-form" onSubmit={handleSubmit}>
                <label className="field">
                  <span>Formato</span>
                  <select
                    value={form.media_type}
                    disabled={Boolean(editing)}
                    onChange={(event) => {
                      const mediaType = event.target.value as MediaType;
                      updateField("media_type", mediaType);
                      if (mediaType === "photo") updateField("source_type", "upload");
                    }}
                  >
                    <option value="photo">Fotografia</option>
                    <option value="video">Vídeo</option>
                  </select>
                </label>

                {form.media_type === "video" && (
                  <label className="field">
                    <span>Origem do vídeo</span>
                    <select
                      value={form.source_type}
                      disabled={Boolean(editing)}
                      onChange={(event) =>
                        updateField("source_type", event.target.value as MediaSource)
                      }
                    >
                      <option value="upload">Carregar ficheiro (até 50 MB)</option>
                      <option value="youtube">Usar link do YouTube</option>
                    </select>
                  </label>
                )}

                {form.source_type === "youtube" ? (
                  <label className="field full">
                    <span>Endereço do vídeo YouTube</span>
                    <input
                      type="url"
                      inputMode="url"
                      placeholder="https://www.youtube.com/watch?v=…"
                      value={form.youtube_url}
                      onChange={(event) => updateField("youtube_url", event.target.value)}
                      required
                    />
                    <small>Use esta opção para vídeos longos ou ficheiros demasiado pesados.</small>
                  </label>
                ) : editing ? (
                  <p className="admin-file-note full">
                    O ficheiro original fica guardado. Para o substituir, remova esta publicação e
                    crie uma nova.
                  </p>
                ) : (
                  <label className="field full admin-file-field">
                    <span>Ficheiro</span>
                    <input
                      type="file"
                      accept={
                        form.media_type === "photo"
                          ? "image/jpeg,image/png,image/webp"
                          : "video/mp4,video/webm"
                      }
                      onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                      required
                    />
                    <small>
                      {form.media_type === "photo"
                        ? "JPG, PNG ou WebP · máximo 20 MB"
                        : "MP4 ou WebM · máximo 50 MB · use YouTube para vídeos longos"}
                    </small>
                  </label>
                )}

                <label className="field full">
                  <span>Título</span>
                  <input
                    maxLength={160}
                    value={form.title}
                    onChange={(event) => updateField("title", event.target.value)}
                    required
                  />
                </label>
                <label className="field full">
                  <span>Descrição</span>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(event) => updateField("description", event.target.value)}
                  />
                </label>
                {form.media_type === "photo" && (
                  <label className="field full">
                    <span>Texto alternativo da fotografia</span>
                    <input
                      value={form.alt_text}
                      onChange={(event) => updateField("alt_text", event.target.value)}
                      placeholder="Descreva brevemente o que aparece na imagem"
                      required
                    />
                  </label>
                )}
                <div className="admin-form-row">
                  <label className="field">
                    <span>Álbum / actividade</span>
                    <select
                      value={form.category}
                      onChange={(event) =>
                        updateField("category", event.target.value as MediaCategory)
                      }
                    >
                      {mediaCategories.map((item) => (
                        <option value={item.value} key={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Data do conteúdo</span>
                    <input
                      type="date"
                      value={form.event_date}
                      onChange={(event) => updateField("event_date", event.target.value)}
                    />
                  </label>
                </div>
                <div className="admin-form-row">
                  <label className="field">
                    <span>Visibilidade</span>
                    <select
                      value={form.status}
                      onChange={(event) => updateField("status", event.target.value as MediaStatus)}
                    >
                      <option value="draft">Guardar como rascunho</option>
                      <option value="published">Publicar na galeria</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Ordem na galeria</span>
                    <input
                      type="number"
                      value={form.sort_order}
                      onChange={(event) => updateField("sort_order", event.target.value)}
                    />
                  </label>
                </div>

                <label className="admin-check-row">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(event) => updateField("is_featured", event.target.checked)}
                  />
                  <span>Destacar na prévia da página inicial</span>
                </label>
                <label className="admin-check-row admin-rights-check">
                  <input
                    type="checkbox"
                    checked={form.publication_authorized}
                    onChange={(event) =>
                      updateField("publication_authorized", event.target.checked)
                    }
                  />
                  <span>Confirmo que tenho autorização adequada para publicar este conteúdo.</span>
                </label>

                {uploadProgress !== null && (
                  <div className="admin-upload-progress" aria-live="polite">
                    <div className="admin-progress-label">
                      <span>
                        <UploadCloud size={15} aria-hidden="true" /> A carregar ficheiro…
                      </span>
                      <span>{Math.round(uploadProgress)}%</span>
                    </div>
                    <progress value={uploadProgress} max={100} />
                  </div>
                )}
                {formError && (
                  <p className="admin-error" role="alert">
                    {formError}
                  </p>
                )}
                {notice && (
                  <p className="admin-success" role="status">
                    {notice}
                  </p>
                )}
                <div className="admin-form-actions">
                  <button className="admin-primary-button" type="submit" disabled={saving}>
                    {saving ? "A guardar…" : editing ? "Guardar alterações" : "Guardar publicação"}
                  </button>
                  {editing && (
                    <button className="admin-secondary-button" type="button" onClick={resetForm}>
                      Cancelar edição
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="admin-library" aria-labelledby="media-library-title">
              <div className="admin-library-heading">
                <div>
                  <p className="eyebrow text-secondary">BIBLIOTECA</p>
                  <h2 id="media-library-title">Publicações</h2>
                </div>
                <button
                  className="admin-refresh-button"
                  type="button"
                  onClick={() => void refreshRecords()}
                  disabled={recordsLoading}
                >
                  {recordsLoading ? "A actualizar…" : "Actualizar lista"}
                </button>
              </div>

              {recordsError && (
                <p className="admin-error" role="alert">
                  {recordsError}
                </p>
              )}
              {recordsLoading && records.length === 0 ? (
                <p className="media-loading">A carregar publicações…</p>
              ) : records.length === 0 ? (
                <div className="admin-library-empty">
                  <ImagePlus size={26} aria-hidden="true" />
                  <p>A biblioteca ainda não tem publicações.</p>
                </div>
              ) : (
                <div className="admin-media-list">
                  {records.map((item) => (
                    <div className="admin-media-entry" key={item.id}>
                      <MediaCard media={item} admin />
                      <div className="admin-media-entry-footer">
                        <span className={`admin-status admin-status-${item.status}`}>
                          {item.status === "published" ? "Publicado" : "Rascunho"}
                        </span>
                        {item.is_featured && (
                          <span className="admin-featured-status">Em destaque</span>
                        )}
                        <div className="admin-entry-actions">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            aria-label={`Editar ${item.title}`}
                          >
                            <Pencil size={15} aria-hidden="true" /> Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(item)}
                            aria-label={`Remover ${item.title}`}
                          >
                            <Trash2 size={15} aria-hidden="true" /> Remover
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
