//src/components/auth/AuthInput.tsx
type AuthInputProps = {
  type?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

export default function AuthInput({
  type = "text",
  placeholder,
  value,
  onChange,
}: AuthInputProps) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
    />
  );
}
