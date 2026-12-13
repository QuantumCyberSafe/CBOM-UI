// Connector catalog: mirrors the backend provider schemas (QuantumCyberSafecbom/app/schemas/providers.py).
// Field kinds: 'setting' (stored as plain JSON) or 'credential' (encrypted server-side, never returned).
// Field types: text | password | textarea | list (comma/newline separated) | number | numlist | select |
//              multiselect | bool | repos (list of https git URLs -> [{url}])

const FIXTURE = {
  label: 'Offline demo data',
  help: 'Synthetic fixture data shipped with QuantumCyberSafe. No cloud access. Only works when the server has ENABLE_FIXTURE_PROVIDERS=true.',
  fields: [],
}

export const PROVIDER_CATALOG = {
  aws: {
    name: 'Amazon Web Services',
    short: 'AWS',
    logoId: 'conn-aws',
    category: 'Cloud',
    description: 'KMS keys, ACM and IAM server certificates, ELBv2 listeners and CloudFront TLS policies.',
    permissions: 'Read-only IAM policy: kms:List*/Describe*/GetKeyRotationStatus, acm:List*/Describe*, elasticloadbalancing:Describe*, cloudfront:List*/Get*, iam:ListServerCertificates/GetServerCertificate, sts:GetCallerIdentity.',
    settings: [
      { key: 'regions', label: 'Regions', type: 'list', required: true, default: ['us-east-1'], placeholder: 'us-east-1, eu-west-1' },
      {
        key: 'components',
        label: 'Services to scan',
        type: 'multiselect',
        default: ['kms', 'acm', 'elbv2', 'cloudfront', 'iam_server_certificates'],
        options: [
          ['kms', 'KMS keys'],
          ['acm', 'ACM certificates'],
          ['elbv2', 'Load balancers (ELBv2)'],
          ['cloudfront', 'CloudFront'],
          ['iam_server_certificates', 'IAM server certificates'],
        ],
      },
    ],
    authMethods: {
      access_keys: {
        label: 'Access keys (IAM user)',
        fields: [
          { key: 'access_key_id', label: 'Access key ID', kind: 'credential', type: 'text', required: true, placeholder: 'AKIA…' },
          { key: 'secret_access_key', label: 'Secret access key', kind: 'credential', type: 'password', required: true },
          { key: 'session_token', label: 'Session token (temporary credentials only)', kind: 'credential', type: 'password' },
        ],
      },
      assume_role: {
        label: 'Assume IAM role',
        help: 'The backend assumes this role using its own AWS identity (environment / instance profile) or the access keys below.',
        fields: [
          { key: 'role_arn', label: 'Role ARN', kind: 'setting', type: 'text', required: true, placeholder: 'arn:aws:iam::123456789012:role/QuantumCyberSafeReadOnly' },
          { key: 'external_id', label: 'External ID', kind: 'credential', type: 'password' },
          { key: 'access_key_id', label: 'Base access key ID (optional)', kind: 'credential', type: 'text' },
          { key: 'secret_access_key', label: 'Base secret access key (optional)', kind: 'credential', type: 'password' },
        ],
      },
      profile: {
        label: 'Named profile on the server',
        help: 'Uses ~/.aws/credentials on the machine running the QuantumCyberSafe backend.',
        fields: [{ key: 'profile_name', label: 'Profile name', kind: 'setting', type: 'text', required: true }],
      },
      default_chain: {
        label: 'Server default credentials',
        help: 'Environment variables, instance profile or SSO session of the QuantumCyberSafe backend host.',
        fields: [],
      },
      fixture: FIXTURE,
    },
  },
  azure: {
    name: 'Microsoft Azure',
    short: 'AZ',
    logoId: 'conn-azure',
    category: 'Cloud',
    description: 'Key Vault & Managed HSM keys/certificates, Storage, App Service, SQL and Application Gateway TLS.',
    permissions: 'Reader role on the subscriptions, plus Key Vault "Key Vault Reader" / list+get permissions on keys, certificates and secrets metadata.',
    settings: [
      { key: 'subscription_ids', label: 'Subscription IDs', type: 'list', placeholder: 'Empty = all subscriptions visible to the identity' },
      { key: 'resource_groups', label: 'Resource groups (optional filter)', type: 'list' },
      { key: 'key_vault_names', label: 'Key Vault names (optional)', type: 'list' },
      {
        key: 'components',
        label: 'Services to scan',
        type: 'multiselect',
        default: ['key_vault', 'managed_hsm', 'storage', 'app_service', 'sql', 'application_gateway'],
        options: [
          ['key_vault', 'Key Vault'],
          ['managed_hsm', 'Managed HSM'],
          ['storage', 'Storage accounts'],
          ['app_service', 'App Service'],
          ['sql', 'Azure SQL'],
          ['application_gateway', 'Application Gateway'],
        ],
      },
    ],
    authMethods: {
      service_principal: {
        label: 'Service principal',
        fields: [
          { key: 'tenant_id', label: 'Tenant ID', kind: 'credential', type: 'text', required: true, placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
          { key: 'client_id', label: 'Client (application) ID', kind: 'credential', type: 'text', required: true },
          { key: 'client_secret', label: 'Client secret', kind: 'credential', type: 'password', required: true },
        ],
      },
      azure_cli: { label: 'Azure CLI login on the server', help: 'Uses `az login` of the QuantumCyberSafe backend host.', fields: [] },
      managed_identity: { label: 'Managed identity', help: 'When the backend runs in Azure.', fields: [] },
      default: { label: 'Server default credentials', help: 'DefaultAzureCredential chain of the backend host.', fields: [] },
      fixture: FIXTURE,
    },
  },
  gcp: {
    name: 'Google Cloud',
    short: 'GCP',
    logoId: 'conn-gcp',
    category: 'Cloud',
    description: 'Cloud KMS key rings, keys and key versions (algorithm, protection level, rotation).',
    permissions: 'roles/cloudkms.viewer on the projects.',
    settings: [
      { key: 'project_ids', label: 'Project IDs', type: 'list', required: true, placeholder: 'my-project-123' },
      { key: 'locations', label: 'KMS locations', type: 'list', default: ['global'], placeholder: 'global, us-east1' },
    ],
    authMethods: {
      service_account: {
        label: 'Service account key (JSON)',
        fields: [
          { key: 'service_account_json', label: 'Service account JSON', kind: 'credential', type: 'textarea', required: true, file: '.json', placeholder: '{ "type": "service_account", … }' },
        ],
      },
      application_default: { label: 'Application default credentials on the server', fields: [] },
      fixture: FIXTURE,
    },
  },
  snowflake: {
    name: 'Snowflake',
    short: 'SF',
    logoId: 'conn-snowflake',
    category: 'Data platform',
    description: 'Network/auth policies, key-pair users, encryption and TLS settings of the account.',
    permissions: 'A role with access to SNOWFLAKE.ACCOUNT_USAGE views and SHOW privileges.',
    settings: [
      { key: 'account', label: 'Account identifier', type: 'text', required: true, placeholder: 'orgname-accountname' },
      { key: 'user', label: 'User', type: 'text', required: true },
      { key: 'role', label: 'Role', type: 'text' },
      { key: 'warehouse', label: 'Warehouse', type: 'text' },
    ],
    authMethods: {
      key_pair: {
        label: 'Key pair',
        fields: [
          { key: 'private_key_pem', label: 'Private key (PEM)', kind: 'credential', type: 'textarea', required: true, file: '.pem,.p8,.key', placeholder: '-----BEGIN PRIVATE KEY-----' },
          { key: 'private_key_passphrase', label: 'Key passphrase', kind: 'credential', type: 'password' },
        ],
      },
      password: {
        label: 'Password',
        fields: [{ key: 'password', label: 'Password', kind: 'credential', type: 'password', required: true }],
      },
      oauth: {
        label: 'OAuth token',
        fields: [{ key: 'oauth_token', label: 'OAuth token', kind: 'credential', type: 'password', required: true }],
      },
      fixture: FIXTURE,
    },
  },
  kubernetes: {
    name: 'Kubernetes',
    short: 'K8s',
    logoId: 'conn-k8s',
    category: 'Cloud',
    description: 'TLS secrets, cert-manager certificates, ingress TLS and service-mesh mTLS settings.',
    permissions: 'Read-only ClusterRole: get/list secrets (metadata), ingresses, certificates.cert-manager.io.',
    settings: [
      { key: 'cluster_name', label: 'Cluster name (display)', type: 'text' },
      { key: 'contexts', label: 'kubeconfig contexts', type: 'list', placeholder: 'Empty = current context' },
      { key: 'namespaces', label: 'Namespaces', type: 'list', placeholder: 'Empty = all namespaces' },
    ],
    authMethods: {
      kubeconfig: {
        label: 'kubeconfig file',
        fields: [{ key: 'kubeconfig_yaml', label: 'kubeconfig (YAML)', kind: 'credential', type: 'textarea', required: true, file: '.yaml,.yml,.conf,*' }],
      },
      default_kubeconfig: { label: 'kubeconfig of the server', fields: [] },
      in_cluster: { label: 'In-cluster service account', fields: [] },
      fixture: FIXTURE,
    },
  },
  network: {
    name: 'Network / TLS endpoints',
    short: 'NET',
    logoId: 'conn-cloudflare',
    category: 'Network',
    description: 'Active TLS and SSH handshakes: protocol versions, cipher suites, certificates, host keys.',
    permissions: 'No credentials. Targets must be reachable from the QuantumCyberSafe backend host.',
    settings: [
      { key: 'targets', label: 'Targets', type: 'list', required: true, placeholder: 'api.example.com, 10.0.0.0/28, host:8443' },
      { key: 'tls_ports', label: 'TLS ports', type: 'numlist', default: [443] },
      { key: 'ssh_ports', label: 'SSH ports', type: 'numlist', default: [22] },
      { key: 'exposure', label: 'Exposure', type: 'select', default: 'unknown', options: [['internet', 'Internet-facing'], ['internal', 'Internal'], ['unknown', 'Unknown']] },
    ],
    authMethods: { none: { label: 'No credentials', fields: [] }, fixture: FIXTURE },
  },
  database: {
    name: 'Database (PostgreSQL / MySQL)',
    short: 'DB',
    logoId: null,
    category: 'Data platform',
    description: 'Server TLS configuration, password hashing and encryption settings.',
    permissions: 'A read-only login (e.g. pg_read_all_settings / PROCESS-less MySQL user).',
    settings: [
      { key: 'engine', label: 'Engine', type: 'select', required: true, default: 'postgresql', options: [['postgresql', 'PostgreSQL'], ['mysql', 'MySQL']] },
      { key: 'host', label: 'Host', type: 'text', required: true },
      { key: 'port', label: 'Port', type: 'number' },
      { key: 'database', label: 'Database', type: 'text' },
      { key: 'username', label: 'Username', type: 'text', required: true },
      { key: 'require_tls_for_scan', label: 'Require TLS for the scan connection', type: 'bool', default: true },
    ],
    authMethods: {
      password: { label: 'Password', fields: [{ key: 'password', label: 'Password', kind: 'credential', type: 'password', required: true }] },
      fixture: FIXTURE,
    },
  },
  host: {
    name: 'Server / host files',
    short: 'HOST',
    logoId: null,
    category: 'Infrastructure',
    description: 'Certificates, keys, SSH and web-server crypto configuration files over SFTP.',
    permissions: 'SSH read access to the listed paths. Local scanning is limited to SCAN_ALLOWED_LOCAL_ROOTS.',
    settings: [
      { key: 'host', label: 'Host', type: 'text', placeholder: 'Empty = backend host (local paths)' },
      { key: 'port', label: 'SSH port', type: 'number', default: 22 },
      { key: 'username', label: 'SSH username', type: 'text' },
      { key: 'known_host_key', label: 'Expected host key', type: 'text', placeholder: 'ssh-ed25519 AAAA…' },
      { key: 'paths', label: 'Paths', type: 'list', default: ['/etc/ssl', '/etc/pki', '/etc/ssh', '/etc/nginx'] },
    ],
    authMethods: {
      ssh_key: {
        label: 'SSH private key',
        fields: [
          { key: 'ssh_private_key', label: 'Private key', kind: 'credential', type: 'textarea', required: true, file: '*' },
          { key: 'ssh_private_key_passphrase', label: 'Key passphrase', kind: 'credential', type: 'password' },
        ],
      },
      ssh_password: { label: 'SSH password', fields: [{ key: 'ssh_password', label: 'Password', kind: 'credential', type: 'password', required: true }] },
      local: { label: 'Local paths on the server', fields: [] },
      fixture: FIXTURE,
    },
  },
  application: {
    name: 'Source code repositories',
    short: 'GIT',
    logoId: 'conn-git',
    category: 'Code',
    description: 'Cryptographic API usage, hard-coded algorithms and crypto library dependencies in code.',
    permissions: 'Read access to the repositories (token for private repos).',
    settings: [
      { key: 'git_repositories', label: 'Git repositories (https URLs)', type: 'repos', placeholder: 'https://github.com/org/repo' },
      { key: 'local_paths', label: 'Local paths on the server', type: 'list' },
    ],
    authMethods: {
      none: { label: 'Public repositories / local paths', fields: [] },
      git_token: { label: 'Access token', fields: [{ key: 'git_token', label: 'Git access token', kind: 'credential', type: 'password', required: true }] },
      fixture: FIXTURE,
    },
  },
}

// Settings that make the offline fixture data match (same as the backend's own fixture tests).
const DEMO_SETTINGS = {
  azure: { subscription_ids: ['00000000-1111-2222-3333-444444444444'] },
  aws: { regions: ['us-east-1', 'eu-west-1'] },
  gcp: { project_ids: ['QuantumCyberSafe-demo-prod', 'QuantumCyberSafe-demo-analytics'], locations: ['global', 'us-east1'] },
  snowflake: { account: 'QuantumCyberSafe_demo' },
  network: {
    targets: ['10.20.0.10', '10.20.0.11', '10.20.0.12:8443', '10.20.0.20:22', '10.20.0.30'],
    tls_ports: [443],
    ssh_ports: [22],
    exposure: 'internal',
  },
  host: { host: 'bastion-01.internal', paths: ['/etc/ssl', '/etc/pki', '/etc/ssh', '/etc/nginx', '/etc/postgresql', '/opt/app'] },
  application: {},
  kubernetes: { cluster_name: 'aks-prod-eastus' },
  database: { engine: 'postgresql', host: 'pg-prod-01.internal.example', database: 'payments', username: 'cbom_reader' },
}

export const PROVIDER_ORDER = ['aws', 'azure', 'gcp', 'kubernetes', 'snowflake', 'database', 'network', 'host', 'application']

export const MANAGED_CONFIG_NAME = 'QuantumCyberSafe connectors'
export const MANAGED_OPTION = { managed_by: 'QuantumCyberSafe-ui' }

// --------------------------------------------------------------- form values --

const toList = (v) =>
  String(v ?? '')
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean)

