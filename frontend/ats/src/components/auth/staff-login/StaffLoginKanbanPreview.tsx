import { StaffLoginKanbanCard } from '#/components/auth/staff-login/StaffLoginKanbanCard';

export function StaffLoginKanbanPreview() {
  return (
    <div className='grid grid-cols-3 gap-2 max-[420px]:grid-cols-2'>
      <div className='rounded-card border border-line-2 bg-surface-2 p-2'>
        <div className='mb-2 flex items-center justify-between px-0.5 font-sans text-[10px] uppercase tracking-[0.06em] text-ink-3'>
          <span>Screening</span>
          <span className='text-ink-4'>1</span>
        </div>
        <StaffLoginKanbanCard
          name='Hamza Ali '
          initials='HA'
          tone='av-1'
          score={74}
          badge='New'
          badgeVariant='neutral'
        />
      </div>
      <div className='rounded-card border border-line-2 bg-surface-2 p-2'>
        <div className='mb-2 flex items-center justify-between px-0.5 font-sans text-[10px] uppercase tracking-[0.06em] text-ink-3'>
          <span>Interview</span>
          <span className='text-ink-4'>2</span>
        </div>
        <StaffLoginKanbanCard
          name='Sadia Aslam'
          initials='SA'
          tone='av-2'
          score={91}
          scoreHighlight
          badge='Strong'
          badgeVariant='success'
          lifted
        />
        <StaffLoginKanbanCard
          name='Bilal Umer'
          initials='BU'
          tone='av-4'
          score={68}
          badge='Reviewed'
          badgeVariant='info'
        />
      </div>
      <div className='rounded-card border border-line-2 bg-surface-2 p-2 max-[420px]:hidden'>
        <div className='mb-2 flex items-center justify-between px-0.5 font-sans text-[10px] uppercase tracking-[0.06em] text-ink-3'>
          <span>Offer</span>
          <span className='text-ink-4'>1</span>
        </div>
        <StaffLoginKanbanCard
          name='Raabia Khan'
          initials='RK'
          tone='av-5'
          score={88}
          badge='Offer'
          badgeVariant='success'
        />
      </div>
    </div>
  );
}
