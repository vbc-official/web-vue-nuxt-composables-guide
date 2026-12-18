<#
.SYNOPSIS
PowerShell runner for standalone skill repository web-vue-nuxt-composables-guide.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/web-vue-nuxt-composables-guide'
)

$ErrorActionPreference = 'Stop'
$SkillId = '022'
$SkillSlug = 'web-vue-nuxt-composables-guide'
$RepoUrl = 'https://github.com/vbc-official/web-vue-nuxt-composables-guide.git'

$RequiredInputs = @(
    @{ Field = 'Vue & Nuxt Versions'; Detail = 'Vue 3.3/3.4/3.5+ and Nuxt 3/4 version, plus Pinia or VueUse usage.' },
    @{ Field = 'Target Feature or Composable'; Detail = 'Component or `use*` composable requirements, API endpoints, and reactive dependencies.' },
    @{ Field = 'SSR & Hydration Rules'; Detail = 'Whether Nuxt SSR is enabled and which data/browser APIs must run server-side vs. client-only.' },
    @{ Field = 'Validation & State Needs'; Detail = 'Form validation, Pinia store slices, and cache invalidation rules.' }
)
$Checklist = @(
    'Typed `<script setup lang=''ts''>` components and reusable `use*` composables.',
    'SSR-safe `useFetch`/`useAsyncData` and `useState`/Pinia integration.',
    'Proper `AbortController` and `onUnmounted` cleanup.',
    'Passing `vue-tsc --noEmit` and clean SSR hydration check.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Vue 3 Composition API and Nuxt Reusable Composables'
            Category = 'Frontend & Web Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
