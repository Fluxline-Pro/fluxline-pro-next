'use strict';

/**
 * Client IP for rate limiting, and the daily-salted hash it is stored under.
 *
 * WHICH IP (review finding R-02): the LEFT-most X-Forwarded-For entry is
 * whatever the client sent, so keying on it let a caller rotate it for a fresh
 * bucket on every request. The platform edge APPENDS the address it saw (Azure
 * Front Door documents this; Static Web Apps documents no client-IP header),
 * so only the RIGHT-most hop is trusted. Headers such as x-client-ip or
 * x-azure-clientip are ignored: a client can send them too.
 * `AI_CLIENT_IP_HEADER` can name another header once a deploy-time probe shows
 * a better one. A missing or unparseable value falls into one shared
 * `unknown` bucket, which only makes limits stricter.
 *
 * STORAGE: raw IPs are never stored or logged. Counters are keyed by
 * HMAC-SHA256(ip) under a key derived from AI_QUOTA_IP_SALT and the UTC day,
 * so hashes from different days cannot be linked to each other.
 */

const crypto = require('crypto');
const net = require('net');

const UNKNOWN_IP = 'unknown';
const DEFAULT_HEADER = 'x-forwarded-for';

/** Strips an IPv4 `:port`, IPv6 `[…]:port` brackets, and validates the result. */
function normalizeIp(value) {
  let candidate = String(value || '').trim();
  const bracketed = candidate.match(/^\[([^\]]+)\](?::\d+)?$/);
  if (bracketed) candidate = bracketed[1];
  else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(candidate))
    candidate = candidate.split(':')[0];
  return net.isIP(candidate) ? candidate.toLowerCase() : null;
}

/** Expands an IPv6 address to its 8 hextets. */
function expandIpv6(ip) {
  const [head, tail = ''] = ip.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const missing = ip.includes('::') ? 8 - left.length - right.length : 0;
  return [...left, ...Array(missing).fill('0'), ...right].map((h) =>
    h.padStart(4, '0')
  );
}

/**
 * The rate-limit bucket for an address. One client usually holds a whole
 * IPv6 /64 and can rotate within it for free, so IPv6 is bucketed by its /64;
 * IPv4-mapped IPv6 (::ffff:a.b.c.d) is folded back to IPv4.
 */
function rateLimitBucket(ip) {
  if (net.isIPv4(ip)) return ip;
  const mapped = ip.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i);
  if (mapped && net.isIPv4(mapped[1])) return mapped[1];
  if (!net.isIPv6(ip) || /\./.test(ip)) return ip;
  return `${expandIpv6(ip).slice(0, 4).join(':')}::/64`;
}

function getClientIp(req) {
  const headerName = String(process.env.AI_CLIENT_IP_HEADER || DEFAULT_HEADER)
    .trim()
    .toLowerCase();
  const raw = req?.headers?.[headerName];
  if (typeof raw !== 'string' || !raw.trim()) return UNKNOWN_IP;
  const hops = raw
    .split(',')
    .map((hop) => hop.trim())
    .filter(Boolean);
  const ip = normalizeIp(hops[hops.length - 1]);
  return ip ? rateLimitBucket(ip) : UNKNOWN_IP;
}

/** Hex HMAC of the IP under a key that changes every UTC day. */
function hashIp(ip, day, salt) {
  const dailyKey = crypto
    .createHmac('sha256', salt)
    .update(`ip:${day}`)
    .digest();
  return crypto
    .createHmac('sha256', dailyKey)
    .update(ip)
    .digest('hex')
    .slice(0, 32);
}

module.exports = {
  getClientIp,
  hashIp,
  normalizeIp,
  rateLimitBucket,
  UNKNOWN_IP,
};
