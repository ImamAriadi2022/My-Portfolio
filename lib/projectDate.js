/**
 * Helper parsing, pengurutan, tahun, dan pemformatan tanggal proyek portofolio.
 */

export function getProjectDateValue(project) {
  return (
    project?.projectDate ||
    project?.project_date ||
    project?.createdAt ||
    project?.created_at ||
    ''
  );
}

export function getProjectYear(project) {
  const raw = getProjectDateValue(project);
  if (!raw) return '';
  const str = String(raw).trim();
  const yearMatch = str.match(/\b(20\d{2}|19\d{2})\b/);
  if (yearMatch) return yearMatch[1];

  const parsed = Date.parse(str);
  if (!Number.isNaN(parsed)) {
    return String(new Date(parsed).getFullYear());
  }
  return '';
}

export function getProjectSortTimestamp(project) {
  const raw = getProjectDateValue(project);
  if (!raw) return 0;

  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    const parsed = Date.parse(`${raw.trim()}T00:00:00Z`);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  const parsed = Date.parse(String(raw));
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function sortProjectsByNewest(projects = []) {
  if (!Array.isArray(projects)) return [];

  return [...projects].sort((a, b) => {
    const diff = getProjectSortTimestamp(b) - getProjectSortTimestamp(a);
    if (diff !== 0) return diff;
    return Number(b?.id || 0) - Number(a?.id || 0);
  });
}

export function formatProjectDate(value) {
  if (!value) return '';
  const str = String(value).trim();
  if (!str) return '';

  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const dateObj = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
    return dateObj.toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });
  }

  // Parse full ISO timestamps (e.g. Supabase created_at) strictly
  if (/^\d{4}-\d{2}-\d{2}[T\s]/.test(str)) {
    const parsed = Date.parse(str);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
      });
    }
  }

  return str;
}
