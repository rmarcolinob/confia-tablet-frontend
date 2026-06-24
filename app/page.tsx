"use client";

import { useRef, useState, type RefObject } from "react";
import SignatureCanvas from "react-signature-canvas";

const API_URL = "http://localhost:8000";

const problems = {
  OB25Q4: {
    title: "OB25Q4",
    label: "OB25 - Questão 4 - Boletins binários",
    engine: "ConfIA Auditor",
    statement: `Enunciado real da OB25Q4 ainda pendente nesta tela.

Use esta opção apenas para testar o ConfIA Auditor com a questão já mapeada no backend.`,
  },

  ITA2025Q1: {
    title: "ITA2025Q1",
    label: "ITA 2025 - Matemática - Questão 1",
    engine: "ConfIA Experimental",
    statement: `Seja z = a + 2i, com a > 0. Os pontos correspondentes a 1, z e z² formam um triângulo de área 200. Determine o valor de a.`,
  },

  ITA2025Q3: {
    title: "ITA2025Q3",
    label: "ITA 2025 - Matemática - Questão 3",
    engine: "ConfIA Experimental",
    statement: `Determine o termo independente de (x + 1/x)^6(x − 2/x)^5.`,
  },

  ITA2025Q12: {
    title: "ITA2025Q12",
    label: "ITA 2025 - Matemática - Questão 12",
    engine: "ConfIA Experimental",
    statement: `Seja m ∈ N tal que 16m possui 231 divisores positivos.

Analise as afirmações:

I. m é par.

II. m é quadrado perfeito.

III. 16m possui 3 fatores primos distintos.

Quais afirmações são verdadeiras?`,
  },
} as const;

type ProblemId = keyof typeof problems;

function CanvasBox({
  title,
  refObject,
}: {
  title: string;
  refObject: RefObject<SignatureCanvas | null>;
}) {
  return (
    <section className="mb-8 rounded border bg-gray-50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-2xl font-semibold">{title}</h2>

        <button
          type="button"
          onClick={() => refObject.current?.clear()}
          className="rounded bg-gray-300 px-3 py-1 text-sm font-semibold"
        >
          Limpar
        </button>
      </div>

      <div className="overflow-x-auto rounded border-2 border-gray-300 bg-white p-2">
        <SignatureCanvas
          ref={refObject}
          penColor="black"
          minWidth={2}
          maxWidth={4}
          canvasProps={{
            width: 1200,
            height: 520,
            className: "bg-white touch-none",
          }}
        />
      </div>
    </section>
  );
}

export default function Home() {
  const sigARef = useRef<SignatureCanvas | null>(null);
  const sigBRef = useRef<SignatureCanvas | null>(null);
  const sigCRef = useRef<SignatureCanvas | null>(null);

  const [studentCode, setStudentCode] = useState("");
  const [problemId, setProblemId] = useState<ProblemId>("OB25Q4");
  const [message, setMessage] = useState("");

  const isITA = problemId.startsWith("ITA2025");

  function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Erro ao gerar imagem."));
          return;
        }

        resolve(blob);
      }, "image/png");
    });
  }

  async function sendSolution() {
    setMessage("");

    if (!studentCode.trim()) {
      setMessage("Digite o código do aluno.");
      return;
    }

    const emptyA = !sigARef.current || sigARef.current.isEmpty();
    const emptyB = !sigBRef.current || sigBRef.current.isEmpty();
    const emptyC = !sigCRef.current || sigCRef.current.isEmpty();

    if (isITA && emptyA) {
      setMessage("Escreva a solução antes de enviar.");
      return;
    }

    if (!isITA && emptyA && emptyB && emptyC) {
      setMessage("Escreva pelo menos um item antes de enviar.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("student_code", studentCode);
      formData.append("problem_id", problemId);

      if (!emptyA && sigARef.current) {
        const blobA = await canvasToBlob(sigARef.current.getCanvas());
        formData.append("file_a", blobA, `${studentCode}_${problemId}_a.png`);
      }

      if (!isITA && !emptyB && sigBRef.current) {
        const blobB = await canvasToBlob(sigBRef.current.getCanvas());
        formData.append("file_b", blobB, `${studentCode}_${problemId}_b.png`);
      }

      if (!isITA && !emptyC && sigCRef.current) {
        const blobC = await canvasToBlob(sigCRef.current.getCanvas());
        formData.append("file_c", blobC, `${studentCode}_${problemId}_c.png`);
      }

      const response = await fetch(`${API_URL}/api/submissions`, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        setMessage("Solução enviada com sucesso.");
        sigARef.current?.clear();
        sigBRef.current?.clear();
        sigCRef.current?.clear();
      } else {
        setMessage("Erro ao enviar solução.");
      }
    } catch (error) {
      console.error(error);
      setMessage(
        `Erro ao enviar solução. Verifique se o backend está rodando em ${API_URL}.`
      );
    }
  }

  function clearAll() {
    sigARef.current?.clear();
    sigBRef.current?.clear();
    sigCRef.current?.clear();
  }

  const selectedProblem = problems[problemId];

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl rounded-xl bg-white p-6 shadow">
        <h1 className="mb-6 text-3xl font-bold">ConfIA Tablet</h1>

        <div className="mb-4">
          <label className="block font-semibold">Código do aluno</label>
          <input
            value={studentCode}
            onChange={(e) => setStudentCode(e.target.value)}
            className="mt-1 w-full rounded border p-2"
            placeholder="Ex: A001"
          />
        </div>

        <div className="mb-4">
          <label className="block font-semibold">Questão</label>
          <select
            value={problemId}
            onChange={(e) => {
              setProblemId(e.target.value as ProblemId);
              setMessage("");
              clearAll();
            }}
            className="mt-1 w-full rounded border p-2"
          >
            {Object.entries(problems).map(([id, problem]) => (
              <option key={id} value={id}>
                {problem.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-8 rounded border bg-gray-50 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">{selectedProblem.title}</h2>

            <span className="rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold">
              {selectedProblem.engine}
            </span>
          </div>

          <p className="whitespace-pre-wrap text-gray-800">
            {selectedProblem.statement}
          </p>
        </div>

        {isITA ? (
          <CanvasBox title="Solução" refObject={sigARef} />
        ) : (
          <>
            <CanvasBox title="Item a" refObject={sigARef} />
            <CanvasBox title="Item b" refObject={sigBRef} />
            <CanvasBox title="Item c" refObject={sigCRef} />
          </>
        )}

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={clearAll}
            className="rounded bg-gray-300 px-4 py-2 font-semibold"
          >
            Limpar tudo
          </button>

          <button
            type="button"
            onClick={sendSolution}
            className="rounded bg-black px-4 py-2 font-semibold text-white"
          >
            Enviar solução
          </button>
        </div>

        {message && <p className="mt-4 rounded bg-gray-100 p-3">{message}</p>}
      </div>
    </main>
  );
}
