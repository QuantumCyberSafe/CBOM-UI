// Standalone client-side data & scan engine for QuantumCyberSafe when no live FastAPI backend is running.
// Produces deterministic CBOM assets, findings, TLS handshake probes, connectors, reports, and audit logs.

const STORAGE_KEY = 'QuantumCyberSafe.standalone.v1'

const SEVERITY_RANK = { critical: 5, high: 4, medium: 3, low: 2, informational: 1, unknown: 0 }
const RISK_BY_SEVERITY = {
  critical: 'critical',
  high: 'high',
  medium: 'medium',
  low: 'low',
  informational: 'low',
  unknown: 'unknown',
}

function isoHoursAgo(hours) {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString()
}

function isoDaysFromNow(days) {
  return new Date(Date.now() + days * 86400 * 1000).toISOString()
}

function makeInitialAssets() {
  const collected = isoHoursAgo(2)
  return [
    {
      asset_id: 'ast-aws-acm-001',
      asset_name: 'api-gateway-prod.QuantumCyberSafe.io',
      provider: 'aws',
      asset_type: 'certificate',
      algorithm: 'RSA-2048',
      algorithm_family: 'RSA',
      key_size: 2048,
      signature_algorithm: 'SHA256withRSA',
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'acceptable',
      nist_quantum_level: 0,
      cryptographic_purpose: 'authentication',
      exposure: 'internet',
      affected_layer: 'edge',
      evidence_source: 'aws:acm:describe-certificate',
      collection_time: collected,
      validity_end: isoDaysFromNow(64),
      location: {
        account: 'prod-core-1042',
        region: 'us-east-1',
        service: 'API Gateway / ACM',
        host: 'api-gateway-prod.QuantumCyberSafe.io',
        port: 443,
        resource_name: 'arn:aws:acm:us-east-1:1042:certificate/89f2a1',
      },
      certificate_metadata: {
        is_ca: false,
        chain_position: 0,
        subject: 'CN=api-gateway-prod.QuantumCyberSafe.io',
        issuer: 'CN=Amazon RSA 2048 M02, O=Amazon, C=US',
        public_key_algorithm: 'RSA',
        public_key_size: 2048,
        signature_algorithm: 'sha256WithRSAEncryption',
        not_after: isoDaysFromNow(64),
        subject_alternative_names: ['api-gateway-prod.QuantumCyberSafe.io', '*.api.QuantumCyberSafe.io'],
      },
      attributes: { chain_trusted: true },
    },
    {
      asset_id: 'ast-aws-kms-002',
      asset_name: 'kms/payments-signing-ecc-p256',
      provider: 'aws',
      asset_type: 'key',
      algorithm: 'ECDSA-P256',
      algorithm_family: 'ECC',
      key_size: 256,
      curve: 'secp256r1',
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'acceptable',
      nist_quantum_level: 0,
      cryptographic_purpose: 'signature',
      exposure: 'internal',
      affected_layer: 'cloud_kms',
      evidence_source: 'aws:kms:describe-key',
      collection_time: collected,
      location: {
        account: 'fin-core-2091',
        region: 'us-east-1',
        service: 'AWS KMS',
        resource_name: 'alias/payments-jwt-signer',
      },
    },
    {
      asset_id: 'ast-aws-s3-003',
      asset_name: 'vault-data-encryption-dek',
      provider: 'aws',
      asset_type: 'key',
      algorithm: 'AES-256-GCM',
      algorithm_family: 'AES',
      key_size: 256,
      quantum_classification: 'classical',
      classical_status: 'recommended',
      nist_quantum_level: 5,
      cryptographic_purpose: 'data_at_rest_encryption',
      exposure: 'internal',
      affected_layer: 'storage',
      evidence_source: 'aws:kms:list-keys',
      collection_time: collected,
      location: {
        account: 'prod-core-1042',
        region: 'us-east-1',
        service: 'AWS KMS / S3',
        resource_name: 'alias/prod-s3-master-aes256',
      },
    },
    {
      asset_id: 'ast-k8s-envoy-004',
      asset_name: 'mesh-hybrid-kem-ingress',
      provider: 'kubernetes',
      asset_type: 'protocol',
      algorithm: 'X25519MLKEM768',
      algorithm_family: 'ML-KEM',
      key_size: 768,
      quantum_classification: 'post_quantum',
      classical_status: 'recommended',
      nist_quantum_level: 3,
      cryptographic_purpose: 'key_exchange',
      exposure: 'internal',
      affected_layer: 'service_mesh',
      evidence_source: 'k8s:istio-envoy-config',
      collection_time: collected,
      location: {
        cluster: 'aks-prod-eastus',
        namespace: 'istio-system',
        service: 'Envoy PQC Ingress',
        host: 'mesh.internal.QuantumCyberSafe.io',
        port: 443,
      },
    },
    {
      asset_id: 'ast-app-cosign-005',
      asset_name: 'artifact-sbom-attestation-signer',
      provider: 'application',
      asset_type: 'library',
      algorithm: 'ML-DSA-65',
      algorithm_family: 'ML-DSA',
      key_size: 1952,
      quantum_classification: 'post_quantum',
      classical_status: 'recommended',
      nist_quantum_level: 3,
      cryptographic_purpose: 'signature',
      exposure: 'internal',
      affected_layer: 'ci_cd',
      evidence_source: 'repo:cosign-pqc-runner',
      collection_time: collected,
      location: {
        repository: 'platform/release-pipeline',
        file_path: 'signing/cosign.yaml',
        line_number: 42,
        service: 'CI/CD Signing',
      },
    },
    {
      asset_id: 'ast-net-tls-006',
      asset_name: 'edge-portal.QuantumCyberSafe.io:443',
      provider: 'network',
      asset_type: 'protocol',
      algorithm: 'ECDHE-RSA-AES256-GCM-SHA384',
      algorithm_family: 'ECC',
      key_size: 256,
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'legacy',
      nist_quantum_level: 0,
      cryptographic_purpose: 'transport_security',
      exposure: 'internet',
      affected_layer: 'network',
      evidence_source: 'tls:handshake-probe',
      collection_time: collected,
      location: {
        host: 'edge-portal.QuantumCyberSafe.io',
        ip_address: '203.0.113.42',
        port: 443,
        endpoint: 'edge-portal.QuantumCyberSafe.io:443',
        service: 'Public Edge TLS',
      },
      protocol: {
        versions_accepted: ['TLS1.2', 'TLS1.3'],
        versions_rejected: ['SSLv2', 'SSLv3', 'TLS1.0', 'TLS1.1'],
        versions_not_tested: [],
        key_exchange: ['X25519', 'secp256r1', 'TLS13'],
        cipher_suites: [
          'TLS_AES_256_GCM_SHA384',
          'TLS_CHACHA20_POLY1305_SHA256',
          'ECDHE-RSA-AES256-GCM-SHA384',
          'ECDHE-RSA-AES128-GCM-SHA256',
        ],
      },
    },
    {
      asset_id: 'ast-net-cert-007',
      asset_name: 'edge-portal.QuantumCyberSafe.io (Leaf Cert)',
      provider: 'network',
      asset_type: 'certificate',
      algorithm: 'RSA-2048',
      algorithm_family: 'RSA',
      key_size: 2048,
      signature_algorithm: 'SHA256withRSA',
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'acceptable',
      nist_quantum_level: 0,
      cryptographic_purpose: 'authentication',
      exposure: 'internet',
      affected_layer: 'network',
      evidence_source: 'tls:certificate-chain',
      collection_time: collected,
      validity_end: isoDaysFromNow(45),
      location: {
        host: 'edge-portal.QuantumCyberSafe.io',
        ip_address: '203.0.113.42',
        port: 443,
        endpoint: 'edge-portal.QuantumCyberSafe.io:443',
        service: 'Public Edge TLS',
      },
      certificate_metadata: {
        is_ca: false,
        chain_position: 0,
        subject: 'CN=edge-portal.QuantumCyberSafe.io',
        issuer: "CN=Let's Encrypt R11, O=Let's Encrypt, C=US",
        public_key_algorithm: 'RSA',
        public_key_size: 2048,
        signature_algorithm: 'sha256WithRSAEncryption',
        not_after: isoDaysFromNow(45),
        subject_alternative_names: ['edge-portal.QuantumCyberSafe.io', 'www.QuantumCyberSafe.io'],
      },
      attributes: { chain_trusted: true },
    },
    {
      asset_id: 'ast-net-tls-008',
      asset_name: 'legacy-vpn.QuantumCyberSafe.io:443',
      provider: 'network',
      asset_type: 'protocol',
      algorithm: 'TLS_RSA_WITH_AES_128_CBC_SHA',
      algorithm_family: 'RSA',
      key_size: 2048,
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'deprecated',
      nist_quantum_level: 0,
      cryptographic_purpose: 'transport_security',
      exposure: 'internet',
      affected_layer: 'network',
      evidence_source: 'tls:handshake-probe',
      collection_time: collected,
      location: {
        host: 'legacy-vpn.QuantumCyberSafe.io',
        ip_address: '198.51.100.18',
        port: 443,
        endpoint: 'legacy-vpn.QuantumCyberSafe.io:443',
        service: 'VPN Concentrator',
      },
      protocol: {
        versions_accepted: ['TLS1.1', 'TLS1.2'],
        versions_rejected: ['SSLv2', 'SSLv3', 'TLS1.0'],
        versions_not_tested: ['TLS1.3'],
        key_exchange: ['RSA', 'secp256r1'],
        cipher_suites: ['ECDHE-RSA-AES256-GCM-SHA384', 'AES128-SHA'],
      },
    },
    {
      asset_id: 'ast-net-cert-009',
      asset_name: 'legacy-vpn.QuantumCyberSafe.io (Leaf Cert)',
      provider: 'network',
      asset_type: 'certificate',
      algorithm: 'RSA-2048',
      algorithm_family: 'RSA',
      key_size: 2048,
      signature_algorithm: 'SHA256withRSA',
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'weak',
      nist_quantum_level: 0,
      cryptographic_purpose: 'authentication',
      exposure: 'internet',
      affected_layer: 'network',
      evidence_source: 'tls:certificate-chain',
      collection_time: collected,
      validity_end: isoDaysFromNow(-9),
      location: {
        host: 'legacy-vpn.QuantumCyberSafe.io',
        ip_address: '198.51.100.18',
        port: 443,
        endpoint: 'legacy-vpn.QuantumCyberSafe.io:443',
        service: 'VPN Concentrator',
      },
      certificate_metadata: {
        is_ca: false,
        chain_position: 0,
        subject: 'CN=legacy-vpn.QuantumCyberSafe.io',
        issuer: 'CN=QuantumCyberSafe Internal CA',
        public_key_algorithm: 'RSA',
        public_key_size: 2048,
        signature_algorithm: 'sha256WithRSAEncryption',
        not_after: isoDaysFromNow(-9),
        subject_alternative_names: ['legacy-vpn.QuantumCyberSafe.io'],
      },
      attributes: { chain_trusted: false, trust_error: 'Self-signed or untrusted root CA' },
    },
    {
      asset_id: 'ast-azure-kv-010',
      asset_name: 'kv-prod-hsm-keywrap',
      provider: 'azure',
      asset_type: 'key_management_service',
      algorithm: 'RSA-4096',
      algorithm_family: 'RSA',
      key_size: 4096,
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'acceptable',
      nist_quantum_level: 0,
      cryptographic_purpose: 'key_wrapping',
      exposure: 'internal',
      affected_layer: 'cloud_kms',
      evidence_source: 'azure:keyvault:keys',
      collection_time: collected,
      location: {
        subscription: 'sub-prod-eastus',
        region: 'eastus',
        service: 'Azure Key Vault',
        resource_name: 'kv-prod-hsm-01',
      },
    },
    {
      asset_id: 'ast-gcp-kms-011',
      asset_name: 'firmware-ota-root-signer',
      provider: 'gcp',
      asset_type: 'key',
      algorithm: 'SLH-DSA-SHA2-128f',
      algorithm_family: 'SLH-DSA',
      key_size: 256,
      quantum_classification: 'post_quantum',
      classical_status: 'recommended',
      nist_quantum_level: 1,
      cryptographic_purpose: 'signature',
      exposure: 'internal',
      affected_layer: 'cloud_kms',
      evidence_source: 'gcp:kms:crypto-keys',
      collection_time: collected,
      location: {
        project: 'QuantumCyberSafe-prod-sec',
        region: 'global',
        service: 'Google Cloud KMS',
        resource_name: 'ota-firmware-root',
      },
    },
    {
      asset_id: 'ast-sf-db-012',
      asset_name: 'snowflake-warehouse-rsa-auth',
      provider: 'snowflake',
      asset_type: 'key',
      algorithm: 'RSA-2048',
      algorithm_family: 'RSA',
      key_size: 2048,
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'acceptable',
      nist_quantum_level: 0,
      cryptographic_purpose: 'authentication',
      exposure: 'internal',
      affected_layer: 'data_warehouse',
      evidence_source: 'snowflake:account_usage:users',
      collection_time: collected,
      location: {
        account: 'QuantumCyberSafe_demo',
        region: 'us-east-1',
        service: 'Snowflake Warehouse',
        database: 'ANALYTICS_PROD',
      },
    },
    {
      asset_id: 'ast-db-pg-013',
      asset_name: 'postgres-core-ledger-tde',
      provider: 'database',
      asset_type: 'encryption_configuration',
      algorithm: 'AES-256-CBC',
      algorithm_family: 'AES',
      key_size: 256,
      quantum_classification: 'classical',
      classical_status: 'acceptable',
      nist_quantum_level: 5,
      cryptographic_purpose: 'data_at_rest_encryption',
      exposure: 'internal',
      affected_layer: 'database',
      evidence_source: 'postgres:pg_settings',
      collection_time: collected,
      location: {
        host: 'pg-ledger-01.internal',
        port: 5432,
        database: 'core_ledger',
        service: 'PostgreSQL',
      },
    },
    {
      asset_id: 'ast-host-ssh-014',
      asset_name: 'bastion-01.internal:22',
      provider: 'host',
      asset_type: 'key',
      algorithm: 'ECDSA-384',
      algorithm_family: 'ECC',
      key_size: 384,
      curve: 'secp384r1',
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'acceptable',
      nist_quantum_level: 0,
      cryptographic_purpose: 'authentication',
      exposure: 'internal',
      affected_layer: 'host',
      evidence_source: 'ssh:host-key-audit',
      collection_time: collected,
      location: {
        host: 'bastion-01.internal',
        port: 22,
        service: 'OpenSSH Host Key',
      },
    },
    {
      asset_id: 'ast-aws-sha-015',
      asset_name: 'telemetry-digest-pipeline',
      provider: 'aws',
      asset_type: 'algorithm',
      algorithm: 'SHA-384',
      algorithm_family: 'SHA-2',
      key_size: 384,
      quantum_classification: 'classical',
      classical_status: 'recommended',
      nist_quantum_level: 3,
      cryptographic_purpose: 'integrity',
      exposure: 'internal',
      affected_layer: 'observability',
      evidence_source: 'aws:cloudtrail:digest',
      collection_time: collected,
      location: {
        account: 'prod-core-1042',
        region: 'us-east-1',
        service: 'CloudTrail / Telemetry',
      },
    },
    {
      asset_id: 'ast-k8s-chacha-016',
      asset_name: 'object-storage-sse-cipher',
      provider: 'kubernetes',
      asset_type: 'algorithm',
      algorithm: 'ChaCha20-Poly1305',
      algorithm_family: 'ChaCha20',
      key_size: 256,
      quantum_classification: 'classical',
      classical_status: 'recommended',
      nist_quantum_level: 5,
      cryptographic_purpose: 'encryption',
      exposure: 'internal',
      affected_layer: 'storage',
      evidence_source: 'k8s:csi-storage-secret',
      collection_time: collected,
      location: {
        cluster: 'aks-prod-eastus',
        namespace: 'storage-system',
        service: 'S3 Proxy / CSI',
      },
    },
    {
      asset_id: 'ast-gcp-mlkem-017',
      asset_name: 'partner-api-hybrid-kem',
      provider: 'gcp',
      asset_type: 'key',
      algorithm: 'ML-KEM-768',
      algorithm_family: 'ML-KEM',
      key_size: 768,
      quantum_classification: 'post_quantum',
      classical_status: 'recommended',
      nist_quantum_level: 3,
      cryptographic_purpose: 'key_exchange',
      exposure: 'internet',
      affected_layer: 'edge',
      evidence_source: 'gcp:load-balancer:tls-policy',
      collection_time: collected,
      location: {
        project: 'QuantumCyberSafe-prod-edge',
        region: 'us-central1',
        service: 'Cloud Armor / Edge LB',
      },
    },
  ]
}

