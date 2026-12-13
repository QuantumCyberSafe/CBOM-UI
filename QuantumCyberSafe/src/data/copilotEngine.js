import {
  ALGORITHM_INVENTORY_PREVIEW,
  ATTACK_SURFACE_HOTSPOTS,
  CBOM_INVENTORY_ITEMS,
  HERO_POSTURE,
  OVERVIEW_KPI_CARDS,
  QUANTUM_RISK_DISTRIBUTION,
  READINESS_SUMMARY_BREAKDOWN,
  RISK_ANALYZER_TARGETS,
} from '../data/mockData'

export const COPILOT_SUGGESTED_PROMPTS = [
  'Show my PQC readiness',
  'Which app has highest risk?',
  'Generate security report',
]

export const REMEDIATION_DETAILS = [
  {
    vulnerable: 'RSA-2048',
    exposure: '12 usages • Critical / High Risk',
    impact:
      'Factorable by Shor’s algorithm; vulnerable to Harvest-Now-Decrypt-Later (HNDL) traffic capture.',
    replacement: 'ML-KEM-768 (NIST FIPS 203)',
    actionPath: '/pqc-migration-center',
  },
  {
    vulnerable: 'ECDSA / ECC (P-256, P-384)',
    exposure: '8+ usages • High Risk',
    impact:
      'Discrete-log signatures and key exchanges breakable on fault-tolerant quantum computers.',
    replacement: 'ML-DSA-65 (NIST FIPS 204) / X25519+ML-KEM-768',
    actionPath: '/pqc-migration-center',
  },
  {
    vulnerable: 'Classical TLS 1.2 / X25519 Only',
    exposure: '326 quantum-vulnerable assets total',
    impact:
      'Lacks post-quantum key encapsulation on external gateways and internal mTLS meshes.',
    replacement: 'Hybrid TLS 1.3 (X25519MLKEM768)',
    actionPath: '/tls-scanner',
  },
]

