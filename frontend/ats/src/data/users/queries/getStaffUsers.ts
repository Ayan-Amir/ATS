import { useQuery } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { GET, TYPE_OF } from '#/constants/generic';
import { QUERY_KEY } from '#/constants/queryKeys';
import { performRequest } from '#/services/apiClient';
import type { StaffDirectoryUser } from '#/types/users/staffDirectory.types';

async function fetchStaffUsers(role?: string): Promise<StaffDirectoryUser[]> {
  const data = await performRequest<StaffDirectoryUser>({
    method: GET,
    url: apiEndpoints.STAFF_USERS,
    params: role ? { role } : undefined,
  });
  if (Array.isArray(data)) return data as StaffDirectoryUser[];
  if (data && typeof data === TYPE_OF.OBJECT) return Object.values(data) as StaffDirectoryUser[];
  return [];
}

export function useStaffUsersQuery(role?: string, enabled = true) {
  return useQuery({
    queryKey: [QUERY_KEY.STAFF_USERS, { role }],
    queryFn: () => fetchStaffUsers(role),
    enabled,
  });
}
