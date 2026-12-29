import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';

export const StaffPage: React.FC = () => {
  const { t, bi } = useLanguage();
  const { data } = useSchoolData();
  const [selectedDept, setSelectedDept] = useState('all');

  const approvedStaff = useMemo(
    () => data.staff.filter((s) => s.approved),
    [data.staff]
  );

  const departments = useMemo(
    () => Array.from(new Set(approvedStaff.map((s) => s.department.en))),
    [approvedStaff]
  );

  const filteredStaff = useMemo(
    () =>
      approvedStaff.filter(
        (s) => selectedDept === 'all' || s.department.en === selectedDept
      ),
    [approvedStaff, selectedDept]
  );

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <header className="max-w-3xl space-y-2 border-b border-sx-line pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
          {t('staff.title')}
        </h1>
        <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
          {t('staff.subtitle')}
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-sx-surface border border-sx-line w-fit">
        <button
          type="button"
          onClick={() => setSelectedDept('all')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
            selectedDept === 'all'
              ? 'bg-sx-surface-elevated text-sx-accent border border-sx-line'
              : 'text-sx-ink-muted hover:text-sx-ink'
          }`}
        >
          {t('staff.allDepartments')}
        </button>
        {departments.map((deptEn) => {
          const sample = approvedStaff.find((s) => s.department.en === deptEn);
          return (
            <button
              key={deptEn}
              type="button"
              onClick={() => setSelectedDept(deptEn)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedDept === deptEn
                  ? 'bg-sx-surface-elevated text-sx-accent border border-sx-line'
                  : 'text-sx-ink-muted hover:text-sx-ink'
              }`}
            >
              {sample ? bi(sample.department) : deptEn}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredStaff.map((member) => (
          <Link
            key={member.id}
            to={`/staff/${member.id}`}
            className="group p-6 rounded-lg bg-sx-surface-elevated border border-sx-line hover:border-sx-line-strong transition-colors flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-md bg-sx-accent-soft text-sx-accent font-serif font-semibold text-lg flex items-center justify-center shrink-0">
                {member.avatarInitials}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-xs text-sx-heritage font-medium">
                  {bi(member.department)}
                </div>
                <h2 className="font-serif text-xl font-semibold text-sx-ink group-hover:text-sx-accent transition-colors leading-snug">
                  {bi(member.name)}
                </h2>
                <p className="text-sm text-sx-ink-muted">{bi(member.designation)}</p>
              </div>
            </div>

            <p className="text-sm text-sx-ink-muted leading-relaxed line-clamp-3">
              {bi(member.bio)}
            </p>

            <div className="pt-3 border-t border-sx-line flex items-center justify-between gap-4 text-xs">
              <span className="text-sx-ink-subtle truncate">
                {member.qualificationsVerified ? t('common.verified') : t('common.pendingOffice')}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-sx-accent shrink-0">
                <span>{t('staff.viewProfile')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
