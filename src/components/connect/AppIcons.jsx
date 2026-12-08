export function GitHubAppIcon({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function LinkedInAppIcon({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export function MailAppIcon({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
    </svg>
  );
}

export function ArcadeAppIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <mask id="byt-arcade-pad-mask">
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="M7.75 9.15v3.7M5.9 11h3.7"
            stroke="black"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="15.3" cy="9.9" r="1.15" fill="black" />
          <circle cx="17.5" cy="11.9" r="1.15" fill="black" />
        </mask>
      </defs>
      <path
        d="M6.8 6.5h10.4a4.6 4.6 0 0 1 4.53 3.79l.56 3.22a3.3 3.3 0 0 1-5.6 2.86l-1.42-1.42a1.6 1.6 0 0 0-1.13-.47H9.86a1.6 1.6 0 0 0-1.13.47l-1.42 1.42a3.3 3.3 0 0 1-5.6-2.86l.56-3.22A4.6 4.6 0 0 1 6.8 6.5Z"
        fill="currentColor"
        mask="url(#byt-arcade-pad-mask)"
      />
      <circle cx="17.5" cy="11.9" r="1.05" fill="#D95B35" />
    </svg>
  );
}

export function NotesDocIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 2h5.5L13 5.5V14H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" />
      <path d="M9.5 2v3.5H13" />
      <path d="M5.5 8.5h5" />
      <path d="M5.5 11h3.5" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.5 8H3.5M7 4.5 3.5 8 7 11.5" />
    </svg>
  );
}

export function CellularSignalIcon({ className = 'w-3.5 h-2.5' }) {
  return (
    <svg
      viewBox="0 0 16 11"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="0.5" y="7.5" width="2.5" height="3" rx="0.7" />
      <rect x="4.3" y="5.5" width="2.5" height="5" rx="0.7" />
      <rect x="8.1" y="3.2" width="2.5" height="7.3" rx="0.7" />
      <rect x="11.9" y="0.8" width="2.5" height="9.7" rx="0.7" />
    </svg>
  );
}

export function WifiSignalIcon({ className = 'w-3 h-2.5' }) {
  return (
    <svg
      viewBox="0 0 15 11"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M1.4 3.4a8.8 8.8 0 0 1 12.2 0" />
      <path d="M3.8 6a5.4 5.4 0 0 1 7.4 0" />
      <circle cx="7.5" cy="9.2" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BatteryStatusIcon({ className = 'w-5 h-2.5' }) {
  return (
    <svg
      viewBox="0 0 22 11"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="0.75"
        y="0.75"
        width="18"
        height="9.5"
        rx="2.3"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <rect x="2.4" y="2.4" width="14.7" height="6.2" rx="1.1" fill="currentColor" />
      <path
        d="M20 3.7v3.6a1.4 1.4 0 0 0 0-3.6Z"
        fill="currentColor"
      />
    </svg>
  );
}
