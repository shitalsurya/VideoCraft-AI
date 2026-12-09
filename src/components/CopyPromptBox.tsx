import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

interface CopyButtonProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md';
  variant?: 'subtle' | 'primary';
  className?: string;
}

export function CopyButton({
  text,
  label = 'Copy',
  size = 'sm',
  variant = 'subtle',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const sizeStyles = size === 'md' ? 'px-4 py-2 text-sm gap-2' : 'px-3 py-1.5 text-xs gap-1.5';
  const variantStyles =
    variant === 'primary'
      ? copied
        ? 'bg-emerald-600 text-white border border-emerald-600'
        : 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-600'
      : copied
      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
      : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700';

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${sizeStyles} ${variantStyles} ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied!' : label}</span>
    </button>
  );
}

interface CopyPromptBoxProps {
  label: string;
  helperText?: string;
  content: string;
  mono?: boolean;
}

export function CopyPromptBox({ label, helperText, content, mono = false }: CopyPromptBoxProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-4">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">{label}</div>
          {helperText && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{helperText}</p>
          )}
        </div>
        <CopyButton text={content} />
      </div>
      <p
        className={`text-sm leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-wrap break-words ${
          mono ? 'font-mono text-[13px]' : ''
        }`}
      >
        {content}
      </p>
    </div>
  );
}