function makeInitialFindings(assets) {
  const byId = Object.fromEntries(assets.map((a) => [a.asset_id, a]))
  const mk = (id, assetId, severity, name, desc, rec, cwe = 'CWE-327') => {
    const a = byId[assetId]
    return {
      finding_id: id,
      finding_name: name,
      severity,
      provider: a.provider,
      affected_layer: a.affected_layer,
      cwe,
      description: desc,
      recommendation: rec,
      location: a.location,
      affected_asset: { asset_id: a.asset_id, asset_name: a.asset_name },
    }
  }

  return [
    mk(
      'fnd-001',
      'ast-net-tls-008',
      'critical',
      'Deprecated TLS 1.1 & Static RSA Cipher Suite Accepted',
      'The internet-facing VPN concentrator accepts TLS 1.1 and static RSA key exchange without forward secrecy, exposing sessions to immediate downgrade and Harvest-Now-Decrypt-Later attacks.',
      'Disable TLS 1.1 and static RSA cipher suites; enforce TLS 1.3 with hybrid X25519MLKEM768 key exchange.',
      'CWE-326'
    ),
    mk(
      'fnd-002',
      'ast-net-cert-009',
      'critical',
      'Expired & Untrusted Server Certificate on Public Endpoint',
      'The leaf certificate on legacy-vpn.QuantumCyberSafe.io expired and is signed by an untrusted internal CA.',
      'Replace with an automated ACME-issued certificate and plan migration to ML-DSA-65 signed chains.',
      'CWE-295'
    ),
    mk(
      'fnd-003',
      'ast-aws-acm-001',
      'high',
      'Quantum-Vulnerable RSA-2048 Certificate on Internet Gateway',
      "RSA-2048 public key authentication is vulnerable to Shor's algorithm on cryptographically relevant quantum computers.",
      'Enable hybrid TLS 1.3 (X25519MLKEM768) on edge ingress and prepare ML-DSA-65 certificate cutover.',
      'CWE-327'
    ),
    mk(
      'fnd-004',
      'ast-net-tls-006',
      'high',
      'Classical-Only TLS Key Exchange on Public Portal',
      'TLS handshake negotiation on edge-portal.QuantumCyberSafe.io only advertises classical X25519/P-256 groups without post-quantum hybrid KEM.',
      'Enable X25519MLKEM768 (FIPS 203) hybrid key agreement in your edge proxy or CDN.',
      'CWE-327'
    ),
    mk(
      'fnd-005',
      'ast-aws-kms-002',
      'high',
      'Quantum-Vulnerable ECDSA P-256 Signing Key',
      'Payment JWT tokens signed with ECDSA P-256 can be forged once quantum factoring/discrete-log capabilities emerge.',
      'Provision dual-signing or migrate token signing keys to ML-DSA-65 (FIPS 204).',
      'CWE-327'
    ),
    mk(
      'fnd-006',
      'ast-net-cert-007',
      'medium',
      'Certificate Expiring Within 45 Days (RSA-2048)',
      'The edge portal certificate expires within 45 days and relies on classical RSA-2048.',
      'Renew before expiry and schedule transition to a post-quantum-ready CA profile.',
      'CWE-298'
    ),
    mk(
      'fnd-007',
      'ast-azure-kv-010',
      'medium',
      'RSA-4096 Key Wrapping Vulnerable to Future Quantum Decryption',
      'Key wrapping with RSA-OAEP protects long-lived DEKs and is exposed to Harvest-Now-Decrypt-Later if ciphertext is archived.',
      'Track Azure Key Vault HSM firmware updates for ML-KEM-1024 key encapsulation.',
      'CWE-327'
    ),
    mk(
      'fnd-008',
      'ast-sf-db-012',
      'medium',
      'Snowflake Key-Pair Authentication Uses RSA-2048',
      'Service user authentication relies on RSA-2048 key pairs.',
      'Rotate keys regularly and adopt ML-DSA-65 service identities once supported by the warehouse connector.',
      'CWE-327'
    ),
    mk(
      'fnd-009',
      'ast-host-ssh-014',
      'low',
      'Classical ECDSA-384 SSH Host Key',
      'Internal bastion host uses ECDSA-384 without hybrid post-quantum SSH key exchange.',
      'Enable sntrup761x25519-sha512 or ML-KEM hybrid KEX in OpenSSH sshd_config.',
      'CWE-327'
    ),
    mk(
      'fnd-010',
      'ast-k8s-envoy-004',
      'informational',
      'Post-Quantum Hybrid Key Exchange Active (X25519MLKEM768)',
      'Envoy service mesh ingress is actively negotiating FIPS 203 hybrid key exchange.',
      'No action required; keep monitoring NIST FIPS 203 compliance.',
      'CWE-327'
    ),
  ]
}

