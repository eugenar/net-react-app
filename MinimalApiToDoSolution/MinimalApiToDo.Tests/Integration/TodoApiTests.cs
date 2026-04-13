using System;
using System.Collections.Generic;
using System.Net.Http.Json;
using Xunit;

namespace MinimalApiToDo.Tests.Integration;

public record TodoDto(int Id, string? Name, DateTime DueDate, bool IsComplete);
public record PagedResultDto<T>(List<T> Items, int Page, int PageSize, int TotalCount, int TotalPages);

public class TodoApiTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public TodoApiTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetTodos_ReturnsSeededTodo()
    {
        var response = await _client.GetAsync("/todos?page=1&pageSize=10");
        response.EnsureSuccessStatusCode();

        var result = await response.Content.ReadFromJsonAsync<PagedResultDto<TodoDto>>();

        Assert.NotNull(result);
        Assert.Single(result!.Items);
        Assert.Equal("Seeded task", result.Items[0].Name);
    }

    [Fact]
    public async Task CreateTodo_ReturnsCreatedTodo()
    {
        var request = new
        {
            Name = "New test todo",
            DueDate = DateTime.UtcNow.AddDays(7),
            IsComplete = false,
        };

        var response = await _client.PostAsJsonAsync("/todos", request);

        Assert.Equal(System.Net.HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<TodoDto>();

        Assert.NotNull(created);
        Assert.Equal(request.Name, created!.Name);
        Assert.False(created.IsComplete);
    }

    [Fact]
    public async Task GetTodosByDueDate_ReturnsIncompleteDueTodos()
    {
        var dueDate = DateTime.UtcNow.AddDays(3).ToString("o");
        var response = await _client.GetAsync($"/todos/due/{Uri.EscapeDataString(dueDate)}?page=1&pageSize=10");

        response.EnsureSuccessStatusCode();
        var result = await response.Content.ReadFromJsonAsync<PagedResultDto<TodoDto>>();

        Assert.NotNull(result);
        Assert.Single(result!.Items);
        Assert.False(result.Items[0].IsComplete);
    }
}
