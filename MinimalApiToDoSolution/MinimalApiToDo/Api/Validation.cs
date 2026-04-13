using System.ComponentModel.DataAnnotations;

public class FutureDateAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        if (value is DateTime dateTime)
        {
            var date = DateOnly.FromDateTime(dateTime);
            if (date < DateOnly.FromDateTime(DateTime.Now))
            {
                return new ValidationResult("When creating a task, the due date cannot be in the past.");
            }
        }
        return ValidationResult.Success;
    }
}