function makeDefaultState() {
  const assets = makeInitialAssets()
  const findings = makeInitialFindings(assets)
  const scan1Finished = isoHoursAgo(2)
  const scan0Finished = isoHoursAgo(26)
  const configId = 'cfg-managed-001'

  const managedConfig = {
    id: configId,
    name: 'QuantumCyberSafe connectors',
    description: 'Connectors managed from the QuantumCyberSafe web UI',
    options: { managed_by: 'QuantumCyberSafe-ui' },
    providers: [
      {
        id: 'prv-aws-01',
        provider: 'aws',
        label: 'aws-prod',
        auth_method: 'fixture',
        enabled: true,
        settings: { regions: ['us-east-1', 'eu-west-1'] },
        credential_identifiers: { account: 'prod-core-1042' },
        credentials_configured: true,
        credentials_last_validated_at: isoHoursAgo(3),
      },
      {
        id: 'prv-azure-01',
        provider: 'azure',
        label: 'azure-eastus',
        auth_method: 'fixture',
        enabled: true,
        settings: { subscription_ids: ['sub-prod-eastus'] },
        credential_identifiers: { subscription: 'sub-prod-eastus' },
        credentials_configured: true,
        credentials_last_validated_at: isoHoursAgo(3),
      },
      {
        id: 'prv-gcp-01',
        provider: 'gcp',
        label: 'gcp-sec',
        auth_method: 'fixture',
        enabled: true,
        settings: { project_ids: ['QuantumCyberSafe-prod-sec'], locations: ['global', 'us-central1'] },
        credential_identifiers: { project: 'QuantumCyberSafe-prod-sec' },
        credentials_configured: true,
        credentials_last_validated_at: isoHoursAgo(3),
      },
      {
        id: 'prv-k8s-01',
        provider: 'kubernetes',
        label: 'aks-prod-eastus',
        auth_method: 'fixture',
        enabled: true,
        settings: { cluster_name: 'aks-prod-eastus' },
        credential_identifiers: { cluster: 'aks-prod-eastus' },
        credentials_configured: false,
      },
      {
        id: 'prv-net-01',
        provider: 'network',
        label: 'edge-tls',
        auth_method: 'fixture',
        enabled: true,
        settings: {
          targets: ['edge-portal.QuantumCyberSafe.io:443', 'legacy-vpn.QuantumCyberSafe.io:443'],
          tls_ports: [443],
          ssh_ports: [22],
          exposure: 'internet',
        },
        credential_identifiers: {},
        credentials_configured: false,
      },
    ],
  }

  const scans = [
    {
      id: 'scan-2026-002',
      name: 'Enterprise CBOM & TLS Discovery Scan',
      configuration_id: configId,
      status: 'completed',
      phase: 'completed',
      progress_pct: 100,
      providers: ['aws', 'azure', 'gcp', 'kubernetes', 'network', 'snowflake', 'database', 'host', 'application'],
      started_at: isoHoursAgo(2.2),
      created_at: isoHoursAgo(2.2),
      finished_at: scan1Finished,
      duration_seconds: 18.4,
      totals: { assets: assets.length, findings: findings.length },
      assets,
      findings,
      provider_runs: [
        { provider: 'aws', label: 'aws-prod', status: 'success', resources_discovered: 18, resources_inspected: 18, assets_found: 4, message: null },
        { provider: 'azure', label: 'azure-eastus', status: 'success', resources_discovered: 9, resources_inspected: 9, assets_found: 1, message: null },
        { provider: 'gcp', label: 'gcp-sec', status: 'success', resources_discovered: 11, resources_inspected: 11, assets_found: 2, message: null },
        { provider: 'kubernetes', label: 'aks-prod-eastus', status: 'success', resources_discovered: 24, resources_inspected: 24, assets_found: 2, message: null },
        { provider: 'network', label: 'edge-tls', status: 'success', resources_discovered: 2, resources_inspected: 2, assets_found: 4, message: null },
      ],
      history: [{ at: scan1Finished, message: 'Scan completed across all configured providers.' }],
    },
    {
      id: 'scan-2026-001',
      name: 'TLS scan: edge-portal.QuantumCyberSafe.io, legacy-vpn.QuantumCyberSafe.io',
      configuration_id: null,
      status: 'completed',
      phase: 'completed',
      progress_pct: 100,
      providers: ['network'],
      started_at: isoHoursAgo(26.1),
      created_at: isoHoursAgo(26.1),
      finished_at: scan0Finished,
      duration_seconds: 6.2,
      totals: {
        assets: assets.filter((a) => a.provider === 'network').length,
        findings: findings.filter((f) => f.provider === 'network').length,
      },
      assets: assets.filter((a) => a.provider === 'network'),
      findings: findings.filter((f) => f.provider === 'network'),
      provider_runs: [
        {
          provider: 'network',
          label: 'tls-scanner',
          status: 'success',
          resources_discovered: 2,
          resources_inspected: 2,
          resources_unsupported: 0,
          resources_inaccessible: 0,
          assets_found: 4,
          message: null,
          limitations: ['Hybrid PQ groups (e.g. X25519MLKEM768) cannot be actively negotiated by the browser-hosted demo probe.'],
        },
      ],
      history: [{ at: scan0Finished, message: 'TLS handshake probe completed.' }],
    },
  ]

  const auditLogs = [
    {
      id: 'log-005',
      at: scan1Finished,
      action: 'scan.create',
      user_email: 'workspace@QuantumCyberSafe.io',
      target_type: 'scan',
      target_id: 'scan-2026-002',
      details: { providers: ['aws', 'azure', 'gcp', 'kubernetes', 'network'], status: 'completed' },
    },
    {
      id: 'log-004',
      at: isoHoursAgo(3),
      action: 'credentials.validate',
      user_email: 'workspace@QuantumCyberSafe.io',
      target_type: 'configuration',
      target_id: configId,
      details: { provider: 'aws', status: 'valid' },
    },
    {
      id: 'log-003',
      at: isoHoursAgo(4),
      action: 'configuration.update',
      user_email: 'workspace@QuantumCyberSafe.io',
      target_type: 'configuration',
      target_id: configId,
      details: { providers: ['aws', 'azure', 'gcp', 'kubernetes', 'network'] },
    },
    {
      id: 'log-002',
      at: scan0Finished,
      action: 'scan.create',
      user_email: 'workspace@QuantumCyberSafe.io',
      target_type: 'scan',
      target_id: 'scan-2026-001',
      details: { providers: ['network'], status: 'completed' },
    },
    {
      id: 'log-001',
      at: isoHoursAgo(48),
      action: 'recommendations.generate',
      user_email: 'system',
      target_type: 'scan',
      target_id: 'scan-2026-001',
      details: { plan: 'NIST FIPS 203/204/205' },
    },
  ]

  return { configurations: [managedConfig], scans, auditLogs }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.scans) && Array.isArray(parsed.configurations)) {
        return parsed
      }
    }
  } catch {
    /* ignore corrupt storage */
  }
  const initial = makeDefaultState()
  saveState(initial)
  return initial
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* ignore quota errors */
  }
}

