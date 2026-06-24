"use client";

/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const API_URL = "http://localhost:8000";

type SolutionByItem = {
  a?: string;
  b?: string;
  c?: string;
};

type ImageUrls = {
  a?: string;
  b?: string;
  c?: string;
};

type ExperimentalResult = {
  engine?: string;
  has_score?: boolean;
  status?: string;
  question_id?: string;
  problem_id?: string;
  mode?: string;
  student_answer?: string;
  expected_answer?: string;
  expected_answer_text?: string;
  diagnosis?: unknown;
  pedagogical_explanation?: unknown;
  extracted_claims?: unknown;
  formalization?: unknown;
  message?: string;
};

type Submission = {
  id: string;
  student_code: string;
  problem_id: string;

  image_url?: string;
  image_urls?: ImageUrls;

  created_at: string;
  status: string;

  teacher_score?: string;
  teacher_comment?: string;
  reviewed_at?: string;

  solution_by_item?: SolutionByItem;
  transcription?: string;

  confia_score?: string;
  verified_claims?: string[];
  missing_steps?: string[];
  confia_feedback?: string;
  confia_status?: string;
  confia_ran_at?: string;
  auditor_status?: string;
  _lean_used?: boolean;

  experimental_status?: string;
  experimental_result?: ExperimentalResult | null;
  experimental_ran_at?: string;
  experimental_error?: string | null;

  error?: string;
};

type Tone = "gray" | "green" | "red" | "blue" | "yellow";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function claimText(claim: unknown): string {
  if (typeof claim === "string") {
    return claim;
  }

  if (!isRecord(claim)) {
    return JSON.stringify(claim);
  }

  const natural = asString(claim.natural);
  const claimType = asString(claim.claim_type);
  const formalStatus = asString(claim.formal_status);
  const failureType = asString(claim.failure_type);

  const parts = [
    natural || JSON.stringify(claim),
    claimType ? `[${claimType}]` : "",
    formalStatus ? `— ${formalStatus}` : "",
    failureType ? `, ${failureType}` : "",
  ];

  return parts.filter(Boolean).join(" ");
}

