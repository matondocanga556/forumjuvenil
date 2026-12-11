import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Download, RefreshCw, Search, Users } from "lucide-react";
import {
  exportAdminSubmissions,
  getAdminSubmissions,
  updateAdminSubmission,
  type AdminSubmission,
} from "@/lib/admin-submissions.functions";
import type { AdminSubmissionStatus } from "@/lib/admin-submissions.schema";

type Collection = "participant" | "sponsorship";
type Props = { accessToken: string };

const statusLabels: Record<string, string> = {
  received: "Recebido",
  contacted: "Contactado",
  confirmed: "Confirmado",
  cancelled: "Cancelado",
  in_progress: "Em análise",
  accepted: "Aceite",
  declined: "Recusado",
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function downloadCsv(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function SubmissionDetails({ item }: { item: AdminSubmission }) {
  return (
    <dl className="submission-details">
      {item.organization && (
        <>
          <dt>Organização</dt>
          <dd>{item.organization}</dd>
        </>
      )}
      {item.province && (
        <>
          <dt>Província</dt>
          <dd>{item.province}</dd>
        </>
      )}
      {item.institution && (
        <>
          <dt>Instituição</dt>
          <dd>{item.institution}</dd>
        </>
      )}
      {item.profile && (
        <>
          <dt>Perfil</dt>
          <dd>{item.profile}</dd>
        </>
      )}
      {item.level && (
        <>
          <dt>Nível de apoio</dt>
          <dd>{item.level}</dd>
        </>
      )}
      {item.workshops && item.workshops.length > 0 && (
        <>
          <dt>Oficinas</dt>
          <dd>{item.workshops.join(", ")}</dd>
        </>
      )}
      {item.hackathon && (
        <>
          <dt>Interesse</dt>
          <dd>Hackathon</dd>
        </>
      )}
      {item.contest && (
        <>
          <dt>Interesse</dt>
          <dd>Concurso</dd>
        </>
      )}
      {item.youthNetwork && (
        <>
          <dt>Interesse</dt>
          <dd>Rede Juvenil</dd>
        </>
      )}
      {item.message && (
        <>
          <dt>Mensagem</dt>
          <dd className="submission-message">{item.message}</dd>
        </>
      )}
      <dt>Sincronização</dt>
      <dd>
        {item.sheetsState === "synced"
          ? "Sincronizado"
          : item.sheetsState === "error"
            ? "Erro de sincronização"
            : "Pendente"}
      </dd>
    </dl>
  );
}

export function AdminSubmissions({ accessToken }: Props) {
  const [collection, setCollection] = useState<Collection>("participant");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AdminSubmission[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState("");
  const [draftNotes, setDraftNotes] = useState("");
  const pageSize = 25;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getAdminSubmissions({
        data: { accessToken, collection, page, search, status },
      });
      setRows(result.rows);
      setTotal(result.total);
      if (result.page !== page) setPage(result.page);
    } catch {
      setError("Não foi possível carregar os registos. A sessão pode ter expirado.");
    } finally {
      setLoading(false);
    }
  }, [accessToken, collection, page, search, status]);

  useEffect(() => {
    void loadRows();
  }, [loadRows]);

  function changeCollection(next: Collection) {
    setCollection(next);
    setStatus("all");
    setPage(1);
    setEditingId(null);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchDraft.trim());
  }

  function beginEdit(item: AdminSubmission) {
    setEditingId(item.id);
    setDraftStatus(item.status);
    setDraftNotes(item.notes);
    setNotice("");
  }

  async function saveEdit(item: AdminSubmission) {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      await updateAdminSubmission({
        data: {
          accessToken,
          collection,
          id: item.id,
          status: draftStatus as AdminSubmissionStatus,
          notes: draftNotes,
        },
      });
      setEditingId(null);
      setNotice(`Alterações guardadas para ${item.reference}.`);
      await loadRows();
    } catch {
      setError(
        "Não foi possível guardar. Verifique o estado e o limite de 4.000 caracteres nas notas.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    setError("");
    try {
      const result = await exportAdminSubmissions({
        data: { accessToken, collection, search, status },
      });
      downloadCsv(result.filename, result.csv);
      setNotice(`Exportação criada: ${result.exported.toLocaleString("pt-PT")} registos.`);
    } catch {
      setError(
        "Não foi possível exportar. Se houver mais de 20.000 registos, aplique um filtro ou divida a exportação.",
      );
    } finally {
      setExporting(false);
    }
  }

  const statuses =
    collection === "participant"
      ? ["received", "contacted", "confirmed", "cancelled"]
      : ["received", "in_progress", "accepted", "declined"];

  return (
    <section className="admin-submissions" aria-labelledby="admin-submissions-title">
      <div className="admin-submissions-heading">
        <div className="admin-panel-heading">
          <div className="admin-panel-icon">
            <Users size={20} aria-hidden="true" />
          </div>
          <div>
            <h2 id="admin-submissions-title">Inscrições e pedidos</h2>
            <p>Consulta privada de registos e gestão do respectivo acompanhamento.</p>
          </div>
        </div>
        <button
          className="admin-secondary-button submission-export"
          type="button"
          onClick={() => void handleExport()}
          disabled={exporting}
        >
          <Download size={16} aria-hidden="true" />
          {exporting ? "A preparar CSV…" : "Exportar CSV (filtros actuais)"}
        </button>
      </div>

      <div className="submission-tabs" role="group" aria-label="Tipo de registo">
        <button
          type="button"
          aria-pressed={collection === "participant"}
          className={collection === "participant" ? "is-active" : ""}
          onClick={() => changeCollection("participant")}
        >
          Inscrições de participantes
        </button>
        <button
          type="button"
          aria-pressed={collection === "sponsorship"}
          className={collection === "sponsorship" ? "is-active" : ""}
          onClick={() => changeCollection("sponsorship")}
        >
          Patrocínio e parceria
        </button>
      </div>

      <div className="submission-tools">
        <form className="submission-search" onSubmit={handleSearch}>
          <label className="submission-search-field">
            <span className="sr-only">Pesquisar registos</span>
            <Search size={16} aria-hidden="true" />
            <input
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="Nome, referência, email ou telefone"
              maxLength={100}
            />
          </label>
          <button className="admin-primary-button" type="submit">
            Pesquisar
          </button>
        </form>
        <label className="submission-status-filter">
          <span>Estado</span>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">Todos os estados</option>
            {statuses.map((value) => (
              <option value={value} key={value}>
                {statusLabels[value]}
              </option>
            ))}
          </select>
        </label>
        <button
          className="admin-refresh-button"
          type="button"
          onClick={() => void loadRows()}
          disabled={loading}
        >
          <RefreshCw size={15} aria-hidden="true" /> Actualizar
        </button>
      </div>

      <div className="submission-summary" aria-live="polite">
        {total.toLocaleString("pt-PT")} registos · página {page} de {pages}
      </div>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="admin-success" role="status">
          {notice}
        </p>
      )}
      {loading && rows.length === 0 ? (
        <p className="media-loading">A carregar registos…</p>
      ) : rows.length === 0 ? (
        <div className="admin-library-empty">
          <Users size={26} aria-hidden="true" />
          <p>Não foram encontrados registos com estes filtros.</p>
        </div>
      ) : (
        <div className="submission-list" aria-busy={loading}>
          {rows.map((item) => (
            <article className="submission-card" key={item.id}>
              <div className="submission-card-heading">
                <div>
                  <span className="submission-reference">{item.reference}</span>
                  <h3>{item.name}</h3>
                  <p>{item.organization ?? item.institution ?? item.province ?? ""}</p>
                </div>
                <span className={`submission-status submission-status-${item.status}`}>
                  {statusLabels[item.status] ?? item.status}
                </span>
              </div>
              <div className="submission-contact">
                <a href={`mailto:${item.email}`}>{item.email}</a>
                <a href={`tel:${item.phone}`}>{item.phone}</a>
                <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
              </div>
              <SubmissionDetails item={item} />
              {editingId === item.id ? (
                <div className="submission-edit">
                  <label className="field">
                    <span>Estado de acompanhamento</span>
                    <select
                      value={draftStatus}
                      onChange={(event) => setDraftStatus(event.target.value)}
                    >
                      {statuses.map((value) => (
                        <option value={value} key={value}>
                          {statusLabels[value]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Notas internas (máximo 4.000 caracteres)</span>
                    <textarea
                      rows={3}
                      maxLength={4000}
                      value={draftNotes}
                      onChange={(event) => setDraftNotes(event.target.value)}
                    />
                    <small>{draftNotes.length}/4000</small>
                  </label>
                  <div className="admin-form-actions">
                    <button
                      className="admin-primary-button"
                      type="button"
                      onClick={() => void saveEdit(item)}
                      disabled={loading}
                    >
                      Guardar
                    </button>
                    <button
                      className="admin-secondary-button"
                      type="button"
                      onClick={() => setEditingId(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="submission-card-footer">
                  <p>
                    <strong>Notas internas:</strong> {item.notes || "Sem notas"}
                  </p>
                  <button
                    className="admin-secondary-button"
                    type="button"
                    onClick={() => beginEdit(item)}
                  >
                    Editar acompanhamento
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <nav className="submission-pagination" aria-label="Paginação de registos">
        <button
          className="admin-secondary-button"
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          <ChevronLeft size={16} aria-hidden="true" /> Anterior
        </button>
        <span>
          {page} / {pages}
        </span>
        <button
          className="admin-secondary-button"
          type="button"
          disabled={page >= pages || loading}
          onClick={() => setPage((current) => current + 1)}
        >
          Seguinte <ChevronRight size={16} aria-hidden="true" />
        </button>
      </nav>
    </section>
  );
}