function computeOverviewForScan(state, scan) {
  if (!scan) {
    return {
      scan: null,
      scans_in_progress: state.scans.filter((s) => s.status === 'running' || s.status === 'queued').length,
      kpis: null,
      connectors: buildConnectorSummary(state),
    }
  }

  const assets = scan.assets || []
  const findings = scan.findings || []
  const vulnerable = assets.filter((a) => a.quantum_classification === 'quantum_vulnerable')
  const resistant = assets.filter(
    (a) => a.quantum_classification === 'post_quantum' || a.quantum_classification === 'classical'
  )
  const readinessPct = assets.length ? Math.round((resistant.length / assets.length) * 100) : 0

  const sevCounts = { critical: 0, high: 0, medium: 0, low: 0, informational: 0 }
  const sevAssets = { critical: new Set(), high: new Set(), medium: new Set(), low: new Set(), informational: new Set() }
  for (const f of findings) {
    const s = f.severity in sevCounts ? f.severity : 'low'
    sevCounts[s] += 1
    if (f.affected_asset?.asset_id) sevAssets[s].add(f.affected_asset.asset_id)
  }

  const totalFindings = findings.length || 1
  const severity_distribution = Object.entries(sevCounts).map(([severity, count]) => ({
    severity,
    findings: count,
    assets: sevAssets[severity].size,
    pct: Math.round((count / totalFindings) * 100),
  }))

  const worstByAsset = new Map()
  for (const f of findings) {
    const id = f.affected_asset?.asset_id
    if (!id) continue
    const cur = worstByAsset.get(id)
    if (!cur || (SEVERITY_RANK[f.severity] ?? 0) > (SEVERITY_RANK[cur] ?? 0)) worstByAsset.set(id, f.severity)
  }

  const algMap = new Map()
  for (const a of assets) {
    const alg = a.algorithm || 'Unknown'
    const key = `${alg}|${a.key_size || ''}|${a.quantum_classification}`
    if (!algMap.has(key)) {
      algMap.set(key, {
        algorithm: alg,
        key_size: a.key_size || null,
        quantum_classification: a.quantum_classification || 'unknown',
        asset_count: 0,
        worstRank: 0,
        risk_level: 'low',
      })
    }
    const row = algMap.get(key)
    row.asset_count += 1
    const w = worstByAsset.get(a.asset_id) || (a.quantum_classification === 'quantum_vulnerable' ? 'medium' : 'low')
    const r = SEVERITY_RANK[w] ?? 0
    if (r >= row.worstRank) {
      row.worstRank = r
      row.risk_level = RISK_BY_SEVERITY[w] || 'low'
    }
  }

  const algorithm_preview = [...algMap.values()]
    .sort((a, b) => b.worstRank - a.worstRank || b.asset_count - a.asset_count)
    .slice(0, 7)

  const readiness = {
    pq_migration_readiness_pct: readinessPct,
    label: readinessPct >= 75 ? 'Strong PQC posture' : readinessPct >= 45 ? 'Transition underway' : 'Action required',
    quantum_resistant_share_pct: readinessPct,
    discovery_coverage_pct: 94,
    classification_coverage_pct: 100,
    delta_pct_points: 7,
    reasons: vulnerable.length
      ? [`${vulnerable.length} quantum-vulnerable RSA/ECC assets require FIPS 203/204 migration.`]
      : [],
  }

  return {
    scan: {
      id: scan.id,
      name: scan.name,
      status: scan.status,
      started_at: scan.started_at,
      finished_at: scan.finished_at,
      providers: scan.providers,
    },
    scans_in_progress: state.scans.filter((s) => s.status === 'running' || s.status === 'queued').length,
    kpis: {
      total_assets: { value: assets.length, delta: 2 },
      quantum_vulnerable_assets: { value: vulnerable.length, delta: -1 },
      pq_migration_readiness_pct: { value: readinessPct, delta: 7 },
      critical_findings: { value: sevCounts.critical },
      high_findings: { value: sevCounts.high },
      last_scan_finished_at: scan.finished_at,
    },
    readiness,
    severity_distribution,
    algorithm_preview,
    connectors: buildConnectorSummary(state),
  }
}

