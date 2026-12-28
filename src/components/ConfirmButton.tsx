"use client";

interface ConfirmButtonProps {
  message: string;
  className: string;
  label: string;
}

export function ConfirmButton({
  message,
  className,
  label,
}: ConfirmButtonProps) {
  return (
    <button
      className={className}
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
        }
      }}
    >
      {label}
    </button>
  );
}
