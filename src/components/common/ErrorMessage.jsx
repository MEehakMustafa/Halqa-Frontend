export default function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-sharp border border-edge bg-raise px-4 py-2.5 text-[12.5px] text-soft">
      {message}
    </div>
  );
}
