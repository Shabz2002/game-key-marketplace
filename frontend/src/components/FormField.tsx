type Props = {
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  autoComplete?: string
  placeholder?: string
  hint?: string
}

export default function FormField({
  label,
  type = 'text',
  value,
  onChange,
  autoComplete,
  placeholder,
  hint,
}: Props) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        className="w-full rounded-lg bg-white px-3 py-2 text-black outline-none focus:ring-2 focus:ring-brand-primary"
      />
      {hint && <span className="mt-1 block text-xs text-brand-muted">{hint}</span>}
    </label>
  )
}