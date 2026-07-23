import { StaffLoginPreviewAvatar } from '#/components/auth/staff-login/StaffLoginPreviewAvatar';
import { StaffLoginPreviewBadge } from '#/components/auth/staff-login/StaffLoginPreviewBadge';

export function StaffLoginReferralsPreview() {
  return (
    <div className='flex flex-col gap-2.5'>
      <div className='flex flex-col gap-1'>
        <span className='text-xs font-medium text-ink-2'>Candidate name</span>
        <div className='flex h-8 items-center rounded-btn border border-line bg-cats-white px-3 text-xs text-ink'>
          Hamza Ali
        </div>
      </div>
      <div className='flex flex-col gap-1'>
        <span className='text-xs font-medium text-ink-2'>Role</span>
        <div className='flex h-8 items-center rounded-btn border border-line bg-cats-white px-3 text-xs text-ink'>
          Backend Engineer
        </div>
      </div>
      <div className='flex h-8 w-full items-center justify-center rounded-btn bg-red text-sm font-medium text-cats-white'>
        Submit referral
      </div>
      <div className='flex items-center gap-2 rounded-card border border-line-2 bg-surface-2 px-2.5 py-2'>
        <StaffLoginPreviewAvatar initials='UB' tone='av-3' className='size-6 text-[10px]' />
        <span className='min-w-0 flex-1'>
          <span className='block text-xs font-medium text-ink'>Umer Bashir</span>
          <span className='font-sans text-[10px] text-ink-3'>Product Designer</span>
        </span>
        <StaffLoginPreviewBadge variant='success'>Referred</StaffLoginPreviewBadge>
      </div>
    </div>
  );
}
