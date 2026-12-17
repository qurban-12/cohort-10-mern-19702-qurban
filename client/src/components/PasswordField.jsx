import { Eye, EyeOff } from 'lucide-react';

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete = 'new-password',
  placeholder,
  error,
  isVisible,
  onToggleVisibility,
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  labelAction,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[#1E293B]"
        >
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          id={id}
          type={isVisible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border rounded-lg text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
            error
              ? 'border-[#EF4444] focus:ring-red-100'
              : 'border-slate-200 focus:border-[#6366F1] focus:ring-[#6366F1]/15'
          }`}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={isVisible ? hideLabel : showLabel}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#64748B] hover:text-[#1E293B] rounded-md transition-colors cursor-pointer"
        >
          {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-[#EF4444]">{error}</p>}
    </div>
  );
}