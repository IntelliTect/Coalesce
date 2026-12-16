using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.CodeGeneration.Vue.Utils;
using IntelliTect.Coalesce.TypeDefinition;
using IntelliTect.Coalesce.Utilities;

namespace IntelliTect.Coalesce.CodeGeneration.Vue.Generators;

public class TsApiClients : StringBuilderFileGenerator<ReflectionRepository>
{
    public TsApiClients(GeneratorServices services) : base(services)
    {
    }

    private VueType.Flags TypeFlags => Services.CoalesceConfiguration.UseTemporal ? VueType.Flags.Temporal : VueType.Flags.None;

    public override Task<string> BuildOutputAsync()
    {
        var b = new TypeScriptCodeBuilder(indentSize: 2);
        b.Lines(new[] {
            "import * as $metadata from './metadata.g'",
            "import * as $models from './models.g'",
            "import { ModelApiClient, ServiceApiClient } from 'coalesce-vue/lib/api-client'",
            "import type { AxiosPromise, AxiosRequestConfig, ItemResult, ListResult } from 'coalesce-vue/lib/api-client'",
        });
        b.Line();

        foreach (var model in Model.CrudApiBackedClasses.OrderBy(e => e.ClientTypeName))
        {
            WriteApiClientClass(b, model, $"ModelApiClient<$models.{model.ClientTypeName}>");

            // Lines between classes
            b.Line();
            b.Line();
        }


        foreach (var model in Model.Services.OrderBy(e => e.ClientTypeName))
        {
            WriteApiClientClass(b, model, $"ServiceApiClient<typeof $metadata.{model.ClientTypeName}>");

            // Lines between classes
            b.Line();
            b.Line();
        }

        return Task.FromResult(b.ToString());
    }

    private void WriteApiClientClass(TypeScriptCodeBuilder b, ClassViewModel model, string baseClass)
    {
        string clientName = $"{model.ClientTypeName}ApiClient";
        using (b.Block($"export class {clientName} extends {baseClass}"))
        {
            b.Line($"constructor() {{ super($metadata.{model.ClientTypeName}) }}");

            foreach (var method in model.ClientMethods)
            {
                WriteApiEndpointFunction(b, model, method);
            }
        }
    }

    private void WriteApiEndpointFunction(TypeScriptCodeBuilder b, ClassViewModel model, MethodViewModel method)
    {
        var paramTypeFlags = TypeFlags;
        if (method.HasHttpRequestBody) paramTypeFlags |= VueType.Flags.RawBinary;

        string signature = string.Join(", ", method.ApiParameters
            .SignatureData(paramTypeFlags)
            .Select(d => d.Signature)
            .Append("$config?: AxiosRequestConfig")
        );

        string resultType = method.TransportTypeGenericParameter.IsVoid
            ? $"{method.TransportType}<void>"
            : $"{method.TransportType}<{new VueType(method.TransportTypeGenericParameter, VueType.Flags.RawBinary | TypeFlags).TsType("$models")}>";

        b.DocComment(method.Comment ?? method.Description, true);
        using (b.Block($"public {method.JsVariable}({signature}): AxiosPromise<{resultType}>"))
        {
            b.Line($"const $method = this.$metadata.methods.{method.JsVariable}");
            using (b.Block($"const $params = "))
            {
                foreach (var param in method.ApiParameters)
                {
                    var paramName = param.JsVariable.GetValidJsIdentifier();
                    var initializer = param.JsVariable;

                    if (paramName == initializer)
                    {
                        b.Line($"{paramName},");
                    }
                    else
                    {
                        b.Line($"{initializer}: {paramName},");
                    }
                }
            }

            b.Line("return this.$invoke($method, $params, $config)");
        }

        // Line between methods
        b.Line();
    }
}
