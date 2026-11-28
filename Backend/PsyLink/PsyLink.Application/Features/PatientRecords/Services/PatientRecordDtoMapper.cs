using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Appointments.Services;
using PsyLink.Application.Features.Diagnoses.DTOs;
using PsyLink.Application.Features.Laboratories.DTOs;
using PsyLink.Application.Features.PatientRecords.DTOs;
using PsyLink.Application.Features.Patients.DTOs;
using PsyLink.Application.Features.Prescriptions.DTOs;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Pharmacy;

namespace PsyLink.Application.Features.PatientRecords.Services;

internal static class PatientRecordDtoMapper
{
    public static RecordDetailResponseDto ToDetail(
        PatientRecord record,
        IReadOnlyList<Appointment> appointments,
        int? effectiveRiskScore = null)
    {
        ArgumentNullException.ThrowIfNull(record);
        return ToDetail(
            record,
            appointments,
            record.Patient,
            record.Appointment,
            effectiveRiskScore);
    }

    public static RecordDetailResponseDto ToDetail(
        PatientRecord record,
        IReadOnlyList<Appointment> appointments,
        Patient? patient,
        Appointment? appointment) =>
        ToDetail(record, appointments, patient, appointment, null);

    private static RecordDetailResponseDto ToDetail(
        PatientRecord record,
        IReadOnlyList<Appointment> appointments,
        Patient? patient,
        Appointment? appointment,
        int? effectiveRiskScore)
    {
        ArgumentNullException.ThrowIfNull(record);

        return new RecordDetailResponseDto
        {
            RecordId = record.RecordId,
            Patient = ToPatient(patient),
            Appointment = appointment is null
                ? null
                : AppointmentDtoMapper.ToResponse(appointment),
            RiskScore = effectiveRiskScore ?? record.RiskScore,
            Appointments = (appointments ?? Array.Empty<Appointment>())
                .Where(item => item is not null)
                .Select(AppointmentDtoMapper.ToResponse)
                .ToList(),
            Diagnoses = (record.Diagnoses ?? [])
                .Where(item => item is not null)
                .Select(ToRecordDiagnosis)
                .ToList(),
            Prescriptions = (record.Prescriptions ?? [])
                .Where(item => item is not null)
                .Select(ToPrescription)
                .ToList()
        };
    }

    public static PrescriptionResponseDto ToPrescription(Prescription? prescription)
    {
        ArgumentNullException.ThrowIfNull(prescription);

        var medication = prescription.Medication
            ?? throw new InvalidOperationException(
                $"La prescripción {prescription.PrescriptionId} no tiene un medicamento cargado.");
        var laboratory = medication.Laboratory;
        var ingredients = (medication.Ingredients ?? Array.Empty<MedicationIngredient>())
            .Where(item => item is not null)
            .Select(item =>
            {
                var ingredient = item.Ingredient
                    ?? throw new InvalidOperationException(
                        $"El medicamento {medication.MedicationId} tiene un ingrediente sin cargar.");
                return new IngredientResponseDto
                {
                    IngredientId = ingredient.IngredientId,
                    Name = ingredient.Name ?? string.Empty
                };
            })
            .ToList();

        return new PrescriptionResponseDto
        {
            PrescriptionId = prescription.PrescriptionId,
            RecordId = prescription.RecordId,
            Medication = new MedicationResponseDto
            {
                MedicationId = medication.MedicationId,
                Name = medication.Name ?? string.Empty,
                Content = medication.Content,
                Presentation = medication.Presentation ?? string.Empty,
                Laboratory = laboratory is null
                    ? null
                    : new LaboratoryResponseDto(
                        laboratory.LaboratoryId,
                        laboratory.Name ?? string.Empty,
                        laboratory.Phone is null
                            ? null
                            : new PhoneNumberResponseDto
                            {
                                PhoneId = laboratory.Phone.PhoneId,
                                PhoneNumber = laboratory.Phone.Number ?? string.Empty
                            }),
                Ingredients = ingredients
            },
            Dosage = prescription.Dosage,
            Quantity = prescription.Quantity
        };
    }

    public static RecordDiagnosisResponseDto ToRecordDiagnosis(RecordDiagnosis recordDiagnosis)
    {
        ArgumentNullException.ThrowIfNull(recordDiagnosis);

        var diagnosis = recordDiagnosis.Diagnosis
            ?? throw new InvalidOperationException(
                $"El diagnóstico {recordDiagnosis.DiagnosisId} no está cargado en el expediente.");
        return new RecordDiagnosisResponseDto
        {
            RecordId = recordDiagnosis.RecordId,
            Diagnosis = new DiagnosisDetailResponseDto
            {
                DiagnosisId = diagnosis.DiagnosisId,
                Name = diagnosis.Name ?? string.Empty,
                Description = diagnosis.Description
            },
            Notes = recordDiagnosis.Notes
        };
    }

    private static PatientResponseDto ToPatient(Patient? patient)
    {
        if (patient is null)
        {
            throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                "No se encontró el paciente asociado al expediente.");
        }

        var user = patient.User
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                $"No se encontró el usuario asociado al paciente {patient.PatientId}.");
        var role = user.Role
            ?? throw new InvalidOperationException(
                $"El usuario {user.UserId} no tiene un rol cargado.");
        return new PatientResponseDto
        {
            PatientId = patient.PatientId,
            User = new UserResponseDto
            {
                UserId = user.UserId,
                TenantId = user.TenantId ?? patient.TenantId,
                Email = user.Email ?? string.Empty,
                FirstName = user.FirstName ?? string.Empty,
                LastName = user.LastName ?? string.Empty,
                Phone = user.Phone is null
                    ? null
                    : new PhoneNumberResponseDto
                    {
                        PhoneId = user.Phone.PhoneId,
                        PhoneNumber = user.Phone.Number ?? string.Empty
                    },
                Role = new RoleResponseDto
                {
                    RoleId = role.RoleId,
                    Name = role.Name ?? string.Empty
                }
            },
            BirthDate = patient.BirthDate,
            Description = patient.Description,
            Age = patient.AgeOn(DateOnly.FromDateTime(DateTime.UtcNow))
        };
    }
}