export function generateCopilotReply(question, { progressPercent, migratedCount }) {
  const q = question.toLowerCase()

  if (
    q.includes('readiness') ||
    q.includes('pqc') ||
    q.includes('migration') ||
    q.includes('progress')
  ) {
    const fips203 = READINESS_SUMMARY_BREAKDOWN[0]
    const fips204 = READINESS_SUMMARY_BREAKDOWN[1]
    return {
      text: `Your overall posture is ${HERO_POSTURE.readinessPercent}% (${HERO_POSTURE.readinessStatus} ${HERO_POSTURE.readinessDelta}), with ${progressPercent}% PQC migration complete (${migratedCount} priority batch asset(s) upgraded in session). ${fips203.label} stands at ${fips203.status} and ${fips204.label} at ${fips204.status}.`,
      highlights: [
        `PQC-Ready Assets: 72% (+15%)`,
        `Migration Progress: ${progressPercent}%`,
        `Remaining Vulnerable: 326 assets`,
      ],
      showRemediationButton: true,
    }
  }

  if (
    q.includes('highest risk') ||
    q.includes('app') ||
    q.includes('endpoint') ||
    q.includes('critical')
  ) {
    const topTarget = RISK_ANALYZER_TARGETS[0]
    const topHotspot = [...ATTACK_SURFACE_HOTSPOTS].sort(
      (a, b) => b.riskScore - a.riskScore
    )[0]
    return {
      text: `${topTarget.name} (${topTarget.environment}) carries the highest workload risk at ${topTarget.overallScore}/100 due to ${topTarget.algorithms[0]} and a ${topTarget.dataShelfLifeYears}-year HNDL shelf life. Externally, ${topHotspot.city} (${topHotspot.ip}) scores ${topHotspot.riskScore}/100 on ${topHotspot.protocol}.`,
      highlights: [
        `Top Workload: ${topTarget.name} (${topTarget.overallScore}/100)`,
        `Top Hotspot: ${topHotspot.ip} (${topHotspot.riskScore}/100)`,
        `Critical Findings: 18 items`,
      ],
      showRemediationButton: true,
    }
  }

  if (
    q.includes('report') ||
    q.includes('summary') ||
    q.includes('export') ||
    q.includes('audit')
  ) {
    const totalAssets = OVERVIEW_KPI_CARDS[0].value
    const criticalPct = QUANTUM_RISK_DISTRIBUTION[0].value
    const highPct = QUANTUM_RISK_DISTRIBUTION[1].value
    return {
      text: `Executive Security Snapshot (Dec 9, 2026): ${totalAssets} cryptographic assets indexed across ${CBOM_INVENTORY_ITEMS.length} primary CBOM groups. ${criticalPct}% are Critical and ${highPct}% are High risk, while 72% of tracked assets are PQC-ready. Next compliance review is in 7 days (Dec 16, 2026).`,
      highlights: [
        `Total Assets: ${totalAssets} (+12%)`,
        `Critical + High Risk: ${criticalPct + highPct}%`,
        `NIST Review: Dec 16, 2026`,
      ],
      showRemediationButton: false,
    }
  }

  if (
    q.includes('rsa') ||
    q.includes('ecc') ||
    q.includes('ecdsa') ||
    q.includes('vulnerable') ||
    q.includes('algorithm')
  ) {
    const rsa = ALGORITHM_INVENTORY_PREVIEW[0]
    const ecdsa = ALGORITHM_INVENTORY_PREVIEW[1]
    return {
      text: `${rsa.algorithm} (${rsa.usage}) and ${ecdsa.algorithm} (${ecdsa.usage}) are flagged as Quantum Vulnerable (High Risk). Both are breakable by Shor's algorithm; migrating to ML-KEM-768 and ML-DSA-65 mitigates HNDL exposure.`,
      highlights: [
        `${rsa.algorithm}: ${rsa.usage} (${rsa.riskLevel})`,
        `${ecdsa.algorithm}: ${ecdsa.usage} (${ecdsa.riskLevel})`,
        `Safe Reference: AES-256 & ML-KEM-768`,
      ],
      showRemediationButton: true,
    }
  }

  if (
    q.includes('compliance') ||
    q.includes('nist') ||
    q.includes('fips') ||
    q.includes('policy')
  ) {
    return {
      text: `NIST alignment is tracking toward FIPS 203 (ML-KEM, 74% adopted) and FIPS 204 (ML-DSA, 58% adopted), with 96% symmetric compliance on AES-256-GCM and SHA-384. Prioritizing the 18 critical findings before Dec 16, 2026 keeps CNSA 2.0 milestones on schedule.`,
      highlights: [
        `FIPS 203 (ML-KEM): 74% Adopted`,
        `FIPS 204 (ML-DSA): 58% Adopted`,
        `Symmetric Hygiene: 96% Compliant`,
      ],
      showRemediationButton: true,
    }
  }

  if (
    q.includes('remediat') ||
    q.includes('fix') ||
    q.includes('upgrade') ||
    q.includes('mitigat')
  ) {
    return {
      text: `Recommended remediation sequence: 1) Enable X25519 + ML-KEM-768 hybrid key exchange on edge-api-gateway-tls-cert, 2) Transition payments-jwt-signing-key from ECDSA P-256 to ML-DSA-65, and 3) Re-wrap HSM root backups using ML-KEM-1024.`,
      highlights: [
        `Step 1: Hybrid TLS (ML-KEM-768)`,
        `Step 2: Signing Cutover (ML-DSA-65)`,
        `Current Progress: ${progressPercent}%`,
      ],
      showRemediationButton: true,
    }
  }

  return {
    text: `Across your 1,248 cryptographic assets, 87% overall posture readiness is achieved with 326 quantum-vulnerable items remaining (18 critical). You can ask about RSA/ECDSA risk, PQC readiness (${progressPercent}%), highest-risk apps, NIST compliance, or remediation steps.`,
    highlights: [
      `Readiness: ${HERO_POSTURE.readinessPercent}%`,
      `Vulnerable Assets: 326`,
      `Migration Complete: ${progressPercent}%`,
    ],
    showRemediationButton: true,
  }
}
