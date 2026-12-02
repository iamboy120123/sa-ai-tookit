[CmdletBinding(DefaultParameterSetName='Open')]
param(
    [Parameter(Mandatory, ParameterSetName='New')][switch]$New,
    [Parameter(Mandatory, ParameterSetName='Open')][switch]$Open,
    [Parameter(Mandatory)][string]$ProjectPath,
    [Parameter(Mandatory, ParameterSetName='New')]
    [ValidateSet('Migration','Transformation','New Application')][string]$Type
)
$ErrorActionPreference = 'Stop'
$root = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($ProjectPath)
$sa = Join-Path $root 'sa'
$manifest = Join-Path $sa 'project.yaml'
$steps = [ordered]@{
    'scope' = @('01-scope','scope.md')
    'as-is' = @('02-as-is','as-is.md')
    'gap-impact' = @('03-gap-impact','gap-analysis.md','decision-log.md')
    'to-be' = @('04-to-be','to-be-spec.md')
    'validation-handoff' = @('05-validation-handoff','validation-plan.md','handoff.md')
    'review-results' = @('06-review-results','validation-result.md')
}
$playbooks = @{
    'Migration'='migration.md'
    'Transformation'='transformation.md'
    'New Application'='new-application.md'
}
if ($New) {
    if (Test-Path -LiteralPath $sa) { throw "Already exists: $sa. Use -Open to resume." }
    $version = (Get-Content -LiteralPath "$PSScriptRoot/VERSION" -Raw).Trim()
    $name = [IO.Path]::GetFileName($root.TrimEnd('\','/'))
    if (!$name) { throw 'Choose a project folder below the drive root.' }
    $stage = Join-Path $root ('.sa-init-' + [guid]::NewGuid())
    [void][IO.Directory]::CreateDirectory($stage)
    try {
        [void][IO.Directory]::CreateDirectory((Join-Path $stage 'evidence'))
        foreach ($step in $steps.Values) {
            $dir = [IO.Directory]::CreateDirectory((Join-Path $stage $step[0]))
            foreach ($file in ($step | Select-Object -Skip 1)) {
                [IO.File]::Copy((Join-Path "$PSScriptRoot/templates" $file),(Join-Path $dir.FullName $file))
            }
        }
        $quotedName = $name.Replace("'","''")
        Set-Content -LiteralPath "$stage/project.yaml" -Encoding utf8 -Value @(
            "name: '$quotedName'", "type: $Type", "toolkit_version: $version",
            'current_step: scope','status: draft','next_owner: SA','history: []'
        )
        [IO.Directory]::Move($stage,$sa)
    } finally {
        if ([IO.Directory]::Exists($stage)) { [IO.Directory]::Delete($stage,$true) }
    }
}
$fields = @{}
foreach ($line in (Get-Content -LiteralPath $manifest -Encoding utf8)) {
    if ($line -match '^(type|current_step|status|next_owner):\s*(.+?)\s*$') {
        $fields[$Matches[1]] = $Matches[2].Trim('"',"'")
    }
}
$step = $steps[$fields.current_step]
$playbook = $playbooks[$fields.type]
if (!$step -or !$playbook) { throw "Unknown current_step or type in $manifest" }
[pscustomobject]@{
    Project = $root
    Manifest = $manifest
    Step = $fields.current_step
    Status = $fields.status
    NextOwner = $fields.next_owner
    Documents = (($step | Select-Object -Skip 1 | ForEach-Object { Join-Path (Join-Path $sa $step[0]) $_ }) -join [Environment]::NewLine)
    Agent = Join-Path $PSScriptRoot 'agent/agent-instructions.md'
    Playbook = Join-Path $PSScriptRoot "playbooks/$playbook"
}
