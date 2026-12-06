import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
})

export const HomeIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M3 10.6 12 3.4l9 7.2V20a1 1 0 0 1-1 1h-5v-6.4H9V21H4a1 1 0 0 1-1-1z" />
  </svg>
)

export const SearchIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 5 5" />
  </svg>
)

export const CameraIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M4.4 7.6h2.9l1.4-2.2h6.6l1.4 2.2h2.9a1.6 1.6 0 0 1 1.6 1.6v8.6a1.6 1.6 0 0 1-1.6 1.6H4.4a1.6 1.6 0 0 1-1.6-1.6V9.2a1.6 1.6 0 0 1 1.6-1.6z" />
    <circle cx="12" cy="13" r="3.3" />
  </svg>
)

export const CloseIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
)

export const MicIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <rect x="9" y="2.5" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
    <path d="M12 17.5V21" />
  </svg>
)

export const LibraryIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 4v16M8.6 4v16M13.4 4.6l3.8 14.6" />
    <path d="M19.4 6.2 22 5" />
  </svg>
)

export const SettingsIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

export const PlayIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest} fill="currentColor" stroke="none">
    <path d="M7.5 4.6c0-.8.9-1.3 1.6-.9l10.2 6.5c.7.4.7 1.5 0 1.9L9.1 19.8c-.7.4-1.6-.1-1.6-.9z" />
  </svg>
)

export const PauseIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest} fill="currentColor" stroke="none">
    <rect x="6" y="4" width="3.8" height="16" rx="1.2" />
    <rect x="14.2" y="4" width="3.8" height="16" rx="1.2" />
  </svg>
)

export const PrevIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest} fill="currentColor" stroke="none">
    <rect x="4" y="5" width="2.6" height="14" rx="1.2" />
    <path d="M20 6.2v11.6c0 .8-.9 1.3-1.6.9l-8.6-5.8a1.1 1.1 0 0 1 0-1.8l8.6-5.8c.7-.4 1.6.1 1.6.9z" />
  </svg>
)

export const NextIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest} fill="currentColor" stroke="none">
    <rect x="17.4" y="5" width="2.6" height="14" rx="1.2" />
    <path d="M4 6.2v11.6c0 .8.9 1.3 1.6.9l8.6-5.8a1.1 1.1 0 0 0 0-1.8L5.6 5.3C4.9 4.9 4 5.4 4 6.2z" />
  </svg>
)

export const ShuffleIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M3 6h3.4c1.2 0 2.3.6 3 1.6l5.2 8c.7 1 1.8 1.6 3 1.6H21" />
    <path d="M3 18h3.4c1.2 0 2.3-.6 3-1.6l1.2-1.9" />
    <path d="M13.6 9.4 14.6 8c.7-1 1.8-1.6 3-1.6H21" />
    <path d="m18 3.8 3 2.4-3 2.4M18 14.8l3 2.4-3 2.4" />
  </svg>
)

export const RepeatIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest} viewBox="0 0 16 16" fill="currentColor" stroke="none">
    <path d="M0 4.75A3.75 3.75 0 0 1 3.75 1h8.5A3.75 3.75 0 0 1 16 4.75v5a3.75 3.75 0 0 1-3.75 3.75H9.81l1.018 1.018a.75.75 0 1 1-1.06 1.06L6.939 12.75l2.829-2.828a.75.75 0 1 1 1.06 1.06L9.811 12h2.439a2.25 2.25 0 0 0 2.25-2.25v-5a2.25 2.25 0 0 0-2.25-2.25h-8.5A2.25 2.25 0 0 0 1.5 4.75v5A2.25 2.25 0 0 0 3.75 12H5v1.5H3.75A3.75 3.75 0 0 1 0 9.75z" />
  </svg>
)

