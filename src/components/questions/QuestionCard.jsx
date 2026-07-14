import { useCallback, useEffect, useState } from "react";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { getTodayQuestion, createQuestion, answerQuestion } from "../../api/questions";
import { apiErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/authStore";

/** YYYY-MM-DD on the user's own calendar — mirrors the backend's user_today. */
function todayInTimezone(tz) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat("en-CA").format(new Date());
  }
}

function CreateQuestionForm({ halaqaId, onCreated, onConflict }) {
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await createQuestion(halaqaId, text.trim());
      onCreated();
    } catch (err) {
      // 409: someone else already created today's question — show it instead
      if (err.response?.status === 409) onConflict();
      else setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-surface p-5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
        Today's question
      </h2>
      <textarea
        rows={2}
        className="input mt-3 resize-none"
        placeholder="Ask your halaqa a yes/no accountability question…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={1000}
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <ErrorMessage message={error} />
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="ml-auto flex min-h-[36px] items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <LoadingSpinner size="sm" />}
          Post question
        </button>
      </div>
    </form>
  );
}

export default function QuestionCard({ halaqa }) {
  const user = useAuthStore((s) => s.user);
  // the creator is the halaqa's admin (joins always get role="member")
  const isAdmin = user != null && halaqa.created_by === user.id;

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null); // true | false | null
  const [reflection, setReflection] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [closedOnServer, setClosedOnServer] = useState(false);

  const load = useCallback(
    async (initFields) => {
      try {
        const d = await getTodayQuestion(halaqa.id);
        setData(d);
        if (initFields && user) {
          const mine = d.answers.find((a) => a.user_id === user.id);
          if (mine) {
            setSelected(mine.answer);
            setReflection(mine.reflection ?? "");
          }
        }
        setError(null);
      } catch (err) {
        setError(apiErrorMessage(err));
      }
    },
    [halaqa.id, user]
  );

  useEffect(() => {
    load(true);
  }, [load]);

  if (error) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5">
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-32 rounded bg-raised" />
          <div className="h-4 w-3/4 rounded bg-raised" />
        </div>
      </div>
    );
  }

  if (!data.question) {
    // no question yet today: admins can create one, everyone else sees nothing
    return isAdmin ? (
      <CreateQuestionForm
        halaqaId={halaqa.id}
        onCreated={() => load(true)}
        onConflict={() => load(true)}
      />
    ) : null;
  }

  const myAnswer = user ? data.answers.find((a) => a.user_id === user.id) : null;
  const isOpen =
    !closedOnServer && data.question.active_date === todayInTimezone(user?.timezone);
  const pendingNames = data.pending_members.map((m) => m.name);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSubmitError(null);
    try {
      // both fields are always sent exactly as shown in the form, so an
      // untouched (pre-filled) reflection is preserved, never cleared
      await answerQuestion(data.question.id, {
        answer: selected,
        reflection: reflection.trim() || null,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      await load(false); // refresh counts/pending; keep the form fields as-is
    } catch (err) {
      if (err.response?.status === 403) setClosedOnServer(true);
      else setSubmitError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
        Today's question
      </h2>
      <p className="mt-2 text-[15px] font-medium">{data.question.text}</p>

      {isOpen ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="flex gap-2">
            {[
              { value: true, label: "Yes" },
              { value: false, label: "No" },
            ].map(({ value, label }) => (
              <button
                key={label}
                type="button"
                onClick={() => setSelected(value)}
                aria-pressed={selected === value}
                className={`min-h-[40px] flex-1 rounded-full border text-sm font-semibold transition ${
                  selected === value
                    ? "border-primary bg-primary text-background"
                    : "border-border text-text-secondary hover:bg-raised hover:text-text-primary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            className="input resize-none"
            placeholder="Add a reflection (optional)…"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            maxLength={2000}
          />
          <ErrorMessage message={submitError} />
          <button
            type="submit"
            disabled={saving || selected === null}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-background transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving && <LoadingSpinner size="sm" />}
            {saved ? "✓ Saved" : myAnswer ? "Update answer" : "Submit answer"}
          </button>
        </form>
      ) : (
        <div className="mt-4 rounded-xl bg-raised px-4 py-3 text-sm text-text-secondary">
          {myAnswer ? (
            <>
              This question is closed. You answered{" "}
              <span className="font-semibold text-text-primary">
                {myAnswer.answer ? "Yes" : "No"}
              </span>
              {myAnswer.reflection ? <> — "{myAnswer.reflection}"</> : null}.
            </>
          ) : (
            "This question is closed and can no longer be answered."
          )}
        </div>
      )}

      {/* the nudge */}
      <div className="mt-4 rounded-xl bg-raised px-4 py-3 text-sm">
        <p className="font-medium">
          {data.answered_count}/{data.total_members} answered
        </p>
        {pendingNames.length > 0 && (
          <p className="mt-1 text-text-secondary">Waiting on: {pendingNames.join(", ")}</p>
        )}
      </div>
    </section>
  );
}
