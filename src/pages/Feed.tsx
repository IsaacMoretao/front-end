import { useState } from "react";

import {
  CalendarBlank,
  CheckCircle,
  Clock,
  FileText,
  UploadSimple,
  WarningCircle,
  Spinner,
  XCircle,
} from "phosphor-react";

import { useTheme } from "../Context/ThemeContext";
import { useAuth } from "../Context/AuthProvider";
import { ModalResponse } from "../components/ModalResponse";
import { useGetTopics } from "../http/types/useGetTopics";
import { useGetMySubmissions } from "../http/types/useGetMySubmissions";
import { useSubmitDocument } from "../http/types/useSubmitDocument";
import { useCancelSubmission } from "../http/types/useCancelSubmission";

export function Feed() {
  const { darkMode } = useTheme();
  const { state } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState<{
    status: "success" | "error" | "info" | "warning";
    message: string;
  }>({
    status: "success",
    message: "",
  });

  const userId = Number(state.userId);

  const [selectedFiles, setSelectedFiles] = useState<
    Record<number, File | null>
  >({});

  const {
    data: topics = [],
    isLoading: loadingTopics,
    isError: errorTopics,
  } = useGetTopics();

  const {
    data: submissions = [],
    isLoading: loadingSubmissions,
    isError: errorSubmissions,
    refetch: refetchSubmissions,
  } = useGetMySubmissions({ userId });

  const submitDocument = useSubmitDocument();
  const cancelSubmission = useCancelSubmission();

  const isLoading = loadingTopics || loadingSubmissions;
  const isDark = darkMode;

  const containerClass = isDark
    ? "bg-gray-900 text-gray-100"
    : "bg-gray-100 text-gray-800";

  const cardClass = isDark
    ? "bg-gray-800 border-gray-700"
    : "bg-white border-gray-200";

  const mutedTextClass = isDark ? "text-gray-400" : "text-gray-500";

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("pt-BR");
  }

  function getSubmission(topicId: number) {
    return submissions.find((submission) => submission.topicId === topicId);
  }

  async function handleCancelSubmission(topicId: number) {
    const confirmed = window.confirm(
      "Tem certeza que deseja cancelar o envio deste documento?",
    );

    if (!confirmed) return;

    try {
      await cancelSubmission.mutateAsync({
        userId,
        topicId,
      });

      // Remove o arquivo selecionado daquele tópico
      setSelectedFiles((prev) => {
        const updated = { ...prev };
        delete updated[topicId];
        return updated;
      });

      // Atualiza os dados das entregas
      await refetchSubmissions();
      setModalData({
        status: "info",
        message: `Envio cancelado com sucesso!`,
      });

      setModalOpen(true);
    } catch (error) {
      setModalData({
        status: "error",
        message: `Não foi possível cancelar o envio.`,
      });

      setModalOpen(true);
    }
  }

  function handleFileChange(topicId: number, file: File | undefined) {
    setSelectedFiles((previous) => ({
      ...previous,
      [topicId]: file ?? null,
    }));
  }

  async function handleSubmit(topicId: number) {
    const file = selectedFiles[topicId];

    if (!file) return;

    if (!userId || Number.isNaN(userId)) {
      setModalData({
        status: "error",
        message: `Não foi possível identificar seu usuário.`,
      });

      setModalOpen(true);

      return;
    }

    try {
      await submitDocument.mutateAsync({
        userId,
        topicId,
        file,
      });

      setSelectedFiles((previous) => ({
        ...previous,
        [topicId]: null,
      }));

      setModalData({
        status: "success",
        message: `Documento enviado com sucesso!`,
      });

      setModalOpen(true);
    } catch (error) {
      setModalData({
        status: "error",
        message: `Erro ao enviar documento: ${error}`,
      });

      setModalOpen(true);

    }
  }

  const deliveredCount = topics.filter((topic) =>
    getSubmission(topic.id),
  ).length;

  const pendingCount = topics.length - deliveredCount;

  return (
    <>
      <ModalResponse
        open={modalOpen}
        status={modalData.status}
        response={modalData.message}
        onClose={() => setModalOpen(false)}
      />
      <main
        className={`min-h-screen w-full lg:ml-16 lg:w-[calc(100%-4rem)] px-3 py-5 sm:px-5 sm:py-7 md:px-8 md:py-8 ${containerClass}`}
      >
        <div className="mx-auto w-full max-w-6xl space-y-6 sm:space-y-8">
          {/* Cabeçalho */}
          <header>
            <h1 className="text-2xl font-bold sm:text-3xl">Meu Feed</h1>

            <p
              className={`mt-2 text-sm leading-relaxed sm:text-base ${mutedTextClass}`}
            >
              Acompanhe os documentos solicitados e realize suas entregas.
            </p>
          </header>

          {/* Resumo */}
          <section className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3 sm:gap-4">
            {/* Total */}
            <div className={`rounded-xl border p-4 sm:p-5 ${cardClass}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-xs sm:text-sm ${mutedTextClass}`}>
                    Total de documentos
                  </p>

                  <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                    {topics.length}
                  </h2>
                </div>

                <div className="shrink-0 rounded-lg bg-blue-100 p-2.5 text-blue-600 sm:p-3">
                  <FileText size={23} />
                </div>
              </div>
            </div>

            {/* Entregues */}
            <div className={`rounded-xl border p-4 sm:p-5 ${cardClass}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-xs sm:text-sm ${mutedTextClass}`}>
                    Entregues
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-green-500 sm:text-3xl">
                    {deliveredCount}
                  </h2>
                </div>

                <div className="shrink-0 rounded-lg bg-green-100 p-2.5 text-green-600 sm:p-3">
                  <CheckCircle size={23} />
                </div>
              </div>
            </div>

            {/* Pendentes */}
            <div className={`rounded-xl border p-4 sm:p-5 ${cardClass}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-xs sm:text-sm ${mutedTextClass}`}>
                    Pendentes
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-orange-500 sm:text-3xl">
                    {pendingCount}
                  </h2>
                </div>

                <div className="shrink-0 rounded-lg bg-orange-100 p-2.5 text-orange-600 sm:p-3">
                  <Clock size={23} />
                </div>
              </div>
            </div>
          </section>

          {/* Lista de documentos */}
          <section className="min-w-0">
            <div className="mb-4 sm:mb-5">
              <h2 className="text-lg font-semibold sm:text-xl">
                Documentos solicitados
              </h2>

              <p className={`mt-1 text-sm ${mutedTextClass}`}>
                Confira as solicitações e envie seus arquivos.
              </p>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Spinner size={36} className="animate-spin text-blue-500" />

                <p className={`mt-3 text-sm ${mutedTextClass}`}>
                  Carregando documentos...
                </p>
              </div>
            ) : errorTopics || errorSubmissions ? (
              <div
                className={`rounded-xl border p-6 text-center sm:p-8 ${cardClass}`}
              >
                <WarningCircle size={40} className="mx-auto text-red-500" />

                <p className="mt-3 font-medium">
                  Não foi possível carregar o feed.
                </p>

                <p className={`mt-1 text-sm ${mutedTextClass}`}>
                  Tente atualizar a página.
                </p>
              </div>
            ) : topics.length === 0 ? (
              <div
                className={`rounded-xl border p-6 text-center sm:p-8 ${cardClass}`}
              >
                <FileText size={40} className={`mx-auto ${mutedTextClass}`} />

                <p className="mt-3 font-medium">Nenhum documento solicitado.</p>

                <p className={`mt-1 text-sm ${mutedTextClass}`}>
                  Quando houver novas solicitações, elas aparecerão aqui.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                {topics.map((topic) => {
                  const submission = getSubmission(topic.id);
                  const selectedFile = selectedFiles[topic.id];

                  const delivered = Boolean(submission);

                  return (
                    <article
                      key={topic.id}
                      className={`flex min-w-0 flex-col rounded-xl border p-4 shadow-sm transition hover:shadow-md sm:p-5 ${cardClass}`}
                    >
                      {/* Título e status */}
                      <div className="flex min-w-0 flex-col gap-3 min-[400px]:flex-row min-[400px]:items-start min-[400px]:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="shrink-0 rounded-lg bg-blue-100 p-2.5 text-blue-600 sm:p-3">
                            <FileText size={23} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words font-semibold">
                              {topic.title}
                            </h3>

                            <p className={`mt-1 text-xs ${mutedTextClass}`}>
                              Documento #{topic.id}
                            </p>
                          </div>
                        </div>

                        {delivered ? (
                          <span className="flex w-fit shrink-0 items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                            <CheckCircle size={15} weight="fill" />
                            Entregue
                          </span>
                        ) : (
                          <span className="flex w-fit shrink-0 items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700">
                            <Clock size={15} weight="fill" />
                            Pendente
                          </span>
                        )}
                      </div>

                      {/* Descrição */}
                      <p
                        className={`my-4 break-words text-sm leading-relaxed sm:my-5 ${mutedTextClass}`}
                      >
                        {topic.description}
                      </p>

                      {/* Prazo */}
                      <div
                        className={`mb-4 flex items-start gap-2 rounded-lg p-3 text-sm sm:mb-5 ${
                          isDark
                            ? "bg-gray-700 text-gray-300"
                            : "bg-gray-50 text-gray-600"
                        }`}
                      >
                        <CalendarBlank size={19} className="mt-0.5 shrink-0" />

                        <span className="min-w-0">
                          Prazo para entrega:{" "}
                          <strong>{formatDate(topic.endDate)}</strong>
                        </span>
                      </div>

                      {/* Informações da entrega */}
                      {delivered && submission ? (
                        <div className="mt-auto space-y-3">
                          <div
                            className={`overflow-hidden rounded-xl border ${
                              isDark
                                ? "border-green-900/70 bg-gray-800"
                                : "border-green-200 bg-white"
                            }`}
                          >
                            {/* Cabeçalho */}
                            <div
                              className={`flex items-center gap-3 border-b px-4 py-3 ${
                                isDark
                                  ? "border-green-900/50 bg-green-950/30"
                                  : "border-green-100 bg-green-50"
                              }`}
                            >
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
                                <CheckCircle size={21} weight="fill" />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-green-700 dark:text-green-400">
                                  Documento enviado
                                </p>

                                <p className={`text-xs ${mutedTextClass}`}>
                                  Sua entrega foi registrada com sucesso.
                                </p>
                              </div>
                            </div>

                            {/* Informações */}
                            <div className="p-4">
                              <div className="flex min-w-0 items-center gap-3">
                                <div
                                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                                    isDark
                                      ? "bg-gray-700 text-blue-400"
                                      : "bg-blue-50 text-blue-600"
                                  }`}
                                >
                                  <FileText size={22} weight="duotone" />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="break-all text-sm font-semibold">
                                    {submission.fileName}
                                  </p>

                                  <p
                                    className={`mt-1 text-xs ${mutedTextClass}`}
                                  >
                                    Enviado em{" "}
                                    {new Date(
                                      submission.submittedAt,
                                    ).toLocaleString("pt-BR")}
                                  </p>
                                </div>
                              </div>

                              {/* Ações */}
                              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {/* Visualizar */}
                                <a
                                  href={submission.fileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700 active:scale-[0.98]"
                                >
                                  <FileText size={18} weight="bold" />
                                  Visualizar documento
                                </a>

                                {/* Cancelar envio */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCancelSubmission(topic.id)
                                  }
                                  disabled={cancelSubmission.isPending}
                                  className={`flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
                                    isDark
                                      ? "border-red-900/70 bg-red-950/20 text-red-400 hover:bg-red-950/50"
                                      : "border-red-200 bg-red-50 text-red-600 hover:border-red-300 hover:bg-red-100"
                                  }`}
                                >
                                  {cancelSubmission.isPending ? (
                                    <>
                                      <Spinner
                                        size={18}
                                        className="animate-spin"
                                      />
                                      Cancelando...
                                    </>
                                  ) : (
                                    <>
                                      <XCircle size={18} weight="bold" />
                                      Cancelar envio
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-auto  mb-20 space-y-3">
                          {/* Upload */}
                          <label
                            className={`flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center transition sm:p-5 ${
                              isDark
                                ? "border-gray-600 hover:border-blue-500 hover:bg-gray-700"
                                : "border-gray-300 hover:border-blue-500 hover:bg-blue-50"
                            }`}
                          >
                            <UploadSimple
                              size={28}
                              className="mb-2 shrink-0 text-blue-500"
                            />

                            <span className="max-w-full break-all text-sm font-medium">
                              {selectedFile
                                ? selectedFile.name
                                : "Selecionar documento"}
                            </span>

                            <span className={`mt-2 text-xs ${mutedTextClass}`}>
                              PDF, DOC, DOCX ou imagem
                            </span>

                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={(event) =>
                                handleFileChange(
                                  topic.id,
                                  event.target.files?.[0],
                                )
                              }
                            />
                          </label>

                          {/* Botão de envio */}
                          <button
                            type="button"
                            onClick={() => handleSubmit(topic.id)}
                            disabled={!selectedFile || submitDocument.isPending}
                            className="flex min-h-12  w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {submitDocument.isPending ? (
                              <>
                                <Spinner size={18} className="animate-spin" />
                                Enviando...
                              </>
                            ) : (
                              <>
                                <UploadSimple size={18} />
                                Enviar documento
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