function Badge({
  children,
  tone = "gray",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  const classes = {
    gray: "bg-gray-100 text-gray-800",
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
    blue: "bg-blue-100 text-blue-800",
    yellow: "bg-yellow-100 text-yellow-800",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-semibold ${classes[tone]}`}
    >
      {children}
    </span>
  );
}

function JsonBlock({ data }: { data: unknown }) {
  if (!data) {
    return <p className="text-sm text-gray-600">Nenhum dado disponível.</p>;
  }

  if (typeof data === "string") {
    return <p className="whitespace-pre-wrap">{data}</p>;
  }

  return (
    <pre className="max-h-96 overflow-auto rounded bg-gray-900 p-4 text-sm text-gray-100">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

function ItemImage({
  label,
  imageUrl,
}: {
  label: string;
  imageUrl?: string;
}) {
  if (!imageUrl) {
    return (
      <div className="rounded border bg-gray-50 p-4">
        <h3 className="mb-2 font-semibold">{label}</h3>
        <p className="text-sm text-gray-600">
          Nenhuma imagem enviada para este item.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded border bg-white p-2">
      <h3 className="mb-2 font-semibold">{label}</h3>
      <img
        src={`${API_URL}${imageUrl}`}
        alt={`Solução manuscrita - ${label}`}
        className="w-full rounded"
      />
    </div>
  );
}

function ListBlock({
  title,
  items,
  emptyText,
  tone = "gray",
}: {
  title: string;
  items: unknown[];
  emptyText: string;
  tone?: Tone;
}) {
  const borderClass = {
    gray: "border-gray-200 bg-gray-50",
    green: "border-green-200 bg-green-50",
    red: "border-red-200 bg-red-50",
    blue: "border-blue-200 bg-blue-50",
    yellow: "border-yellow-200 bg-yellow-50",
  }[tone];

  return (
    <div className="rounded bg-white p-4">
      <h3 className="mb-2 font-semibold">{title}</h3>

      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li key={index} className={`rounded border p-2 ${borderClass}`}>
              {claimText(item)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-600">{emptyText}</p>
      )}
    </div>
  );
}

export default function ReviewPage() {
  const params = useParams();
  const id = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);

  const [itemA, setItemA] = useState("");
  const [itemB, setItemB] = useState("");
  const [itemC, setItemC] = useState("");

  const [teacherScore, setTeacherScore] = useState("");
  const [teacherComment, setTeacherComment] = useState("");

  const [message, setMessage] = useState("");
  const [transcriptionMessage, setTranscriptionMessage] = useState("");
  const [autoTranscribeMessage, setAutoTranscribeMessage] = useState("");
  const [confiaMessage, setConfiaMessage] = useState("");
  const [experimentalMessage, setExperimentalMessage] = useState("");

  const isITA = submission?.problem_id.startsWith("ITA2025") ?? false;

  async function loadSubmission() {
    const response = await fetch(`${API_URL}/api/submissions/${id}`);
    const data = await response.json();

    setSubmission(data);

    setTeacherScore(data.teacher_score ?? "");
    setTeacherComment(data.teacher_comment ?? "");

    setItemA(data.solution_by_item?.a ?? "");
    setItemB(data.solution_by_item?.b ?? "");
    setItemC(data.solution_by_item?.c ?? "");
  }

  async function autoTranscribe() {
    setAutoTranscribeMessage("");

    const response = await fetch(
      `${API_URL}/api/submissions/${id}/auto-transcribe`,
      {
        method: "POST",
      }
    );

    const data = await response.json();

    if (response.ok && data.ok !== false) {
      setAutoTranscribeMessage("Transcrição automática concluída.");
      await loadSubmission();
    } else {
      setAutoTranscribeMessage(
        data.error
          ? `Erro na transcrição automática: ${data.error}`
          : "Erro na transcrição automática."
      );
      await loadSubmission();
    }
  }

  async function saveSolutionText() {
    setTranscriptionMessage("");

    const currentIsITA = submission?.problem_id.startsWith("ITA2025") ?? false;

    const formData = new FormData();
    formData.append("item_a", itemA);
    formData.append("item_b", currentIsITA ? "" : itemB);
    formData.append("item_c", currentIsITA ? "" : itemC);

    const response = await fetch(
      `${API_URL}/api/submissions/${id}/solution-text`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (response.ok) {
      setTranscriptionMessage("Transcrição salva com sucesso.");
      await loadSubmission();
    } else {
      setTranscriptionMessage("Erro ao salvar transcrição.");
    }
  }

  async function runConfia() {
    setConfiaMessage("");

    const response = await fetch(`${API_URL}/api/submissions/${id}/run-confia`, {
      method: "POST",
    });

    const data = await response.json();

    if (response.ok && data.ok !== false) {
      setConfiaMessage("Correção ConfIA Auditor executada com sucesso.");
      await loadSubmission();
    } else {
      setConfiaMessage(
        data.error
          ? `Erro ao executar ConfIA Auditor: ${data.error}`
          : "Erro ao executar ConfIA Auditor."
      );
      await loadSubmission();
    }
  }

  async function runExperimental() {
    setExperimentalMessage("");

    const response = await fetch(
      `${API_URL}/api/submissions/${id}/run-experimental`,
      {
        method: "POST",
      }
    );

    const data = await response.json();

    if (response.ok && data.ok !== false) {
      setExperimentalMessage(
        "Análise pedagógica do ConfIA Experimental executada com sucesso."
      );
      await loadSubmission();
    } else {
      const errorMessage =
        data.error ||
        data.result?.message ||
        data.submission?.experimental_error ||
        "Erro ao executar ConfIA Experimental.";

      setExperimentalMessage(
        `Erro ao executar ConfIA Experimental: ${errorMessage}`
      );
      await loadSubmission();
    }
  }

  async function saveReview() {
    setMessage("");

    if (!teacherScore.trim()) {
      setMessage("Digite a nota antes de salvar.");
      return;
    }

    const formData = new FormData();
    formData.append("teacher_score", teacherScore);
    formData.append("teacher_comment", teacherComment);

    const response = await fetch(`${API_URL}/api/submissions/${id}/review`, {
      method: "POST",
      body: formData,
    });

    if (response.ok) {
      setMessage("Revisão salva com sucesso.");
      await loadSubmission();
    } else {
      setMessage("Erro ao salvar revisão.");
    }
  }

  useEffect(() => {
    loadSubmission();
  }, []);

  if (!submission) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">
        <p>Carregando solução...</p>
      </main>
    );
  }

  if (submission.error) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">
        <p>Submissão não encontrada.</p>
      </main>
    );
  }

  const hasConfiaResult = submission.confia_status === "completed";
  const hasExperimentalResult = Boolean(submission.experimental_result);

  const verdictTone: Tone =
    submission.auditor_status === "VERIFIED"
      ? "green"
      : submission.confia_status === "error"
        ? "red"
        : "yellow";

  const experimentalTone: Tone =
    submission.experimental_status === "ok"
      ? "green"
      : submission.experimental_status === "error" ||
          submission.experimental_status === "unsupported_problem"
        ? "red"
        : "yellow";

  const diagnosis = asRecord(submission.experimental_result?.diagnosis);
  const pedagogical = asRecord(
    submission.experimental_result?.pedagogical_explanation
  );

  const leanSummary = asRecord(diagnosis.lean_summary);

  const formalVerdict = asString(diagnosis.formal_verdict) || "—";
  const pedagogicalVerdict = asString(diagnosis.pedagogical_verdict) || "—";
  const errorType = asString(diagnosis.error_type) || "—";
  const nextStep =
    asString(diagnosis.next_step) ||
    asString(pedagogical.next_revision_prompt) ||
    "";

  const studentFeedback = asString(pedagogical.student_feedback);
  const teacherFeedback = asString(pedagogical.teacher_feedback);
  const summary = asString(pedagogical.summary);

  const verifiedClaims = asArray(diagnosis.verified_claims);
  const failedClaims = asArray(diagnosis.failed_claims);
  const strengths = asArray(diagnosis.strengths);
  const gaps = asArray(diagnosis.gaps);
  const observations = asArray(diagnosis.observations);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl rounded-xl bg-white p-6 shadow">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Revisão da Solução</h1>

          <Link
            href="/professor"
            className="rounded bg-gray-200 px-4 py-2 font-semibold"
          >
            Voltar
          </Link>
        </div>

        <section className="mb-6 rounded border bg-gray-50 p-4">
          <p>
            <strong>Aluno:</strong> {submission.student_code}
          </p>
          <p>
            <strong>Questão:</strong> {submission.problem_id}
          </p>
          <p>
            <strong>Status:</strong> {submission.status}
          </p>
          <p>
            <strong>Enviado em:</strong> {submission.created_at}
          </p>

          {submission.reviewed_at && (
            <p>
              <strong>Revisado em:</strong> {submission.reviewed_at}
            </p>
          )}

          {submission.confia_ran_at && (
            <p>
              <strong>ConfIA Auditor executado em:</strong>{" "}
              {submission.confia_ran_at}
            </p>
          )}

          {submission.experimental_ran_at && (
            <p>
              <strong>ConfIA Experimental executado em:</strong>{" "}
              {submission.experimental_ran_at}
            </p>
          )}
        </section>

        <section className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">Imagens da solução</h2>

          {submission.image_urls ? (
            isITA ? (
              <div className="grid gap-4">
                <ItemImage label="Solução" imageUrl={submission.image_urls.a} />
              </div>
            ) : (
              <div className="grid gap-4">
                <ItemImage label="Item a" imageUrl={submission.image_urls.a} />
                <ItemImage label="Item b" imageUrl={submission.image_urls.b} />
                <ItemImage label="Item c" imageUrl={submission.image_urls.c} />
              </div>
            )
          ) : submission.image_url ? (
            <div className="rounded border bg-white p-2">
              <img
                src={`${API_URL}${submission.image_url}`}
                alt="Solução manuscrita"
                className="w-full rounded"
              />
            </div>
          ) : (
            <div className="rounded border bg-gray-50 p-4">
              <p className="text-sm text-gray-600">
                Nenhuma imagem encontrada para esta submissão.
              </p>
            </div>
          )}
        </section>

        <section className="mb-6 rounded border bg-yellow-50 p-4">
          <h2 className="mb-4 text-xl font-semibold">
            Transcrição para o ConfIA
          </h2>

          <p className="mb-4 text-sm text-gray-700">
            Clique em <strong>Transcrever automaticamente</strong> para preencher
            a transcrição a partir da imagem. Revise o texto antes de executar o
            ConfIA Auditor ou o ConfIA Experimental.
          </p>

          {isITA ? (
            <div className="mb-4">
              <label className="block font-semibold">Solução</label>
              <textarea
                value={itemA}
                onChange={(e) => setItemA(e.target.value)}
                className="mt-1 w-full rounded border p-2"
                rows={7}
                placeholder="Transcrição da solução discursiva"
              />
            </div>
          ) : (
            <>
              <div className="mb-4">
                <label className="block font-semibold">Item a</label>
                <textarea
                  value={itemA}
                  onChange={(e) => setItemA(e.target.value)}
                  className="mt-1 w-full rounded border p-2"
                  rows={4}
                  placeholder="Transcrição da resposta do item a"
                />
              </div>

              <div className="mb-4">
                <label className="block font-semibold">Item b</label>
                <textarea
                  value={itemB}
                  onChange={(e) => setItemB(e.target.value)}
                  className="mt-1 w-full rounded border p-2"
                  rows={4}
                  placeholder="Transcrição da resposta do item b"
                />
              </div>

              <div className="mb-4">
                <label className="block font-semibold">Item c</label>
                <textarea
                  value={itemC}
                  onChange={(e) => setItemC(e.target.value)}
                  className="mt-1 w-full rounded border p-2"
                  rows={4}
                  placeholder="Transcrição da resposta do item c"
                />
              </div>
            </>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={autoTranscribe}
              className="rounded bg-blue-900 px-4 py-2 font-semibold text-white"
            >
              Transcrever automaticamente
            </button>

            <button
              onClick={saveSolutionText}
              className="rounded bg-yellow-700 px-4 py-2 font-semibold text-white"
            >
              Salvar transcrição
            </button>
          </div>

          {autoTranscribeMessage && (
            <p className="mt-4 rounded bg-white p-3">
              {autoTranscribeMessage}
            </p>
          )}

          {transcriptionMessage && (
            <p className="mt-4 rounded bg-white p-3">
              {transcriptionMessage}
            </p>
          )}
        </section>

        <section className="mb-6 rounded border bg-blue-50 p-4">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">Correção ConfIA Auditor</h2>

            <button
              onClick={runConfia}
              className="rounded bg-blue-900 px-4 py-2 font-semibold text-white"
            >
              Executar ConfIA Auditor
            </button>
          </div>

          {confiaMessage && (
            <p className="mb-4 rounded bg-white p-3">{confiaMessage}</p>
          )}

          {!hasConfiaResult ? (
            <div className="rounded bg-white p-4">
              <p>
                A correção ConfIA Auditor ainda não foi executada para esta
                solução.
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Transcreva a solução e depois clique em{" "}
                <strong>Executar ConfIA Auditor</strong>.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4 grid gap-4 md:grid-cols-3">
                <div className="rounded bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-gray-600">
                    Nota sugerida
                  </p>
                  <p className="text-2xl font-bold">
                    {submission.confia_score ?? "—"}
                  </p>
                </div>

                <div className="rounded bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-gray-600">
                    Veredito
                  </p>
                  <Badge tone={verdictTone}>
                    {submission.auditor_status ?? "UNKNOWN"}
                  </Badge>
                </div>

                <div className="rounded bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-gray-600">
                    Lean usado
                  </p>
                  <Badge tone={submission._lean_used ? "green" : "gray"}>
                    {submission._lean_used ? "Sim" : "Não"}
                  </Badge>
                </div>
              </div>

              <div className="mb-4 grid gap-4 md:grid-cols-2">
                <ListBlock
                  title="Claims verificados"
                  items={submission.verified_claims ?? []}
                  emptyText="Nenhum claim verificado."
                  tone="green"
                />

                <ListBlock
                  title="Claims não verificados"
                  items={submission.missing_steps ?? []}
                  emptyText="Nenhum claim ausente ou refutado registrado."
                  tone="red"
                />
              </div>

              <div className="rounded bg-white p-4">
                <h3 className="mb-2 font-semibold">Feedback avaliativo</h3>
                <p>{submission.confia_feedback}</p>
              </div>
            </>
          )}
        </section>

        <section className="mb-6 rounded border bg-green-50 p-4">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">
              Análise ConfIA Experimental
            </h2>

            <button
              onClick={runExperimental}
              className="rounded bg-green-900 px-4 py-2 font-semibold text-white"
            >
              Analisar com ConfIA Experimental
            </button>
          </div>

          <p className="mb-4 text-sm text-gray-700">
            Esta análise é pedagógica e não gera nota. Ela usa o
            confia-experimental para diagnosticar a solução, organizar claims,
            formalização e explicação pedagógica.
          </p>

          {experimentalMessage && (
            <p className="mb-4 rounded bg-white p-3">{experimentalMessage}</p>
          )}

          {!hasExperimentalResult ? (
            <div className="rounded bg-white p-4">
              <p>
                A análise pedagógica ainda não foi executada para esta solução.
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Para testar agora, use uma questão mapeada para o experimental:
                <strong> ITA2025Q1</strong>, <strong>ITA2025Q3</strong> ou{" "}
                <strong>ITA2025Q12</strong>.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4 grid gap-4 md:grid-cols-4">
                <div className="rounded bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-gray-600">
                    Status
                  </p>
                  <Badge tone={experimentalTone}>
                    {submission.experimental_status ??
                      submission.experimental_result?.status ??
                      "UNKNOWN"}
                  </Badge>
                </div>

                <div className="rounded bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-gray-600">
                    Veredito formal
                  </p>
                  <Badge
                    tone={
                      formalVerdict === "ALL_VERIFIED"
                        ? "green"
                        : formalVerdict === "ALL_FAILED"
                          ? "red"
                          : formalVerdict === "—"
                            ? "gray"
                            : "yellow"
                    }
                  >
                    {formalVerdict}
                  </Badge>
                </div>

                <div className="rounded bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-gray-600">
                    Veredito pedagógico
                  </p>
                  <p className="font-semibold">{pedagogicalVerdict}</p>
                </div>

                <div className="rounded bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-gray-600">
                    Gera nota?
                  </p>
                  <Badge tone="gray">
                    {submission.experimental_result?.has_score ? "Sim" : "Não"}
                  </Badge>
                </div>
              </div>

              {submission.experimental_error && (
                <div className="mb-4 rounded border border-red-200 bg-red-50 p-4">
                  <h3 className="mb-2 font-semibold text-red-800">
                    Erro ou aviso
                  </h3>
                  <p>{submission.experimental_error}</p>
                </div>
              )}

              {submission.experimental_result?.message && (
                <div className="mb-4 rounded bg-white p-4">
                  <h3 className="mb-2 font-semibold">Mensagem</h3>
                  <p>{submission.experimental_result.message}</p>
                </div>
              )}

              <div className="mb-4 grid gap-4 md:grid-cols-2">
                <div className="rounded bg-white p-4">
                  <h3 className="mb-2 font-semibold">Questão experimental</h3>
                  <p>
                    <strong>Question ID:</strong>{" "}
                    {submission.experimental_result?.question_id ?? "—"}
                  </p>
                  <p>
                    <strong>Problem ID:</strong>{" "}
                    {submission.experimental_result?.problem_id ?? "—"}
                  </p>
                  <p>
                    <strong>Resposta esperada:</strong>{" "}
                    {submission.experimental_result?.expected_answer_text ??
                      submission.experimental_result?.expected_answer ??
                      "—"}
                  </p>
                  <p>
                    <strong>Tipo de erro:</strong> {errorType}
                  </p>
                </div>

                <div className="rounded bg-white p-4">
                  <h3 className="mb-2 font-semibold">Resumo Lean</h3>
                  <p>
                    <strong>Total:</strong>{" "}
                    {String(leanSummary.total_formalized_claims ?? "—")}
                  </p>
                  <p>
                    <strong>Verificados:</strong>{" "}
                    {String(leanSummary.verified ?? "—")}
                  </p>
                  <p>
                    <strong>Rejeitados:</strong>{" "}
                    {String(leanSummary.failed ?? "—")}
                  </p>
                  <p>
                    <strong>Timeout:</strong>{" "}
                    {String(leanSummary.timeout ?? "—")}
                  </p>
                </div>
              </div>

              {(summary || nextStep) && (
                <div className="mb-4 rounded bg-white p-4">
                  <h3 className="mb-2 font-semibold">Resumo pedagógico</h3>

                  {summary && (
                    <p className="mb-3 whitespace-pre-wrap">{summary}</p>
                  )}

                  {nextStep && (
                    <div className="rounded border border-yellow-200 bg-yellow-50 p-3">
                      <p className="font-semibold">Próximo passo sugerido</p>
                      <p>{nextStep}</p>
                    </div>
                  )}
                </div>
              )}

              {studentFeedback && (
                <div className="mb-4 rounded bg-white p-4">
                  <h3 className="mb-2 font-semibold">Feedback para o aluno</h3>
                  <p className="whitespace-pre-wrap">{studentFeedback}</p>
                </div>
              )}

              {teacherFeedback && (
                <div className="mb-4 rounded bg-white p-4">
                  <h3 className="mb-2 font-semibold">
                    Feedback técnico para o professor
                  </h3>
                  <p className="whitespace-pre-wrap">{teacherFeedback}</p>
                </div>
              )}

              <div className="mb-4 grid gap-4 md:grid-cols-2">
                <ListBlock
                  title="Claims verificados pelo Lean"
                  items={verifiedClaims}
                  emptyText="Nenhum claim verificado."
                  tone="green"
                />

                <ListBlock
                  title="Claims rejeitados pelo Lean"
                  items={failedClaims}
                  emptyText="Nenhum claim rejeitado."
                  tone="red"
                />
              </div>

              <div className="mb-4 grid gap-4 md:grid-cols-3">
                <ListBlock
                  title="Pontos fortes"
                  items={strengths}
                  emptyText="Nenhum ponto forte registrado."
                  tone="green"
                />

                <ListBlock
                  title="Lacunas"
                  items={gaps}
                  emptyText="Nenhuma lacuna registrada."
                  tone="yellow"
                />

                <ListBlock
                  title="Observações"
                  items={observations}
                  emptyText="Nenhuma observação registrada."
                  tone="blue"
                />
              </div>

              <details className="rounded bg-white p-4">
                <summary className="cursor-pointer font-semibold">
                  Detalhes técnicos: JSON bruto
                </summary>

                <div className="mt-4 space-y-4">
                  <div>
                    <h3 className="mb-2 font-semibold">Diagnóstico</h3>
                    <JsonBlock data={submission.experimental_result?.diagnosis} />
                  </div>

                  <div>
                    <h3 className="mb-2 font-semibold">
                      Explicação pedagógica
                    </h3>
                    <JsonBlock
                      data={
                        submission.experimental_result?.pedagogical_explanation
                      }
                    />
                  </div>

                  <div>
                    <h3 className="mb-2 font-semibold">Claims extraídos</h3>
                    <JsonBlock
                      data={submission.experimental_result?.extracted_claims}
                    />
                  </div>

                  <div>
                    <h3 className="mb-2 font-semibold">Formalização</h3>
                    <JsonBlock
                      data={submission.experimental_result?.formalization}
                    />
                  </div>
                </div>
              </details>
            </>
          )}
        </section>

        <section className="rounded border bg-gray-50 p-4">
          <h2 className="mb-4 text-xl font-semibold">Correção do professor</h2>

          <div className="mb-4">
            <label className="block font-semibold">Nota final</label>
            <input
              value={teacherScore}
              onChange={(e) => setTeacherScore(e.target.value)}
              className="mt-1 w-full rounded border p-2"
              placeholder="Ex: 8"
            />
          </div>

          <div className="mb-4">
            <label className="block font-semibold">
              Comentário do professor
            </label>
            <textarea
              value={teacherComment}
              onChange={(e) => setTeacherComment(e.target.value)}
              className="mt-1 w-full rounded border p-2"
              rows={5}
              placeholder="Comentário sobre a solução do aluno"
            />
          </div>

          <button
            onClick={saveReview}
            className="rounded bg-black px-4 py-2 font-semibold text-white"
          >
            Salvar revisão
          </button>

          {message && <p className="mt-4 rounded bg-white p-3">{message}</p>}
        </section>
      </div>
    </main>
  );
}