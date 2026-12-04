using PsyLink.Domain.Clinical;

namespace PsyLink.Infrastructure.Repositories.Clinical;

internal static class ActiveCareRelationshipQueries
{
    public static IQueryable<Patient> WithActiveCareRelationship(
        this IQueryable<Patient> patients,
        Guid? tenantId,
        Guid psychologistUserId,
        DateOnly localDate,
        TimeOnly localTime)
    {
        return patients.Where(patient =>
            (!tenantId.HasValue || patient.TenantId == tenantId.Value) &&
            patient.Appointments
                .Where(appointment =>
                    (!tenantId.HasValue || appointment.TenantId == tenantId.Value) &&
                    (!tenantId.HasValue ||
                     appointment.Psychologist.TenantId == tenantId.Value) &&
                    appointment.Status != AppointmentStatus.Cancelled &&
                    (appointment.DateAt < localDate ||
                     (appointment.DateAt == localDate &&
                      appointment.StartsAt <= localTime)))
                .OrderByDescending(appointment => appointment.DateAt)
                .ThenByDescending(appointment => appointment.StartsAt)
                .ThenByDescending(appointment => appointment.AppointmentId)
                .Select(appointment => appointment.Psychologist.UserId)
                .FirstOrDefault() == psychologistUserId);
    }
}
