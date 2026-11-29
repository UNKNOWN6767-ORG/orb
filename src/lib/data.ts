export const files = [
  "auth.ts",
  "api.ts",
  "legacy.ts",
  "ui.ts",
  "view.ts",
] as const;
export const railNames = [
  "Dead code",
  "Confidential",
  "VAPT",
  "Bugs",
  "Humanify",
] as const;
export const railDescriptions = [
  "Reveal unused or unreachable code.",
  "Review sensitive values with their contents veiled.",
  "Trace security findings to the source lines that need review.",
  "Inspect code issues alongside their context.",
  "Explore the Humanify rail in the ORB workspace.",
];
export const findings = [
  {
    id: "CWE-347",
    name: "JWT decoded, not verified",
    severity: "High",
    file: 0,
    line: 4,
    why: "Decoding reads the claims without checking the signature.",
    fix: "Verify the signature, issuer, audience and allowed algorithm before trusting claims.",
    before: "  const claims = decode(token);",
    after: "  const claims = verifyIdentityToken(token, policy);",
  },
  {
    id: "CWE-89",
    name: "SQL concatenated from request",
    severity: "High",
    file: 1,
    line: 4,
    why: "A request value enters query text directly.",
    fix: "Bind the request value as a parameter to a fixed query.",
    before: "  return db.query(buildUserQuery(req.id));",
    after: "  return db.query(lookupById, [req.id]);",
  },
  {
    id: "CWE-918",
    name: "URL taken from query",
    severity: "High",
    file: 1,
    line: 8,
    why: "A caller controls the destination of an outbound request.",
    fix: "Resolve a configured upstream by identifier and enforce the allowed destination on every redirect.",
    before: "  return client.get(req.query.url);",
    after: "  return approvedUpstream.get(req.query.serviceId);",
  },
];
export const clusters = [
  {
    name: "Edge",
    nodes: ["TLS", "HSTS", "CSP", "CORS"],
    detail: [
      "Encrypts traffic between client and host.",
      "Instructs browsers to use HTTPS.",
      "Restricts the resources a browser may load.",
      "Defines which origins may read cross-origin responses.",
    ],
  },
  {
    name: "Mail & DNS",
    nodes: ["DMARC", "SPF", "DNSSEC", "CAA"],
    detail: [
      "Defines policy for mail that fails alignment checks.",
      "Identifies authorized sending infrastructure.",
      "Authenticates signed DNS records.",
      "Specifies which authorities may issue certificates.",
    ],
  },
  {
    name: "Exposure",
    nodes: ["Cookies", "Secrets", "Forgotten hosts", "Attack paths"],
    detail: [
      "Reviews cookie scope and security attributes.",
      "Maps where sensitive values require protection.",
      "Tracks hosts that may have fallen outside routine maintenance.",
      "Connects related weaknesses for review.",
    ],
  },
];
export const stages = [
  ["Authorize", "Confirm you own the domain or have permission to assess it."],
  ["Observe", "Collect bounded HTTP, DNS and public OSINT observations."],
  ["Map", "Connect the evidence to security controls in one architecture map."],
  [
    "Grade",
    "Prioritize fixes using CVSS 3.1. The worst open finding determines the asset grade.",
  ],
  ["Retest", "Recheck a remediated control and update the assessment record."],
];
export const topics: Record<string, string> = {
  TLS: clusters[0].detail[0],
  HSTS: clusters[0].detail[1],
  CSP: clusters[0].detail[2],
  CORS: clusters[0].detail[3],
  DMARC: clusters[1].detail[0],
  DNSSEC: clusters[1].detail[2],
  Cookies: clusters[2].detail[0],
  SSRF: "Constrain outbound destinations and redirects.",
  IDOR: "Verify object-level authorization for each request.",
  JWT: "Validate signatures and claims before trusting a token.",
  OWASP: "A community of application security resources.",
  WSTG: "OWASP's Web Security Testing Guide organizes testing techniques.",
};