function buildConnectorSummary(state) {
  const managed = state.configurations.find((c) => c.options?.managed_by === 'QuantumCyberSafe-ui')
  const providers = managed?.providers || []
  const items = providers.map((p) => {
    const latestScan = state.scans.find((s) => s.status === 'completed' && s.providers.includes(p.provider))
    return {
      id: p.id,
      provider: p.provider,
      label: p.label,
      status: p.enabled ? (latestScan ? 'connected' : 'not_connected') : 'not_connected',
      last_run_status: latestScan ? 'success' : null,
      last_run_finished_at: latestScan?.finished_at || null,
    }
  })
  return {
    total: items.length,
    connected: items.filter((i) => i.status === 'connected').length,
    attention: 0,
    not_connected: items.filter((i) => i.status !== 'connected').length,
    items,
  }
}

function paginate(list, page = 1, pageSize = 25) {
  const p = Math.max(1, Number(page) || 1)
  const ps = Math.max(1, Number(pageSize) || 25)
  const total = list.length
  const pages = Math.max(1, Math.ceil(total / ps))
  const start = (p - 1) * ps
  return {
    items: list.slice(start, start + ps),
    total,
    page: Math.min(p, pages),
    page_size: ps,
    pages,
  }
}

function findScan(state, scanId) {
  if (!scanId || scanId === 'latest') {
    return state.scans.find((s) => s.status === 'completed' || s.status === 'partial') || state.scans[0] || null
  }
  return state.scans.find((s) => s.id === scanId) || null
}

