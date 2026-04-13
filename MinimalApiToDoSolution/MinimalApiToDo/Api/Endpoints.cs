using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

public static class Endpoints
{
    public static void RegisterEndpoints(this WebApplication app)
    {
        var todos = app.MapGroup("/todos")
            .WithTags("Todos");

        todos.MapGet("/", GetTodos);
        todos.MapGet("/due/{dueDate:datetime}", GetTodosByDueDate);
        todos.MapGet("/{id}", GetTodoById).WithName(nameof(GetTodoById));
        todos.MapPost("/", CreateTodo);
        todos.MapPut("/{id}", UpdateTodoById);
        todos.MapDelete("/{id}", DeleteTodo);
    }

    static async Task<Ok<PagedResult<TodoGetDto>>> GetTodos(AppDbContext db, int page = 1, int pageSize = 10)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = db.Todos
            .AsNoTracking()
            .OrderBy(t => t.DueDate)
            .ThenBy(t => t.Id);

        var totalCount = await query.CountAsync();
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));
        var todos = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return TypedResults.Ok(new PagedResult<TodoGetDto>(
            todos.Select(MapToDto).ToList(),
            page,
            pageSize,
            totalCount,
            totalPages));
    }

    static async Task<Ok<PagedResult<TodoGetDto>>> GetTodosByDueDate(AppDbContext db, DateTime dueDate, int page = 1, int pageSize = 10)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = db.Todos
            .AsNoTracking()
            .Where(t => !t.IsComplete && t.DueDate <= dueDate)
            .OrderBy(t => t.DueDate)
            .ThenBy(t => t.Id);

        var totalCount = await query.CountAsync();
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));
        var todos = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return TypedResults.Ok(new PagedResult<TodoGetDto>(
            todos.Select(MapToDto).ToList(),
            page,
            pageSize,
            totalCount,
            totalPages));
    }

    static async Task<Results<Ok<TodoGetDto>, NotFound>> GetTodoById(int id, AppDbContext db) =>
    await db.Todos.FindAsync(id)
        is Todo todo
            ? TypedResults.Ok(MapToDto(todo))
            : TypedResults.NotFound();

    static async Task<CreatedAtRoute<TodoGetDto>> CreateTodo(TodoCreateDto todoDto, AppDbContext db)
    {
        var todo = new Todo
        {
            Name = todoDto.Name,
            DueDate = todoDto.DueDate,
            IsComplete = todoDto.IsComplete
        };
        db.Todos.Add(todo);
        await db.SaveChangesAsync();
        return TypedResults.CreatedAtRoute(MapToDto(todo), nameof(GetTodoById), new { id = todo.Id });
    }

    static async Task<Results<NoContent, NotFound>> UpdateTodoById(int id, TodoUpdateDto todoDto, AppDbContext db)
    {
        var todo = await db.Todos.FindAsync(id);
        if (todo is null)
        {
            return TypedResults.NotFound();
        }

        todo.Name = todoDto.Name;
        todo.DueDate = todoDto.DueDate;
        todo.IsComplete = todoDto.IsComplete;
        await db.SaveChangesAsync();
        return TypedResults.NoContent();
    }

    static async Task<Results<NoContent, NotFound>> DeleteTodo(int id, AppDbContext db)
    {
        var todo = await db.Todos.FindAsync(id);
        if (todo is null)
        {
            return TypedResults.NotFound();
        }

        db.Todos.Remove(todo);
        await db.SaveChangesAsync();
        return TypedResults.NoContent();
    }

    private static TodoGetDto MapToDto(Todo todo) => new(
            todo.Id,
            todo.Name,
            todo.DueDate,
            todo.IsComplete
        );
}
