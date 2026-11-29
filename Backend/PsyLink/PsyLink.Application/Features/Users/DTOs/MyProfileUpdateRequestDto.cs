namespace PsyLink.Application.Features.Users.DTOs;

public sealed record MyProfileUpdateRequestDto
{
    private string? _email;
    private string? _firstName;
    private string? _lastName;
    private DateOnly? _birthDate;

    public string? Email
    {
        get => _email;
        init { _email = value; EmailSpecified = true; }
    }

    public string? FirstName
    {
        get => _firstName;
        init { _firstName = value; FirstNameSpecified = true; }
    }

    public string? LastName
    {
        get => _lastName;
        init { _lastName = value; LastNameSpecified = true; }
    }

    public DateOnly? BirthDate
    {
        get => _birthDate;
        init { _birthDate = value; BirthDateSpecified = true; }
    }

    public bool EmailSpecified { get; private init; }
    public bool FirstNameSpecified { get; private init; }
    public bool LastNameSpecified { get; private init; }
    public bool BirthDateSpecified { get; private init; }
}