export const RepeatOneIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest} viewBox="0 0 16 16" fill="currentColor" stroke="none">
    <path d="M0 4.75A3.75 3.75 0 0 1 3.75 1h8.5A3.75 3.75 0 0 1 16 4.75v5a3.75 3.75 0 0 1-3.75 3.75H9.81l1.018 1.018a.75.75 0 1 1-1.06 1.06L6.939 12.75l2.829-2.828a.75.75 0 1 1 1.06 1.06L9.811 12h2.439a2.25 2.25 0 0 0 2.25-2.25v-5a2.25 2.25 0 0 0-2.25-2.25h-8.5A2.25 2.25 0 0 0 1.5 4.75v5A2.25 2.25 0 0 0 3.75 12H5v1.5H3.75A3.75 3.75 0 0 1 0 9.75z" />
    <circle cx="8" cy="8" r="1.2" fill="currentColor" />
  </svg>
)

export const HeartIcon = ({ size = 24, filled = false, ...rest }: IconProps & { filled?: boolean }) => (
  <svg {...base(size)} {...rest} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20.5s-7.6-4.6-9.4-9A5.3 5.3 0 0 1 12 6.5a5.3 5.3 0 0 1 9.4 5c-1.8 4.4-9.4 9-9.4 9z" />
  </svg>
)

export const PlusIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M12 4.5v15M4.5 12h15" />
  </svg>
)

export const TrashIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M4.5 7h15M9.5 7V4.8h5V7" />
    <path d="M6.6 7l.8 12a1.7 1.7 0 0 0 1.7 1.6h5.8a1.7 1.7 0 0 0 1.7-1.6l.8-12" />
    <path d="M10.4 11v5.6M13.6 11v5.6" />
  </svg>
)

/** Três pontos na vertical (⋮): é o menu de opções das linhas da biblioteca. */
export const MoreIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest} fill="currentColor" stroke="none">
    <circle cx="12" cy="5" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="12" cy="19" r="1.8" />
  </svg>
)

export const RefreshIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M4.3 10.2a8 8 0 0 1 13.4-3.6" />
    <path d="M19.7 13.8a8 8 0 0 1-13.4 3.6" />
    <path d="M18.4 3.2v4.2h-4.2" />
    <path d="M5.6 20.8v-4.2h4.2" />
  </svg>
)

export const ClockIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M12 7.4V12l3.2 2" />
  </svg>
)

export const ArrowLeftIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M14.5 5 7.5 12l7 7" />
  </svg>
)

export const ArrowUpIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="m5 14.5 7-7 7 7" />
  </svg>
)

export const ArrowRightIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="m9.5 5 7 7-7 7" />
  </svg>
)

export const ChevronDownIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="m5 9 7 7 7-7" />
  </svg>
)

export const ChevronRightIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />
  </svg>
)

export const ShieldIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path
      d="M12 2.8 4.9 5.5v5.6c0 4.6 3 8.3 7.1 10.3 4.1-2 7.1-5.7 7.1-10.3V5.5z"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <path d="m8.8 11.7 2.3 2.3 4.3-4.5" />
  </svg>
)

export const EyeIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M2.8 12S6.4 6.2 12 6.2 21.2 12 21.2 12 17.6 17.8 12 17.8 2.8 12 2.8 12z" />
    <circle cx="12" cy="12" r="2.8" />
  </svg>
)

export const PaletteIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M12 3.4a8.6 8.6 0 1 0 0 17.2c1.5 0 2.2-.9 2.2-2 0-1.3-1-1.6-1-2.8 0-1 .8-1.7 1.9-1.7h1.6a3.9 3.9 0 0 0 3.9-3.9c0-3.7-3.9-6.8-8.6-6.8z" />
    <circle cx="8.2" cy="9.4" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12.2" cy="7.2" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="7.4" cy="13.8" r="1.2" fill="currentColor" stroke="none" />
  </svg>
)

export const InfoIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.12" />
    <path d="M12 11.3v5.3" />
    <circle cx="12" cy="7.9" r="1.05" fill="currentColor" stroke="none" />
  </svg>
)