function settingFields(provider, authMethod) {
  const cat = PROVIDER_CATALOG[provider]
  const authFields = (cat.authMethods[authMethod]?.fields || []).filter((f) => f.kind === 'setting')
  return [...cat.settings, ...authFields]
}

function credentialFields(provider, authMethod) {
  return (PROVIDER_CATALOG[provider].authMethods[authMethod]?.fields || []).filter((f) => f.kind === 'credential')
}

export function fieldsFor(provider, authMethod) {
  return { settings: settingFields(provider, authMethod), credentials: credentialFields(provider, authMethod) }
}

/** Form state for a new connector, or for editing a saved one (ProviderConfigOut). */
export function initialForm(provider, existing) {
  const cat = PROVIDER_CATALOG[provider]
  const authMethod = existing?.auth_method || Object.keys(cat.authMethods)[0]
  const values = {}
  const all = [...cat.settings, ...Object.values(cat.authMethods).flatMap((m) => m.fields.filter((f) => f.kind === 'setting'))]
  for (const f of all) {
    const raw = existing ? existing.settings?.[f.key] : f.default
    if (f.type === 'list' || f.type === 'numlist') values[f.key] = Array.isArray(raw) ? raw.join(', ') : ''
    else if (f.type === 'repos') values[f.key] = Array.isArray(raw) ? raw.map((r) => r.url).join('\n') : ''
    else if (f.type === 'multiselect') values[f.key] = Array.isArray(raw) ? raw : f.default || []
    else if (f.type === 'bool') values[f.key] = raw ?? f.default ?? false
    else values[f.key] = raw ?? ''
  }
  return {
    provider,
    label: existing?.label || provider,
    enabled: existing?.enabled ?? true,
    authMethod,
    values,
    secrets: {},
  }
}

