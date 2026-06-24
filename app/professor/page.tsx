"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import Link from "next/link";
import { useEffect, useState } from "react";

type Submission = {
  id: string;
  student_code: string;
  problem_id: string;
  image_url?: string;
  created_at: string;
  status: string;
  teacher_score?: string;
  teacher_comment?: string;
  reviewed_at?: string;
  confia_score?: string;
  confia_status?: string;
  auditor_status?: string;
  experimental_status?: string;
};

export default function ProfessorPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadSubmissions() {
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/submissions");
      const data = await response.json();
      setSubmissions(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubmissions();
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl rounded-xl bg-white p-6 shadow">
        <h1 className="mb-6 text-3xl font-bold">Painel do Professor</h1>

        <div className="mb-4">
          <button
            type="button"
            onClick={loadSubmissions}
            className="rounded bg-black px-4 py-2 font-semibold text-white"
          >
            Atualizar lista
          </button>
        </div>

        {loading ? (
          <p>Carregando submissões...</p>
        ) : submissions.length === 0 ? (
          <p>Nenhuma solução enviada ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="p-3 text-left">Aluno</th>
                  <th className="p-3 text-left">Questão</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Auditor</th>
                  <th className="p-3 text-left">Experimental</th>
                  <th className="p-3 text-left">Nota professor</th>
                  <th className="p-3 text-left">Enviado em</th>
                  <th className="p-3 text-left">Revisão</th>
                </tr>
              </thead>

              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id} className="border-b">
                    <td className="p-3">{submission.student_code}</td>
                    <td className="p-3">{submission.problem_id}</td>
                    <td className="p-3">{submission.status}</td>

                    <td className="p-3">
                      {submission.confia_score
                        ? submission.confia_score
                        : submission.confia_status === "error"
                          ? "Erro"
                          : submission.auditor_status
                            ? submission.auditor_status
                            : "—"}
                    </td>

                    <td className="p-3">
                      {submission.experimental_status
                        ? submission.experimental_status
                        : "—"}
                    </td>

                    <td className="p-3">
                      {submission.teacher_score
                        ? submission.teacher_score
                        : "—"}
                    </td>

                    <td className="p-3">{submission.created_at}</td>

                    <td className="p-3">
                      <Link
                        href={`/professor/${submission.id}`}
                        className="font-semibold underline"
                      >
                        Revisar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
