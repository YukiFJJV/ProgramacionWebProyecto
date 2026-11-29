export type ScheduleWeekDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface ScheduleRequestDto {
  weekDay: ScheduleWeekDay;
  startsAt: string;
  endsAt: string;
}

export interface ScheduleResponseDto {
  scheduleId: string;
  psychologistId: string;
  weekDay: string;
  startsAt: string;
  endsAt: string;
}
