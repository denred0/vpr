/** Иконки одного набора: тёмный контур и горчичная заливка. Размер задаёт тот, кто вставляет. */
export function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <g fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">{children}</g>
    </svg>
  );
}

export function DoorIcon() {
  return (
    <Icon>
      <path d="M13 4h14v24H13z" fill="var(--mustard)" />
      <path d="M22.5 16v1" />
      <path d="M17 16H3M8 10.5 2.5 16 8 21.5" stroke="#fff" strokeWidth="6.5" />
      <path d="M17 16H3M8 10.5 2.5 16 8 21.5" />
    </Icon>
  );
}

export function StopwatchIcon() {
  return (
    <Icon>
      <path d="M13 3h6M16 3v5M25 8l2 2" />
      <circle cx="16" cy="18.5" r="10.5" fill="#fff" />
      <path d="M16 18.5V8A10.5 10.5 0 0 1 26.5 18.5z" fill="var(--mustard)" />
    </Icon>
  );
}

export function PencilIcon() {
  return (
    <Icon>
      <path d="M5 27l2-8L21.5 4.5l6 6L13 25z" fill="var(--mustard)" />
      <path d="M7 19l6 6M17.5 8.5l6 6" />
    </Icon>
  );
}

export function ClockIcon() {
  return (
    <Icon>
      <circle cx="16" cy="16" r="12" fill="#fff" />
      <path d="M16 9v7l5 3" />
    </Icon>
  );
}

export function CalendarIcon() {
  return (
    <Icon>
      <path d="M4 7h24v20H4z" fill="#fff" />
      <path d="M4 7h24v6H4z" fill="var(--mustard)" />
      <path d="M10 3.5V9M22 3.5V9" />
    </Icon>
  );
}

export function SheetIcon() {
  return (
    <Icon>
      <path d="M6 3.5h13l7 7v18H6z" fill="#fff" />
      <path d="M19 3.5v7h7M11 17h10M11 22.5h7" />
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon>
      <path d="M5 17.5 12.5 25 27 7" stroke="var(--green)" strokeWidth="5" />
    </Icon>
  );
}

/** Круг от руки, как красным карандашом в тетради. */
export function PencilRing({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path pathLength="1" d="M62 9C34 2 8 22 8 52c0 26 20 41 44 40 26-1 42-20 40-44C90 24 70 8 44 13" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <Icon>
      <path d="M9 5.5v21L26.5 16z" fill="var(--mustard)" />
    </Icon>
  );
}

export function PauseIcon() {
  return (
    <Icon>
      <path d="M8 6h5v20H8zM19 6h5v20h-5z" fill="var(--mustard)" />
    </Icon>
  );
}

export function SignIcon({ plus = false }: { plus?: boolean }) {
  return (
    <Icon>
      <path d={plus ? "M16 6v20M6 16h20" : "M6 16h20"} strokeWidth="3.5" />
    </Icon>
  );
}

export function ArrowIcon({ back = false }: { back?: boolean }) {
  return (
    <Icon>
      <path d={back ? "M20 6 10 16l10 10" : "M12 6l10 10-10 10"} strokeWidth="3.5" />
    </Icon>
  );
}