/** Build the backend ProviderConfigIn from form state. `existing` = saved ProviderConfigOut when editing. */
export function buildProviderConfig(form, existing) {
  const { provider, authMethod } = form
  if (authMethod === 'fixture') {
    return {
      provider,
      label: form.label.trim() || provider,
      enabled: form.enabled,
      auth_method: 'fixture',
      settings: { ...DEMO_SETTINGS[provider] },
    }
  }
  const settings = existing ? { ...existing.settings } : {}
  for (const f of settingFields(provider, authMethod)) {
    const v = form.values[f.key]
    let out
    if (f.type === 'list') out = toList(v)
    else if (f.type === 'numlist') out = toList(v).map(Number).filter((n) => Number.isInteger(n))
    else if (f.type === 'repos') out = toList(v).map((url) => ({ url }))
    else if (f.type === 'number') out = v === '' || v === null ? null : Number(v)
    else if (f.type === 'text' || f.type === 'select') out = String(v ?? '').trim() || null
    else out = v
    settings[f.key] = out
  }
  // drop nulls so backend defaults apply (and unknown keys from an older auth method don't linger)
  for (const k of Object.keys(settings)) if (settings[k] === null || settings[k] === undefined) delete settings[k]

  const cfg = { provider, label: form.label.trim() || provider, enabled: form.enabled, auth_method: authMethod, settings }
  const creds = {}
  for (const f of credentialFields(provider, authMethod)) {
    const v = form.secrets[f.key]
    if (v !== undefined && String(v).trim() !== '') creds[f.key] = f.type === 'textarea' ? String(v) : String(v).trim()
  }
  if (Object.keys(creds).length) cfg.credentials = creds
  else if (existing?.credentials_configured && existing.auth_method === authMethod) cfg.keep_credentials = true
  return cfg
}