export const VolumeIcon = ({ size = 24, level = 2, ...rest }: IconProps & { level?: 0 | 1 | 2 }) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 9.5h3.2L12 5.4v13.2L7.2 14.5H4z" fill="currentColor" stroke="none" />
    {level === 0 ? (
      <path d="m16 9.5 4.5 5M20.5 9.5 16 14.5" />
    ) : (
      <>
        <path d="M15.4 8.6a4.8 4.8 0 0 1 0 6.8" />
        {level === 2 && <path d="M18 6a8.2 8.2 0 0 1 0 12" />}
      </>
    )}
  </svg>
)

export const QueueIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 6.5h11M4 12h11M4 17.5h7" />
    <path d="M18.5 8v8.2a2.4 2.4 0 1 1-2-2.4" />
  </svg>
)

export const LyricsIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M5 4.5h9.5L19 9v10.5H5z" />
    <path d="M8 9.5h4M8 13h7M8 16.5h5" />
  </svg>
)

export const ShareIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <circle cx="17.5" cy="6" r="2.5" />
    <circle cx="6.5" cy="12" r="2.5" />
    <circle cx="17.5" cy="18" r="2.5" />
    <path d="M8.8 10.8 15.2 7.2M8.8 13.2l6.4 3.6" />
  </svg>
)

export const TimerIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <circle cx="12" cy="13.5" r="7" />
    <path d="M12 10v3.8l2.4 1.6" />
    <path d="M9.5 3.5h5" />
  </svg>
)

export const MusicNoteIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M9 17.5V5.2l10-2v11.6" />
    <circle cx="6.6" cy="17.8" r="2.4" />
    <circle cx="16.6" cy="14.8" r="2.4" />
  </svg>
)

export const SparkleIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path
      d="M10.4 2.9c.7 4.5 2.1 5.9 6.6 6.6-4.5.7-5.9 2.1-6.6 6.6-.7-4.5-2.1-5.9-6.6-6.6 4.5-.7 5.9-2.1 6.6-6.6z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path
      d="M18.3 14.4c.32 2.1.95 2.73 3.05 3.05-2.1.32-2.73.95-3.05 3.05-.32-2.1-.95-2.73-3.05-3.05 2.1-.32 2.73-.95 3.05-3.05z"
      fill="currentColor"
      fillOpacity="0.5"
    />
  </svg>
)

export const CheckIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="m5 12.5 4.5 4.5L19 7" />
  </svg>
)

export const DownloadIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <path d="M12 4v10.4M7.5 10.6 12 15l4.5-4.4" />
    <path d="M4.5 18.5h15" />
  </svg>
)

export const UserIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <circle cx="12" cy="8.3" r="3.8" fill="currentColor" fillOpacity="0.14" />
    <path d="M4.6 20.3c.5-3.5 3.6-5.7 7.4-5.7s6.9 2.2 7.4 5.7" />
  </svg>
)

export const RadioIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <circle cx="12" cy="12" r="2.4" />
    <path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 16.2a6 6 0 0 0 0-8.4" />
    <path d="M4.9 4.9a10 10 0 0 0 0 14.2M19.1 19.1a10 10 0 0 0 0-14.2" />
  </svg>
)

export const VideoIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg {...base(size)} {...rest}>
    <rect x="2.7" y="4.7" width="18.6" height="14.6" rx="4.4" fill="currentColor" fillOpacity="0.12" />
    <path
      d="M10.3 9c0-.55.58-.9 1.07-.62l4.55 2.62c.48.27.48.97 0 1.25L11.37 15c-.49.28-1.07-.07-1.07-.62z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
)

export const LogoMark = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <circle cx="16" cy="16" r="16" fill="currentColor" />
    <g fill="#000">
      <rect x="9" y="12" width="2.4" height="8" rx="1.2" />
      <rect x="14.8" y="8" width="2.4" height="16" rx="1.2" />
      <rect x="20.6" y="14" width="2.4" height="5" rx="1.2" />
    </g>
  </svg>
)
