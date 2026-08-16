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

const MAX_POLL_OPTIONS = 8;

function CreateQuestionForm({ halaqaId, onCreated, onConflict }) {
  const [text, setText] = useState("");
  const [isPoll, setIsPoll] = useState(false);
  const [options, setOptions] = useState(["", ""]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const cleanedOptions = options.map((o) => o.trim()).filter(Boolean);
  const canSubmit =
    text.trim() && (!isPoll || cleanedOptions.length >= 2);

  function setOption(i, value) {
    setOptions((os) => os.map((o, idx) => (idx === i ? value : o)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await createQuestion(halaqaId, text.trim(), isPoll ? cleanedOptions : undefined);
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
    <form onSubmit={handleSubmit} className="panel p-[18px]">
      <h2 className="text-[10px] uppercase tracking-label text-mute">
        Today's question
      </h2>
      <textarea
        rows={2}
        className="field mt-3 resize-none"
        placeholder={
          isPoll
            ? "Ask your halaqa to pick one…"
            : "Ask your halaqa a yes/no accountability question…"
        }
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={1000}
      />

      <label className="mt-3 flex items-center gap-2 text-[12.5px] text-soft">
        <input
          type="checkbox"
          checked={isPoll}
          onChange={(e) => setIsPoll(e.target.checked)}
          className="h-4 w-4 rounded-sm border-edge"
        />
        Make this a poll (members pick one option instead of yes/no)
      </label>

      {isPoll && (
        <div className="mt-2 space-y-2">
          {options.map((opt, i) => (
            <input
              key={i}
              type="text"
              className="field"
              placeholder={`Option ${i + 1}`}
              value={opt}
              maxLength={100}
              onChange={(e) => setOption(i, e.target.value)}
            />
          ))}
          {options.length < MAX_POLL_OPTIONS && (
            <button
              type="button"
              onClick={() => setOptions((os) => [...os, ""])}
              className="text-[12.5px] text-ink underline underline-offset-2 hover:text-soft"
            >
              + Add option
            </button>
          )}
        </div>
      )}

      <div className="mt-2 flex items-center justify-between gap-3">
        <ErrorMessage message={error} />
        <button
          type="submit"
          disabled={loading || !canSubmit}
          className="ml-auto flex min-h-[36px] items-center gap-2 rounded border border-ink px-5 text-[13px] font-semibold text-ink transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <LoadingSpinner size="sm" />}
          Post question
        </button>
      </div>
    </form>
  );
}

function PollResults({ options, counts, myChoice }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <div className="mt-4 space-y-2">
      {options.map((opt) => {
        const count = counts[opt] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const mine = myChoice === opt;
        return (
          <div key={opt}>
            <div className="flex items-center justify-between text-[12.5px]">
              <span className={mine ? "font-semibold text-ink" : "text-soft"}>
                {opt}
                {mine && " · your vote"}
              </span>
              <span className="text-mute">
                {count} {count === 1 ? "vote" : "votes"}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-sm bg-edge">
              <div
                className={`h-full transition-all ${mine ? "bg-ink" : "bg-mute"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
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
  const [selectedOption, setSelectedOption] = useState(null);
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
            setSelectedOption(mine.selected_option);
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
      <div className="panel p-[18px]">
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="panel p-[18px]">
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-32 bg-ground" />
          <div className="h-4 w-3/4 bg-ground" />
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
  const isPoll = Boolean(data.question.options?.length);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSubmitError(null);
    try {
      // both fields are always sent exactly as shown in the form, so an
      // untouched (pre-filled) reflection is preserved, never cleared
      await answerQuestion(
        data.question.id,
        isPoll
          ? { selected_option: selectedOption }
          : { answer: selected, reflection: reflection.trim() || null }
      );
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
    <section className="panel p-[18px]">
      <h2 className="text-[10px] uppercase tracking-label text-mute">
        Today's question
      </h2>
      <p className="mt-2 font-serif text-[15px] text-ink">{data.question.text}</p>

      {isOpen ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {isPoll ? (
            <div className="flex flex-col gap-2">
              {data.question.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedOption(opt)}
                  aria-pressed={selectedOption === opt}
                  className={`min-h-[40px] rounded border px-4 text-left text-[13px] transition-colors ${
                    selectedOption === opt
                      ? "border-ink font-semibold text-ink"
                      : "border-edge text-mute hover:text-ink"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <>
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
                    className={`min-h-[40px] flex-1 rounded border text-[13px] transition-colors ${
                      selected === value
                        ? "border-ink font-semibold text-ink"
                        : "border-edge text-mute hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                className="field resize-none"
                placeholder="Add a reflection (optional)…"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                maxLength={2000}
              />
            </>
          )}
          <ErrorMessage message={submitError} />
          <button
            type="submit"
            disabled={saving || (isPoll ? selectedOption === null : selected === null)}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded border border-ink text-[13px] font-semibold text-ink transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving && <LoadingSpinner size="sm" />}
            {saved ? "Saved" : myAnswer ? (isPoll ? "Change vote" : "Update answer") : (isPoll ? "Vote" : "Submit answer")}
          </button>
          {isPoll && myAnswer && (
            <PollResults
              options={data.question.options}
              counts={data.question.option_counts}
              myChoice={selectedOption}
            />
          )}
        </form>
      ) : (
        <div className="mt-4 rounded-sharp border border-hair bg-ground px-4 py-3 text-[12.5px] text-soft">
          {myAnswer ? (
            isPoll ? (
              <>
                This question is closed. You voted{" "}
                <span className="font-semibold text-ink">
                  {myAnswer.selected_option}
                </span>
                .
              </>
            ) : (
              <>
                This question is closed. You answered{" "}
                <span className="font-semibold text-ink">
                  {myAnswer.answer ? "Yes" : "No"}
                </span>
                {myAnswer.reflection ? <> — "{myAnswer.reflection}"</> : null}.
              </>
            )
          ) : (
            "This question is closed and can no longer be answered."
          )}
          {isPoll && (
            <PollResults
              options={data.question.options}
              counts={data.question.option_counts}
              myChoice={myAnswer?.selected_option ?? null}
            />
          )}
        </div>
      )}

      {/* the nudge */}
      <div className="mt-4 rounded-sharp border border-hair bg-ground px-4 py-3 text-[12.5px]">
        <p className="text-ink">
          {data.answered_count}/{data.total_members} answered
        </p>
        {pendingNames.length > 0 && (
          <p className="mt-1 text-mute">Waiting on: {pendingNames.join(", ")}</p>
        )}
      </div>
    </section>
  );
}