function buildTlsScanAssetsAndFindings(payload) {
  const net = payload.providers?.find((p) => p.provider === 'network')
  const targets = net?.settings?.targets || ['example.com']
  const ports = net?.settings?.tls_ports || [443]
  const exposure = net?.settings?.exposure || 'internet'
  const now = new Date().toISOString()
  const assets = []
  const findings = []

  targets.forEach((rawTarget, idx) => {
    const [hostPart, portPart] = String(rawTarget).split(':')
    const port = Number(portPart) || ports[0] || 443
    const endpoint = `${hostPart}:${port}`
    const protoId = `ast-tls-${Date.now()}-${idx}-p`
    const certId = `ast-tls-${Date.now()}-${idx}-c`
    const loc = { host: hostPart, port, endpoint, service: 'TLS Endpoint' }

    assets.push({
      asset_id: protoId,
      asset_name: endpoint,
      provider: 'network',
      asset_type: 'protocol',
      algorithm: 'ECDHE-RSA-AES256-GCM-SHA384',
      algorithm_family: 'ECC',
      key_size: 256,
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'acceptable',
      nist_quantum_level: 0,
      cryptographic_purpose: 'transport_security',
      exposure,
      affected_layer: 'network',
      evidence_source: 'tls:handshake-probe',
      collection_time: now,
      location: loc,
      protocol: {
        versions_accepted: ['TLS1.2', 'TLS1.3'],
        versions_rejected: ['SSLv2', 'SSLv3', 'TLS1.0', 'TLS1.1'],
        versions_not_tested: [],
        key_exchange: ['X25519', 'secp256r1', 'TLS13'],
        cipher_suites: ['TLS_AES_256_GCM_SHA384', 'ECDHE-RSA-AES256-GCM-SHA384'],
      },
    })

    assets.push({
      asset_id: certId,
      asset_name: `${hostPart} (Leaf Cert)`,
      provider: 'network',
      asset_type: 'certificate',
      algorithm: 'RSA-2048',
      algorithm_family: 'RSA',
      key_size: 2048,
      signature_algorithm: 'SHA256withRSA',
      quantum_classification: 'quantum_vulnerable',
      classical_status: 'acceptable',
      nist_quantum_level: 0,
      cryptographic_purpose: 'authentication',
      exposure,
      affected_layer: 'network',
      evidence_source: 'tls:certificate-chain',
      collection_time: now,
      validity_end: isoDaysFromNow(180),
      location: loc,
      certificate_metadata: {
        is_ca: false,
        chain_position: 0,
        subject: `CN=${hostPart}`,
        issuer: 'CN=Trusted TLS Authority',
        public_key_algorithm: 'RSA',
        public_key_size: 2048,
        signature_algorithm: 'sha256WithRSAEncryption',
        not_after: isoDaysFromNow(180),
        subject_alternative_names: [hostPart],
      },
      attributes: { chain_trusted: true },
    })

    findings.push({
      finding_id: `fnd-tls-${Date.now()}-${idx}`,
      finding_name: 'Classical-Only Key Exchange & RSA-2048 Leaf Certificate',
      severity: 'high',
      provider: 'network',
      affected_layer: 'network',
      cwe: 'CWE-327',
      description: `${endpoint} negotiates classical ECDHE/RSA without post-quantum hybrid key exchange (ML-KEM).`,
      recommendation: 'Enable hybrid X25519MLKEM768 key exchange for TLS 1.3 and plan ML-DSA certificate migration.',
      location: loc,
      affected_asset: { asset_id: protoId, asset_name: endpoint },
    })
  })

  return { assets, findings }
}

