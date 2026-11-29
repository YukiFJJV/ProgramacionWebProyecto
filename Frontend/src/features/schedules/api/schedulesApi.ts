import { apiRequest } from '../../../shared/api/httpClient';
import type {
  ScheduleRequestDto,
  ScheduleResponseDto,
} from '../types/schedules';

export function updateSchedule(
  scheduleId: string,
  request: ScheduleRequestDto,
): Promise<ScheduleResponseDto> {
  return apiRequest(`/schedules/${encodeURIComponent(scheduleId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}
