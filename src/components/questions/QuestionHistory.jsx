import { useCallback, useEffect, useState } from "react";
import Avatar from "../common/Avatar";
import EmptyState from "../common/EmptyState";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { SkeletonList } from "../common/Skeleton";
import { getQuestionHistory } from "../../api/questions";
import { apiErrorMessage } from "../../api/client";

const PAGE_SIZE = 10;

function formatActiveDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function AnswerRow({ answer, isPoll }) {
  return (
    <div className="flex gap-3">
      <Avatar name={answer.user_name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-soft">
          <span className="font-serif text-ink">{answer.user_name}</span>{" "}
          {isPoll ? (
            <span className="text-ink">{answer.selected_option}</span>
          ) : (
            <span className={answer.answer ? "text-ink" : "text-mute"}>
              {answer.answer ? "Yes" : "No"}
            </span>
          )}
          {answer.edited_at && <span className="text-[11px] text-mute"> · edited</span>}
        </p>
        {answer.reflection && (
          <p className="mt-0.5 whitespace-pre-wrap break-words text-[12.5px] text-mute">
            {answer.reflection}
          </p>
        )}
      </div>
    </div>
  );
}

function OptionCounts({ options, counts }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <div className="mb-3 space-y-1.5">
      {options.map((opt) => {
        const count = counts[opt] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <div key={opt}>
            <div className="flex items-center justify-between text-[11px] text-soft">
              <span>{opt}</span>
              <span>{count}</span>
            </div>
            <div className="mt-0.5 h-1 overflow-hidden rounded-sm bg-edge">
              <div className="h-full bg-mute" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function QuestionHistory({ halaqa }) {
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState(null);
  const [forbidden, setForbidden] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(
    async (pageNum) => {
      try {
        const data = await getQuestionHistory(halaqa.id, pageNum, PAGE_SIZE);
        setHasMore(data.length === PAGE_SIZE);
        setQuestions((prev) => (pageNum === 1 ? data : [...(prev ?? []), ...data]));
        setPage(pageNum);
        setError(null);
      } catch (err) {
        if (err.response?.status === 403) setForbidden(true);
        else setError(apiErrorMessage(err));
      }
    },
    [halaqa.id]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  if (forbidden) {
    return (
      <EmptyState message="This circle is private. Join it to read the daily questions." />
    );
  }

  return (
    <div className="space-y-4">
      {error && <ErrorMessage message={error} />}
      {!questions && !error && <SkeletonList count={2} lines={3} />}
      {questions?.length === 0 && (
        <EmptyState message="No question asked yet. An admin can put the first one to the circle." />
      )}

      {questions?.map((q) => (
        <section key={q.id} className="panel p-[18px]">
          <p className="text-[11px] text-mute">
            {formatActiveDate(q.active_date)} · asked by {q.creator_name}
          </p>
          <p className="mt-1 font-serif text-[15px] text-ink">{q.text}</p>

          {q.options?.length > 0 && (
            <div className="mt-4">
              <OptionCounts options={q.options} counts={q.option_counts} />
            </div>
          )}

          <div className={q.options?.length > 0 ? "space-y-3" : "mt-4 space-y-3"}>
            {q.answers.length === 0 ? (
              <p className="text-[12.5px] text-mute">No one answered.</p>
            ) : (
              q.answers.map((a) => (
                <AnswerRow key={a.id} answer={a} isPoll={Boolean(q.options?.length)} />
              ))
            )}
          </div>
        </section>
      ))}

      {hasMore && (
        <button
          onClick={async () => {
            setLoadingMore(true);
            await load(page + 1);
            setLoadingMore(false);
          }}
          disabled={loadingMore}
          className="btn-ghost mx-auto flex min-h-[44px] items-center gap-2"
        >
          {loadingMore && <LoadingSpinner size="sm" />}
          Load more
        </button>
      )}
    </div>
  );
}