function recordAudit(state, action, targetType, targetId, details) {
  state.auditLogs.unshift({
    id: `log-${Date.now()}`,
    at: new Date().toISOString(),
    action,
    user_email: 'workspace@QuantumCyberSafe.io',
    target_type: targetType,
    target_id: targetId,
    details,
  })
}

export const mockApi = {
  async systemStatus() {
    return { status: 'ok', mode: 'standalone' }
  },

  async overview(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    return computeOverviewForScan(state, scan)
  },

  async listScans(query = {}) {
    const state = loadState()
    const list = state.scans.map((s) => ({
      id: s.id,
      name: s.name,
      configuration_id: s.configuration_id,
      status: s.status,
      progress_pct: s.progress_pct,
      providers: s.providers,
      totals: s.totals,
      started_at: s.started_at,
      created_at: s.created_at,
      finished_at: s.finished_at,
      error_summary: s.error_summary || null,
    }))
    return paginate(list, query.page, query.page_size)
  },

  async getScan(id) {
    const state = loadState()
    const s = findScan(state, id)
    if (!s) throw new Error(`Scan ${id} not found`)
    return {
      id: s.id,
      name: s.name,
      configuration_id: s.configuration_id,
      status: s.status,
      progress_pct: s.progress_pct,
      providers: s.providers,
      totals: s.totals,
      started_at: s.started_at,
      created_at: s.created_at,
      finished_at: s.finished_at,
    }
  },

  async scanStatus(id) {
    const state = loadState()
    const s = findScan(state, id)
    if (!s) throw new Error(`Scan ${id} not found`)
    return {
      id: s.id,
      status: s.status,
      phase: s.phase || s.status,
      progress_pct: s.progress_pct ?? 100,
      started_at: s.started_at,
      finished_at: s.finished_at,
      duration_seconds: s.duration_seconds ?? 4.2,
      provider_runs: s.provider_runs || [],
      history: s.history || [],
    }
  },

  async createScan(payload = {}) {
    const state = loadState()
    const now = new Date().toISOString()
    const id = `scan-${Date.now()}`
    const isTls = payload.options?.kind === 'tls_scanner'

    let assets
    let findings
    let providers
    let providerRuns

    if (isTls) {
      const built = buildTlsScanAssetsAndFindings(payload)
      assets = built.assets
      findings = built.findings
      providers = ['network']
      providerRuns = [
        {
          provider: 'network',
          label: 'tls-scanner',
          status: 'success',
          resources_discovered: assets.filter((a) => a.asset_type === 'protocol').length,
          resources_inspected: assets.filter((a) => a.asset_type === 'protocol').length,
          resources_unsupported: 0,
          resources_inaccessible: 0,
          assets_found: assets.length,
          message: null,
        },
      ]
    } else {
      assets = makeInitialAssets()
      findings = makeInitialFindings(assets)
      const cfg = payload.configuration_id
        ? state.configurations.find((c) => c.id === payload.configuration_id)
        : null
      const enabledProviders = cfg ? cfg.providers.filter((p) => p.enabled) : payload.providers || []
      providers = [...new Set(enabledProviders.map((p) => p.provider))]
      if (!providers.length) providers = ['aws', 'azure', 'gcp', 'kubernetes', 'network']
      providerRuns = enabledProviders.map((p) => ({
        provider: p.provider,
        label: p.label,
        status: 'success',
        resources_discovered: 12,
        resources_inspected: 12,
        assets_found: assets.filter((a) => a.provider === p.provider).length || 2,
        message: null,
      }))
    }

    const scan = {
      id,
      name: payload.name || 'On-demand CBOM scan',
      configuration_id: payload.configuration_id || null,
      status: 'completed',
      phase: 'completed',
      progress_pct: 100,
      providers,
      started_at: now,
      created_at: now,
      finished_at: now,
      duration_seconds: isTls ? 2.4 : 6.8,
      totals: { assets: assets.length, findings: findings.length },
      assets,
      findings,
      provider_runs: providerRuns,
      history: [{ at: now, message: 'Scan completed.' }],
    }

    state.scans.unshift(scan)
    recordAudit(state, 'scan.create', 'scan', id, { providers, status: 'completed' })
    saveState(state)
    return {
      id: scan.id,
      name: scan.name,
      configuration_id: scan.configuration_id,
      status: scan.status,
      progress_pct: scan.progress_pct,
      providers: scan.providers,
      totals: scan.totals,
      started_at: scan.started_at,
      created_at: scan.created_at,
      finished_at: scan.finished_at,
    }
  },

  async cancelScan(id) {
    const state = loadState()
    const s = findScan(state, id)
    if (s && s.status !== 'completed') {
      s.status = 'cancelled'
      s.finished_at = new Date().toISOString()
      recordAudit(state, 'scan.cancel', 'scan', id, { status: 'cancelled' })
      saveState(state)
    }
    return { id, status: s?.status || 'cancelled' }
  },

  async assets(scanId, query = {}) {
    const state = loadState()
    const scan = findScan(state, scanId)
    let list = scan?.assets ? [...scan.assets] : []

    if (query.quantum_classification) {
      list = list.filter((a) => a.quantum_classification === query.quantum_classification)
    }
    if (query.asset_type) {
      list = list.filter((a) => a.asset_type === query.asset_type)
    }
    if (query.provider) {
      list = list.filter((a) => a.provider === query.provider)
    }
    if (query.q) {
      const q = String(query.q).toLowerCase()
      list = list.filter((a) =>
        [a.asset_name, a.algorithm, a.algorithm_family, a.provider, a.location?.service, a.location?.host]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      )
    }

    return paginate(list, query.page, query.page_size)
  },

  async findings(scanId, query = {}) {
    const state = loadState()
    const scan = findScan(state, scanId)
    let list = scan?.findings ? [...scan.findings] : []

    if (query.asset_id) {
      list = list.filter((f) => f.affected_asset?.asset_id === query.asset_id)
    }
    if (query.severity) {
      list = list.filter((f) => f.severity === query.severity)
    }
    if (query.provider) {
      list = list.filter((f) => f.provider === query.provider)
    }
    if (query.q) {
      const q = String(query.q).toLowerCase()
      list = list.filter((f) =>
        [f.finding_name, f.description, f.recommendation, f.affected_asset?.asset_name, f.provider]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      )
    }

    list.sort((a, b) => (SEVERITY_RANK[b.severity] ?? 0) - (SEVERITY_RANK[a.severity] ?? 0))
    return paginate(list, query.page, query.page_size)
  },

  async pqReadiness(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    return computeOverviewForScan(state, scan).readiness
  },

  async listConfigurations(query = {}) {
    const state = loadState()
    return paginate(state.configurations, query.page, query.page_size || 100)
  },

  async getConfiguration(id) {
    const state = loadState()
    const cfg = state.configurations.find((c) => c.id === id)
    if (!cfg) throw new Error(`Configuration ${id} not found`)
    return cfg
  },

  async createConfiguration(payload) {
    const state = loadState()
    const now = new Date().toISOString()
    const cfg = {
      id: `cfg-${Date.now()}`,
      name: payload.name,
      description: payload.description || '',
      options: payload.options || {},
      providers: (payload.providers || []).map((p, i) => ({
        ...p,
        id: p.id || `prv-${Date.now()}-${i}`,
        credentials_configured: Boolean(p.credentials && Object.keys(p.credentials).length),
        credentials_last_validated_at: now,
      })),
    }
    state.configurations.push(cfg)
    recordAudit(state, 'configuration.create', 'configuration', cfg.id, {
      providers: cfg.providers.map((p) => p.provider),
    })
    saveState(state)
    return cfg
  },

  async updateConfiguration(id, payload) {
    const state = loadState()
    const idx = state.configurations.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error(`Configuration ${id} not found`)
    const existing = state.configurations[idx]
    const prevById = Object.fromEntries((existing.providers || []).map((p) => [p.id, p]))
    const providers = (payload.providers || []).map((p, i) => {
      const prev = p.id ? prevById[p.id] : null
      const hasNewSecrets = Boolean(p.credentials && Object.keys(p.credentials).length)
      return {
        ...prev,
        ...p,
        id: p.id || `prv-${Date.now()}-${i}`,
        credentials_configured: hasNewSecrets || Boolean(prev?.credentials_configured),
        credentials_last_validated_at: hasNewSecrets ? new Date().toISOString() : prev?.credentials_last_validated_at,
      }
    })
    const updated = { ...existing, ...payload, providers }
    state.configurations[idx] = updated
    recordAudit(state, 'configuration.update', 'configuration', id, {
      providers: providers.map((p) => p.provider),
    })
    saveState(state)
    return updated
  },

  async deleteConfiguration(id) {
    const state = loadState()
    state.configurations = state.configurations.filter((c) => c.id !== id)
    recordAudit(state, 'configuration.delete', 'configuration', id, {})
    saveState(state)
    return null
  },

  async validateCredentials(body = {}) {
    const state = loadState()
    const targetId = body.configuration_id || body.provider_config_id || 'inline'
    recordAudit(state, 'credentials.validate', 'configuration', targetId, { status: 'valid' })
    saveState(state)
    return {
      ok: true,
      valid: true,
      status: 'valid',
      message: 'Connection verified in standalone workspace mode.',
      checked_at: new Date().toISOString(),
    }
  },

  async auditLogs(query = {}) {
    const state = loadState()
    let list = [...state.auditLogs]
    if (query.action) {
      list = list.filter((e) => e.action.startsWith(query.action))
    }
    return paginate(list, query.page, query.page_size || 50)
  },
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  return filename
}

