import { Plug } from 'lucide-react'

function AwsLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <text
        x="20"
        y="19"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="11.5"
        fontWeight="800"
        fontFamily="Inter, system-ui, sans-serif"
        letterSpacing="-0.4"
      >
        aws
      </text>
      <path
        d="M8 24.5c5.8 4.2 17.4 4.4 23.6.4"
        fill="none"
        stroke="#FF9900"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M28.6 22.8l3.7 1.3-1.2 3.7"
        fill="none"
        stroke="#FF9900"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AzureLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="azGradA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#114A8B" />
          <stop offset="100%" stopColor="#0078D4" />
        </linearGradient>
        <linearGradient id="azGradB" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3CCBF4" />
          <stop offset="100%" stopColor="#2892DF" />
        </linearGradient>
      </defs>
      <path
        d="M15.6 7.5h8.2l-8.5 25.1c-.3.8-1 1.4-1.9 1.4H7.2c-1 0-1.7-1-1.3-1.9L13.7 8.9c.3-.8 1-1.4 1.9-1.4z"
        fill="url(#azGradA)"
      />
      <path
        d="M25.6 23.4H13.4c-.5 0-.8.6-.4 1l8.2 7.7c.4.4.9.6 1.5.6h7.2l-4.3-9.3z"
        fill="#0078D4"
      />
      <path
        d="M15.6 7.5c-.9 0-1.6.6-1.9 1.4L6 32.1c-.4.9.3 1.9 1.3 1.9h6.4c.7-.1 1.3-.6 1.6-1.3l1.6-4.8 5.6 5.2c.4.3.9.6 1.4.6h6.4l-4.4-9.8h-9.7l7.5-16.4H15.6z"
        fill="url(#azGradB)"
        opacity="0.92"
      />
      <path
        d="M24.5 8.9c-.3-.8-1-1.4-1.9-1.4h-7c.9 0 1.6.6 1.9 1.4l7.8 23.2c.4.9-.3 1.9-1.3 1.9h7.1c1 0 1.7-1 1.3-1.9L24.5 8.9z"
        fill="#0078D4"
      />
    </svg>
  )
}

function GcpLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <path
        d="M24.8 14.3l2.9-2.9.2-1.2A11.3 11.3 0 0 0 8.5 17.1l1 .1 5.8-.9s.3-.5.5-.5a6.2 6.2 0 0 1 9 .5z"
        fill="#EA4335"
      />
      <path
        d="M31.4 17.1a11.4 11.4 0 0 0-3.5-6.9l-3.2 3.2a6.2 6.2 0 0 1 2.3 4.9v.6a3.1 3.1 0 0 1 0 6.2h-6.2l-.6.6v3.7l.6.6h6.2a8.2 8.2 0 0 0 4.4-12.9z"
        fill="#4285F4"
      />
      <path
        d="M14.6 30h6.2v-5h-6.2a3.1 3.1 0 0 1-1.3-.3l-.9.3-3.1 3-.2.9A8.2 8.2 0 0 0 14.6 30z"
        fill="#34A853"
      />
      <path
        d="M14.6 13.7a8.2 8.2 0 0 0-5.5 14.3l3.6-3.6a3.1 3.1 0 1 1 4.1-4.1l3.6-3.6a8.1 8.1 0 0 0-5.8-3z"
        fill="#FBBC05"
      />
    </svg>
  )
}

function SnowflakeLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <g
        fill="none"
        stroke="#29B5E8"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="20" y1="6.5" x2="20" y2="33.5" />
        <line x1="8.3" y1="13.2" x2="31.7" y2="26.8" />
        <line x1="31.7" y1="13.2" x2="8.3" y2="26.8" />
        <path d="M16.8 9.2L20 12.4l3.2-3.2" />
        <path d="M16.8 30.8L20 27.6l3.2 3.2" />
        <path d="M9.6 17.4l4.3-1.1-1.1-4.3" />
        <path d="M27.2 28l-1.1-4.3 4.3-1.1" />
        <path d="M30.4 17.4l-4.3-1.1 1.1-4.3" />
        <path d="M12.8 28l1.1-4.3-4.3-1.1" />
      </g>
      <circle cx="20" cy="20" r="3" fill="#ffffff" stroke="#29B5E8" strokeWidth="2" />
    </svg>
  )
}

function SapLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="sapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00B8FF" />
          <stop offset="100%" stopColor="#0070F2" />
        </linearGradient>
      </defs>
      <path d="M4 11h32L25.5 29H4V11z" fill="url(#sapGrad)" rx="3" />
      <text
        x="17"
        y="23.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10.5"
        fontWeight="800"
        fontStyle="italic"
        fontFamily="Inter, system-ui, sans-serif"
      >
        SAP
      </text>
    </svg>
  )
}

function GitLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <rect
        x="8.5"
        y="8.5"
        width="23"
        height="23"
        rx="4"
        transform="rotate(45 20 20)"
        fill="#F05032"
      />
      <path
        d="M15.8 11.8l8.6 8.6M20 16v8.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="16" r="2.2" fill="#FFFFFF" />
      <circle cx="20" cy="25" r="2.2" fill="#FFFFFF" />
      <circle cx="24.5" cy="20.5" r="2.2" fill="#FFFFFF" />
    </svg>
  )
}

function KubernetesLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <polygon
        points="20,5.5 31.2,11.2 34,23.2 26.2,33 13.8,33 6,23.2 8.8,11.2"
        fill="#326CE5"
      />
      <circle
        cx="20"
        cy="20.5"
        r="6.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.8"
      />
      <circle cx="20" cy="20.5" r="2.2" fill="#FFFFFF" />
      <g stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round">
        <line x1="20" y1="10.5" x2="20" y2="18" />
        <line x1="27.8" y1="14.2" x2="22" y2="18.8" />
        <line x1="29.6" y1="22.8" x2="22.4" y2="21.1" />
        <line x1="24.4" y1="29.5" x2="21.2" y2="22.8" />
        <line x1="15.6" y1="29.5" x2="18.8" y2="22.8" />
        <line x1="10.4" y1="22.8" x2="17.6" y2="21.1" />
        <line x1="12.2" y1="14.2" x2="18" y2="18.8" />
      </g>
    </svg>
  )
}

function VaultLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <polygon points="6.5,8.5 33.5,8.5 20,33.5" fill="#111827" />
      <polygon points="15.5,12 24.5,12 20,21" fill="#FFD814" />
      <g fill="#FFFFFF">
        <circle cx="15" cy="14" r="1.1" />
        <circle cx="25" cy="14" r="1.1" />
        <circle cx="17.5" cy="18.5" r="1.1" />
        <circle cx="22.5" cy="18.5" r="1.1" />
        <circle cx="20" cy="23.5" r="1.1" />
      </g>
    </svg>
  )
}

function CloudflareLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <path
        d="M27.6 26.5H10.7a4.6 4.6 0 0 1-.8-9.1 6.8 6.8 0 0 1 13.1-1.9 4.9 4.9 0 0 1 4.6 3.5 3.8 3.8 0 0 1 0 7.5z"
        fill="#F38020"
      />
      <path
        d="M28.2 19.1a3.8 3.8 0 0 1 5.4 3.5 3.9 3.9 0 0 1-3.9 3.9h-4.1a3.9 3.9 0 0 1 2.6-7.4z"
        fill="#FAAE40"
      />
    </svg>
  )
}

function OktaLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <circle cx="20" cy="20" r="13" fill="#007DC1" />
      <circle cx="20" cy="20" r="6" fill="#FFFFFF" />
    </svg>
  )
}

function DockerLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <g fill="#1D63ED">
        <rect x="11" y="16" width="3.5" height="3.2" rx="0.5" />
        <rect x="15.3" y="16" width="3.5" height="3.2" rx="0.5" />
        <rect x="19.6" y="16" width="3.5" height="3.2" rx="0.5" />
        <rect x="15.3" y="12" width="3.5" height="3.2" rx="0.5" />
        <rect x="19.6" y="12" width="3.5" height="3.2" rx="0.5" />
        <rect x="19.6" y="8" width="3.5" height="3.2" rx="0.5" />
        <rect x="23.9" y="16" width="3.5" height="3.2" rx="0.5" />
        <path d="M34.2 19.4c-1-.6-3.1-.8-4.5-.3-.3-1.4-1.3-2.6-2.2-3.4l-.6-.5-.5.6c-.6.8-.9 2-.7 3.1.1.7.4 1.4.8 1.9H7.2c-.5 3.9 1.7 8.8 7.5 10.2 5.4 1.3 11.4-.4 14.5-4.8 2.2-.1 4.1-1.3 5.1-3.3l.3-.7-.4-.6z" />
      </g>
      <circle cx="14.5" cy="24.5" r="1.1" fill="#FFFFFF" />
    </svg>
  )
}

function JenkinsLogo() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <circle cx="20" cy="20" r="13.5" fill="#D33833" />
      <circle cx="20" cy="17.5" r="6.8" fill="#F0D6B7" />
      <path d="M13 15c1-4 13-4 14 0-1-2.5-13-2.5-14 0z" fill="#1E293B" />
      <circle cx="17.6" cy="17" r="1" fill="#1E293B" />
      <circle cx="22.4" cy="17" r="1" fill="#1E293B" />
      <path d="M17.8 20.5c1.2 1 3.2 1 4.4 0" fill="none" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M13.5 26.5c2-2 11-2 13 0l-1.5 4.2h-10l-1.5-4.2z" fill="#1E293B" />
      <polygon points="16.5,25.5 20,27 16.5,28.5" fill="#D33833" />
      <polygon points="23.5,25.5 20,27 23.5,28.5" fill="#D33833" />
    </svg>
  )
}

const BRAND_LOGOS = {
  'conn-aws': AwsLogo,
  'conn-azure': AzureLogo,
  'conn-gcp': GcpLogo,
  'conn-snowflake': SnowflakeLogo,
  'conn-sap': SapLogo,
  'conn-git': GitLogo,
  'conn-k8s': KubernetesLogo,
  'conn-vault': VaultLogo,
  'conn-cloudflare': CloudflareLogo,
  'conn-okta': OktaLogo,
  'conn-docker': DockerLogo,
  'conn-jenkins': JenkinsLogo,
}

const SIZE_CLASSES = {
  xs: 'h-5 w-5 rounded-md p-0.5',
  sm: 'h-9 w-9 rounded-xl p-1.5',
  md: 'h-11 w-11 rounded-xl p-1.5',
}

export default function ConnectorLogo({
  connectorId,
  shortCode,
  size = 'md',
}) {
  const LogoComponent = BRAND_LOGOS[connectorId]
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-blue-100 bg-white shadow-sm ${sizeClass}`}
    >
      {LogoComponent ? (
        <LogoComponent />
      ) : shortCode ? (
        <span className="font-display text-[10px] font-bold text-blue-700">
          {shortCode}
        </span>
      ) : (
        <Plug className="h-4 w-4 text-blue-600" />
      )}
    </div>
  )
}