/** A saved provider entry re-sent unchanged (keeps its stored encrypted credentials). */
export function unchangedProviderConfig(p, overrides = {}) {
  const settings = Object.fromEntries(Object.entries(p.settings || {}).filter(([, v]) => v !== null && v !== undefined))
  return {
    provider: p.provider,
    label: p.label,
    enabled: p.enabled,
    auth_method: p.auth_method,
    settings,
    ...(p.credentials_configured ? { keep_credentials: true } : {}),
    ...overrides,
  }
}

export function missingRequired(form, existing) {
  const { settings, credentials } = fieldsFor(form.provider, form.authMethod)
  const missing = []
  for (const f of settings) {
    if (!f.required) continue
    const v = form.values[f.key]
    const empty = Array.isArray(v) ? v.length === 0 : String(v ?? '').trim() === ''
    if (empty && form.authMethod !== 'fixture') missing.push(f.label)
  }
  const keeping = existing?.credentials_configured && existing.auth_method === form.authMethod
  const anySecret = credentials.some((f) => String(form.secrets[f.key] ?? '').trim() !== '')
  if (!keeping || anySecret) {
    for (const f of credentials) {
      if (f.required && String(form.secrets[f.key] ?? '').trim() === '') missing.push(f.label)
    }
  }
  return missing
}
