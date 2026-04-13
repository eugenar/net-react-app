using System.ComponentModel.DataAnnotations;

public record TodoGetDto
(
    int Id,
    string? Name,
    DateTime DueDate,
    bool IsComplete
);

public record TodoCreateDto
(
    [Required, MinLength(3)]
    string? Name,
    [Required, FutureDate(ErrorMessage = "When creating a task, the due date must be in the future.")] 
    DateTime DueDate,
    bool IsComplete
);

public record PagedResult<T>
(
    List<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages
);

public record TodoUpdateDto
(
    [Required, MinLength(3)]
    string? Name,
    [Required] 
    DateTime DueDate,
    bool IsComplete
);