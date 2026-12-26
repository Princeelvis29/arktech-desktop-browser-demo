'use strict';
const HOME_URL = 'arktech-home';
const FEATURES = Object.freeze(['football','news','entertainment','reading','tools']);
function isWebUrl(raw) {
  if (typeof raw !== 'string' || raw.length > 8192) return false;
  try { const u = new URL(raw); return (u.protocol === 'https:' || u.protocol === 'http:') && Boolean(u.hostname) && !u.username && !u.password; }
  catch { return false; }
}
function resolveAddress(input) {
  if (typeof input !== 'string') throw new TypeError('Address must be text');
  const value = input.trim();
  if (!value || value.toLowerCase() === HOME_URL || value.toLowerCase() === 'artech-home') return HOME_URL;
  if (value.length > 2048) throw new Error('Address too long');
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    if (!isWebUrl(value)) throw new Error('Only HTTP/HTTPS website links are supported');
    return new URL(value).href;
  }
  if (/\s/.test(value)) return `https://www.google.com/search?q=${encodeURIComponent(value)}`;
  if (/^(localhost|(?:\d{1,3}\.){3}\d{1,3}|[^\s/]+\.[^\s/]+)(?::\d+)?(?:[/?#].*)?$/i.test(value)) {
    const candidate = `https://${value}`;
    if (isWebUrl(candidate)) return new URL(candidate).href;
  }
  return `https://www.google.com/search?q=${encodeURIComponent(value)}`;
}
module.exports = { HOME_URL, FEATURES, isWebUrl, resolveAddress };
