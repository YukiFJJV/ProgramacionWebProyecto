interface ParticipantAvatarProps {
  name: string;
  sizeClassName?: string;
}

export function ParticipantAvatar({
  name,
  sizeClassName = 'h-24 w-24 text-2xl',
}: ParticipantAvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase() ?? '')
    .join('');

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-primary-fixed font-semibold text-on-primary-fixed ${sizeClassName}`}
    >
      {initials || '?'}
    </span>
  );
}
