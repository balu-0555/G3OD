param([Parameter(Mandatory)][string]$Godot)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$clock=[Diagnostics.Stopwatch]::StartNew()
$p=Start-Process -FilePath $Godot -ArgumentList '--script','lab.gd','--','--bench' -PassThru -WindowStyle Hidden
$previous=0
$last=0
$rows=while(!$p.HasExited -and $clock.Elapsed.TotalSeconds -lt 270){
    Start-Sleep -Milliseconds 1000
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
        cpu_pct=[math]::Round(100*($cpu-$previous)/($now-$last)/[Environment]::ProcessorCount,3)
        working_bytes=$p.WorkingSet64
        peak_bytes=$p.PeakWorkingSet64
        busiest_gpu_engine_pct=$gpu
        shared_gpu_bytes=$shared
        dedicated_gpu_bytes=$dedicated
    }
    $previous=$cpu
    $last=$now
}
$rows | Export-Csv -NoTypeInformation -Path profile.csv
if(!$p.HasExited -or $p.ExitCode -ne 0){throw 'Benchmark did not complete'}
$rows | Measure-Object cpu_pct,peak_bytes,busiest_gpu_engine_pct,shared_gpu_bytes,dedicated_gpu_bytes -Average -Maximum
(Get-Content timing.json -Raw | ConvertFrom-Json).runs | Select-Object fps,p95_ms,max_ms
