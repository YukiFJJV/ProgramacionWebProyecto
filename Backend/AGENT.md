# Implementación de Endpoints `POST`, `PUT` y `DELETE` para `Laboratory` (Clean Architecture + CQRS)

## Objetivo

Implementar los endpoints **`POST`**, **`PUT`** y **`DELETE`** para la entidad **`Laboratory`** (`laboratory_id`, `phone_id` opcional y `name`), siguiendo estrictamente **Clean Architecture**, el patrón **CQRS** del proyecto y la estructura de carpetas existente en **PsyLink** (`.NET 10`, MediatR, FluentValidation, EF Core + PostgreSQL).

El proyecto debe compilar sin errores al ejecutar `dotnet build`.

---

## Reglas obligatorias antes de modificar código

1. **Inspecciona el repositorio real primero:** Revisa entidades existentes en `PsyLink.Domain`, interfaces/implementaciones de repositorios en `PsyLink.Application` e `PsyLink.Infrastructure`, configuraciones de EF Core (`IEntityTypeConfiguration` / `ApplicationDbContext`), excepciones de aplicación (`NotFoundException`, `BusinessRuleException`, etc.), behaviors del pipeline (`LoggingBehavior`, `ValidationBehavior`, `AuthorizationBehavior`, `TransactionBehavior`) y controladores en `PsyLink.API`.
2. **Respeta nombres, convenciones y namespaces del proyecto:** Adapta nombres de clases, propiedades o namespaces si en el dominio ya existe `Laboratory` o un repositorio/configuración similar.
3. **No rompas funcionalidad existente:** Mantén los behaviors de MediatR, validaciones, manejo centralizado de errores (`ApiExceptionHandler`) y filtros/reglas de persistencia vigentes.

---

## Estructura de carpetas requerida

Respeta este árbol en `PsyLink.Application` y su correspondiente controlador en `PsyLink.API`:

```text
PsyLink.Application/
└── Features/
    └── Laboratories/
        ├── DTOs/
        │   ├── CreateLaboratoryRequestDto.cs
        │   ├── UpdateLaboratoryRequestDto.cs
        │   └── LaboratoryResponseDto.cs
        ├── Validators/
        │   ├── CreateLaboratoryCommandValidator.cs
        │   ├── UpdateLaboratoryCommandValidator.cs
        │   └── DeleteLaboratoryCommandValidator.cs
        └── Services/
            ├── Commands/
            │   ├── CreateLaboratoryCommand.cs
            │   ├── UpdateLaboratoryCommand.cs
            │   └── DeleteLaboratoryCommand.cs
            └── Handlers/
                ├── CreateLaboratory/
                │   └── CreateLaboratoryHandler.cs
                ├── UpdateLaboratory/
                │   └── UpdateLaboratoryHandler.cs
                └── DeleteLaboratory/
                    └── DeleteLaboratoryHandler.cs

PsyLink.API/
└── Controllers/
    └── LaboratoriesController.cs
