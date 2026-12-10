using IntelliTect.Coalesce.DataAnnotations;

namespace IntelliTect.Coalesce.Testing.TargetClasses;

public class DtoIncludesExcludes
{
    [DtoIncludes("a, b"), DtoExcludes("x,y")]
    public string Delimited { get; set; }

    [DtoIncludes("a", "b"), DtoExcludes("x", "y")]
    public string Params { get; set; }

    [DtoIncludes(ContentViews = "a,b"), DtoExcludes(ContentViews = "x, y")]
    public string Named { get; set; }
}
