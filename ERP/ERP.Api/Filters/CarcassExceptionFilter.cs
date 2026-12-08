using ERP.Application.Carcasses;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Data.SqlClient;
namespace ERP.Api.Filters;
public class CarcassExceptionFilter : IExceptionFilter
{
    public void OnException(ExceptionContext context)
    {
        if (context.Exception is ValidationException validation)
        {
            var errors = validation.Errors.GroupBy(x => x.PropertyName)
                .ToDictionary(x => x.Key, x => x.Select(e => e.ErrorMessage).ToArray());
            context.Result = new BadRequestObjectResult(new ValidationProblemDetails(errors));
        }
        else if (context.Exception is CarcassConflictException conflict)
            context.Result = new ConflictObjectResult(new { message = conflict.Message });
        else if (context.Exception.GetBaseException() is SqlException sql && sql.Number is 1205 or 51001 or 547)
            context.Result = new ConflictObjectResult(new { message = "Operațiunea intră în conflict cu alte operațiuni. Reîncercați după reîncărcarea datelor." });
        else return;
        context.ExceptionHandled = true;
    }
}
