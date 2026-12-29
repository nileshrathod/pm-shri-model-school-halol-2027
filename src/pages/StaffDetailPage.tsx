import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';

export const StaffDetailPage: React.FC = () => {
  const { staffId } = useParams<{ staffId: string }>();
  const { t, bi } = useLanguage();
  const { data } = useSchoolData();

  const member = data.staff.find((s) => s.id === staffId && s.approved);

  if (!member) {
    return (
      <div className="sx-container py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-sx-ink">{t('notFound.title')}</h1>
        <Link to="/staff" className="inline-flex items-center gap-2 text-sm font-medium text-sx-accent hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>{t('nav.staff')}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <div>
        <Link
          to="/staff"
          className="inline-flex items-center gap-1.5 text-sm text-sx-ink-muted hover:text-sx-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('nav.staff')}</span>
        </Link>
      </div>

      <article className="max-w-3xl p-6 sm:p-8 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-6">
        <div className="flex items-start gap-5 border-b border-sx-line pb-6">
          <div className="w-16 h-16 rounded-md bg-sx-accent-soft text-sx-accent font-serif font-semibold text-2xl flex items-center justify-center shrink-0">
            {member.avatarInitials}
          </div>
          <div className="space-y-1">
            <div className="text-xs font-medium text-sx-heritage">{bi(member.department)}</div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-sx-ink leading-tight">
              {bi(member.name)}
            </h1>
            <p className="text-sm sm:text-base text-sx-ink-muted">{bi(member.designation)}</p>
          </div>
        </div>

        <div className="space-y-4 text-sm sm:text-base text-sx-ink leading-relaxed">
          <p>{bi(member.bio)}</p>
        </div>

        <dl className="pt-4 border-t border-sx-line divide-y divide-sx-line text-sm">
          <div className="py-3 first:pt-0">
            <dt className="text-xs text-sx-ink-subtle">Qualifications & Role Verification</dt>
            <dd className="mt-1 text-sx-ink">{bi(member.qualifications)}</dd>
          </div>
          {member.joiningYear && (
            <div className="py-3">
              <dt className="text-xs text-sx-ink-subtle">Joining Year</dt>
              <dd className="mt-1 font-mono tabular-nums text-sx-ink">{member.joiningYear}</dd>
            </div>
          )}
          {member.showEmailPublicly && member.email && (
            <div className="py-3">
              <dt className="text-xs text-sx-ink-subtle">Official Email</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${member.email}`}
                  className="inline-flex items-center gap-1.5 text-sx-accent hover:underline"
                >
                  <Mail className="w-4 h-4" />
                  <span>{member.email}</span>
                </a>
              </dd>
            </div>
          )}
        </dl>
      </article>
    </div>
  );
};