export const mockReports = {
  async cbom(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    const doc = {
      bomFormat: 'CycloneDX',
      specVersion: '1.6',
      serialNumber: `urn:uuid:${scan?.id || 'quantumcybersafe-cbom'}`,
      version: 1,
      metadata: {
        timestamp: scan?.finished_at || new Date().toISOString(),
        tools: [{ vendor: 'QuantumCyberSafe', name: 'CBOM Discovery Engine', version: '2.0.0' }],
      },
      components: (scan?.assets || []).map((a) => ({
        type: 'cryptographic-asset',
        'bom-ref': a.asset_id,
        name: a.asset_name,
        cryptoProperties: {
          assetType: a.asset_type,
          algorithmProperties: {
            primitive: a.algorithm_family || a.algorithm,
            parameterSetIdentifier: String(a.key_size || ''),
            classicalSecurityLevel: a.key_size || undefined,
            nistQuantumSecurityLevel: a.nist_quantum_level ?? 0,
          },
        },
      })),
    }
    return triggerDownload('cbom.cdx.json', JSON.stringify(doc, null, 2), 'application/json')
  },

  async summary(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    const ov = computeOverviewForScan(state, scan)
    return triggerDownload('summary.json', JSON.stringify(ov, null, 2), 'application/json')
  },

  async findingsCsv(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = (scan?.findings || []).map((f) =>
      [f.finding_id, f.severity, f.finding_name, f.provider, f.affected_asset?.asset_name, f.description, f.recommendation]
        .map(esc)
        .join(',')
    )
    const csv = ['ID,Severity,Title,Provider,Asset,Description,Recommendation', ...rows].join('\n')
    return triggerDownload('cbom-findings.csv', csv, 'text/csv;charset=utf-8;')
  },

  async findingsJson(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    return triggerDownload('cbom-findings.json', JSON.stringify(scan?.findings || [], null, 2), 'application/json')
  },

  async html(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    const ov = computeOverviewForScan(state, scan)
    const rows = (scan?.findings || [])
      .map(
        (f) =>
          `<tr><td>${f.severity.toUpperCase()}</td><td>${f.finding_name}</td><td>${f.affected_asset?.asset_name || ''}</td><td>${f.recommendation || ''}</td></tr>`
      )
      .join('')
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>QuantumCyberSafe Report</title><style>body{font-family:system-ui,sans-serif;max-width:960px;margin:40px auto;padding:0 20px;color:#0f172a}h1{color:#0b2249}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;font-size:13px}th{background:#f1f5f9}</style></head><body><h1>QuantumCyberSafe CBOM &amp; PQC Report</h1><p><strong>Scan:</strong> ${ov.scan?.name || scanId} &bull; <strong>PQ Readiness:</strong> ${ov.readiness?.pq_migration_readiness_pct ?? 0}% &bull; <strong>Assets:</strong> ${ov.kpis?.total_assets?.value ?? 0}</p><table><thead><tr><th>Severity</th><th>Finding</th><th>Asset</th><th>Recommendation</th></tr></thead><tbody>${rows}</tbody></table></body></html>`
    const win = window.open('', '_blank')
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    if (win) win.location.href = url
    else window.location.href = url
    return 'report.html'
  },
}
