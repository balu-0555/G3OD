param([Parameter(Mandatory)][string]$Godot)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
function Read-SystemLoad {
    $cpuTotal=(Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'").PercentProcessorTime
    $free=(Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory).AvailableMBytes
    $busy=Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine |
        Where-Object {$_.UtilizationPercentage -gt 0} |
        Group-Object { $_.Name -replace '^pid_\d+_', '' } |
        ForEach-Object {($_.Group | Measure-Object UtilizationPercentage -Sum).Sum}
    $allGPU=($busy | Measure-Object -Maximum).Maximum
    if($null -eq $allGPU){
        if(!(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine | Select-Object -First 1)){throw 'GPU counters missing'}
        $allGPU=0
    }
    if($null -eq $cpuTotal -or $null -eq $free){throw 'System counters missing'}
    [pscustomobject]@{cpu=$cpuTotal;free=$free;gpu=$allGPU}
}
$pre=Read-SystemLoad
Write-Host "Preflight CPU $($pre.cpu)% available $($pre.free) MiB GPU $($pre.gpu)%"
if($pre.cpu -ge 65 -or $pre.gpu -ge 60 -or $pre.free -lt 3072){throw 'Insufficient headroom'}
$clock=[Diagnostics.Stopwatch]::StartNew()
if ((Split-Path $Godot -Leaf) -match 'console'){throw 'Use the non-console Godot executable for direct process monitoring'}
$p=Start-Process -FilePath $Godot -ArgumentList '--max-fps','30','--script','lab.gd','--','--bench' -PassThru -WindowStyle Hidden
$previous=0
$last=0
try {
$rows=while(!$p.HasExited -and $clock.Elapsed.TotalSeconds -lt 18){
    Start-Sleep -Milliseconds 400
    $load=Read-SystemLoad
    $p.Refresh()
    if($p.HasExited){break}
    $cpu=$p.TotalProcessorTime.TotalSeconds
    $now=$clock.Elapsed.TotalSeconds
    $gpu=$null
    $shared=$null
    $dedicated=$null
    try {
        $filter="Name LIKE 'pid_$($p.Id)_%'"
        $engines=Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -Filter $filter
        $mem=Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory -Filter $filter
        if($engines){$gpu=($engines | Measure-Object UtilizationPercentage -Maximum).Maximum}
        if($mem){
            $shared=($mem | Measure-Object SharedUsage -Sum).Sum
            $dedicated=($mem | Measure-Object DedicatedUsage -Sum).Sum
        }
    } catch { Write-Warning 'GPU counters unavailable' }
    [pscustomobject]@{
        elapsed_s=[math]::Round($now,3)
        system_cpu_pct=$load.cpu
        available_mib=$load.free
        system_gpu_engine_pct=$load.gpu
        cpu_pct=[math]::Round(100*($cpu-$previous)/($now-$last)/[Environment]::ProcessorCount,3)
        working_bytes=$p.WorkingSet64
        peak_bytes=$p.PeakWorkingSet64
        busiest_gpu_engine_pct=$gpu
        shared_gpu_bytes=$shared
        dedicated_gpu_bytes=$dedicated
    }
    if($null -eq $gpu -or $gpu -ge 80 -or $load.cpu -ge 80 -or $load.gpu -ge 80 -or $load.free -lt 2560 -or $p.WorkingSet64 -gt 1GB){
        Write-Warning 'Stopping for resource pressure or missing GPU counters'
        break
    }
    $previous=$cpu
    $last=$now
}
} finally {
    if(!$p.HasExited){$p.Kill()}
}
$rows | Export-Csv -NoTypeInformation -Path local-profile.csv
if(!$p.HasExited -or $p.ExitCode -ne 0){throw 'Benchmark did not complete'}
$rows | Measure-Object cpu_pct,peak_bytes,busiest_gpu_engine_pct,shared_gpu_bytes,dedicated_gpu_bytes -Average -Maximum
(Get-Content local-timing.json -Raw | ConvertFrom-Json).runs | Select-Object fps,p95_ms,max_ms
