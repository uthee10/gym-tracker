# Run this script once from an elevated (Administrator) PowerShell prompt.
# It registers the long-term DCA bot to run every Monday at 10:00 AM.

$botDir = Resolve-Path "$PSScriptRoot\.."
$batFile = "$botDir\scripts\run_long_term.bat"

if (-not (Test-Path $batFile)) {
    Write-Error "Batch file not found: $batFile"
    exit 1
}

$action = New-ScheduledTaskAction `
    -Execute "cmd.exe" `
    -Argument "/c `"$batFile`""

$trigger = New-ScheduledTaskTrigger `
    -Weekly `
    -DaysOfWeek Monday `
    -At "10:00AM"

$settings = New-ScheduledTaskSettingsSet `
    -ExecutionTimeLimit (New-TimeSpan -Hours 1) `
    -RestartCount 3 `
    -RestartInterval (New-TimeSpan -Minutes 5)

Register-ScheduledTask `
    -TaskName "InvestingBot-LongTerm" `
    -Action $action `
    -Trigger $trigger `
    -Settings $settings `
    -RunLevel Highest `
    -Force

Write-Host "Task 'InvestingBot-LongTerm' registered. Runs every Monday at 10:00 AM."
Write-Host "Verify in Task Scheduler: taskschd.msc"
