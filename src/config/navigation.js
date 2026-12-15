import {
  Activity,
  AlertTriangle,
  Atom,
  Award,
  Building2,
  ClipboardCheck,
  Compass,
  Cpu,
  FileText,
  GitBranch,
  Globe,
  KeyRound,
  LayoutDashboard,
  Layers,
  Lock,
  Mail,
  MessageSquareQuote,
  Network,
  Plug,
  Radar,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react'

export const NAV_SECTIONS = [
  {
    id: 'main',
    label: 'Main',
    items: [
      {
        title: 'Overview',
        path: '/',
        icon: LayoutDashboard,
        description:
          'Unified quantum security posture, cryptographic inventory telemetry, and PQC migration readiness across your enterprise.',
      },
    ],
  },
  {
    id: 'discovery',
    label: 'Discovery',
    items: [
      {
        title: 'CBOM Inventory',
        path: '/cbom-inventory',
        icon: Layers,
        description:
          'Cryptographic Bill of Materials catalog across source repositories, containers, binaries, and cloud workloads.',
      },
      {
        title: 'Cryptographic Assets',
        path: '/cryptographic-assets',
        icon: Lock,
        description:
          'Centralized registry of discovered symmetric ciphers, asymmetric keys, certificates, and hashing primitives.',
      },
      {
        title: 'Dependency Graph',
        path: '/dependency-graph',
        icon: Network,
        description:
          'Interactive topology tracing how cryptographic libraries and TLS endpoints interconnect across microservices.',
      },
      {
        title: 'Supply Chain',
        path: '/supply-chain',
        icon: GitBranch,
        description:
          'Third-party SDK, package, and vendor cryptographic dependency risk monitoring for quantum-vulnerable primitives.',
      },
      {
        title: 'Connectors',
        path: '/connectors',
        icon: Plug,
        description:
          'Connect cloud KMS providers, data warehouses, ERP platforms, code repositories, and identity edge systems for continuous CBOM discovery.',
      },
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    items: [
      {
        title: 'Quantum Risk Analyzer',
        path: '/quantum-risk-analyzer',
        icon: Atom,
        description:
          'Mosca-theorem exposure scoring evaluating harvest-now-decrypt-later risk timelines for sensitive enterprise data.',
      },
      {
        title: 'Attack Surface',
        path: '/attack-surface',
        icon: Radar,
        description:
          'External and internal cryptographic exposure mapping across APIs, gateways, VPN concentrators, and edge nodes.',
      },
      {
        title: 'Threat Intelligence',
        path: '/threat-intelligence',
        icon: ShieldAlert,
        description:
          'Real-time advisories on quantum computing breakthroughs, cryptographic deprecations, and emerging PQC CVEs.',
      },
      {
        title: 'Key Intelligence',
        path: '/key-intelligence',
        icon: KeyRound,
        description:
          'Lifecycle telemetry, entropy quality, rotation cadence, and quantum-safety status of enterprise cryptographic keys.',
      },
    ],
  },
  {
    id: 'protection',
    label: 'Protection',
    items: [
      {
        title: 'PQC Migration Center',
        path: '/pqc-migration-center',
        icon: Sparkles,
        description:
          'Orchestrate phased transitions to ML-KEM (FIPS 203), ML-DSA (FIPS 204), and SLH-DSA (FIPS 205) across systems.',
      },
      {
        title: 'TLS Scanner',
        path: '/tls-scanner',
        icon: Globe,
        description:
          'Continuous handshake inspection for hybrid post-quantum key exchange, cipher suite hygiene, and certificate chains.',
      },
      {
        title: 'Crypto Agility',
        path: '/crypto-agility',
        icon: RefreshCw,
        description:
          'Policy-driven algorithm abstraction and runtime agility readiness benchmarks across applications and HSMs.',
      },
      {
        title: 'Remediation Center',
        path: '/remediation-center',
        icon: Wrench,
        description:
          'Prioritized remediation playbooks, automated PR workflows, and SLA tracking for quantum-vulnerable findings.',
      },
    ],
  },
  {
    id: 'governance',
    label: 'Governance',
    items: [
      {
        title: 'NIST Compliance',
        path: '/nist-compliance',
        icon: Award,
        description:
          'Alignment tracking against NIST IR 8547, CNSA 2.0, FIPS 203/204/205, and regulatory post-quantum mandates.',
      },
      {
        title: 'Audit & Reports',
        path: '/audit-reports',
        icon: FileText,
        description:
          'Board-ready cryptographic posture briefings, CBOM exports (CycloneDX), and verifiable compliance attestations.',
      },
      {
        title: 'Security Policies',
        path: '/security-policies',
        icon: ClipboardCheck,
        description:
          'Enforce minimum key lengths, prohibited legacy ciphers, and mandatory hybrid PQC guardrails across CI/CD.',
      },
      {
        title: 'Activity Logs',
        path: '/activity-logs',
        icon: Activity,
        description:
          'Immutable audit trail of cryptographic scans, policy changes, key rotations, and remediation events.',
      },
    ],
  },
  {
    id: 'company',
    label: 'Company',
    items: [
      {
        title: 'About',
        path: '/about',
        icon: Building2,
        description:
          'Mission, architectural pillars, and industries protected against Harvest-Now-Decrypt-Later threats.',
      },
      {
        title: 'Founder',
        path: '/founder',
        icon: Compass,
        description:
          'Founding vision, engineering leadership principles, and enterprise cryptographic debt focus.',
      },
      {
        title: 'Contact',
        path: '/contact',
        icon: Mail,
        description:
          'Connect with our enterprise cryptography advisory and product demonstration team.',
      },
    ],
  },
  {
    id: 'feedback',
    label: 'Customer Feedback',
    items: [
      {
        title: 'Customer Feedback',
        path: '/customer-feedback',
        icon: MessageSquareQuote,
        description:
          'Verified enterprise reviews, satisfaction metrics, and customer feedback submission.',
      },
    ],
  },
]

export const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({
    ...item,
    section: section.label,
  }))
)

export { Cpu, AlertTriangle, ShieldCheck }
